/* 宿主热更新后重打 workbench 补丁（每个落点自验，失败会打印 MISS 而不是静默跳过）
   用法: node tools/repatch-wb.js "<hot-runtime 根目录>"      例:
         node tools/repatch-wb.js "%APPDATA%\Breezell\hot-runtime\1.4.54-d7fda3059280"
   四个补丁：base 白名单 / hm-live 模式同步 / hm-gate 按模式门控 / 命令桥 → 插件 */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execSync } = require('child_process');

const ROOT = process.argv[2];
if (!ROOT) { console.error('usage: node tools/repatch-wb.js <root>'); process.exit(2); }
const WB = path.join(ROOT, 'out', 'vs', 'workbench', 'workbench.desktop.main.js');
if (!fs.existsSync(WB)) { console.error('no workbench at ' + WB); process.exit(2); }
let s = fs.readFileSync(WB, 'utf8');
const before = s.length;
const log = [];

// ---------- 1. base 白名单：放行 base="entanglement" / "myth" ----------
(function whitelist() {
  const newA = '["normal","plan","analyze","agent","entanglement","myth"]';
  if (s.includes(newA)) return log.push('F30 白名单: 已存在');
  for (const oldA of ['["normal","plan","analyze","agent","entanglement"]', '["normal","plan","analyze","agent"]']) {
    const i = s.indexOf(oldA);
    if (i < 0) continue;
    s = s.slice(0, i) + newA + s.slice(i + oldA.length);
    return log.push('F30 白名单: 已打 @' + i + '（起点 ' + (oldA.length > 47 ? '含 entanglement' : '原始') + '）');
  }
  return log.push('F30 白名单: MISS（宿主结构变了，找 ["normal","plan","analyze","agent"]）');
})();

// ---------- 2. hm-live：模式选择器渲染时把当前模式推给全局 ----------
(function live() {
  if (s.includes('/*bzl-offline:hm-live*/')) return log.push('hm-live: 已存在');
  // 形态 A（1.4.52–1.4.55）：j=<插件状态>.activeMode?<fn>(…pluginId,…id):<chatMode>,
  const reA = /(j=([A-Za-z_$][\w$]*)\.activeMode\?[A-Za-z_$][\w$]*\(\2\.activeMode\.pluginId,\2\.activeMode\.id\):([A-Za-z_$][\w$]*),)/;
  let m = reA.exec(s);
  if (m) {
    const I = m[2], u = m[3];
    // ⚠ 必须写成「新增绑定 + IIFE 表达式」：let 声明列表里不能放 try 语句
    const ins = `${m[1]}/*bzl-offline:hm-live*/_bzlHM=(function(){try{globalThis.BreezellOffline=globalThis.BreezellOffline||{};globalThis.BreezellOffline.__hm=((${I}.activeMode)?("plugin:"+${I}.activeMode.pluginId+"/"+${I}.activeMode.id):("native:"+${u}))}catch(_e){}return 0})(),`;
    s = s.slice(0, m.index) + ins + s.slice(m.index + m[1].length);
    return log.push(`hm-live: 已打 (形A, 状态变量=${I}, chatMode=${u})`);
  }
  // 形态 B（1.4.59+）：<st>.activeMode?<fn>(<st>.activeMode.pluginId,<st>.activeMode.id):<chatMode>
  //   出现在三元表达式里（O=…?:k.activeMode?…:c），包成 IIFE 替换整个三元
  const reB = /([A-Za-z_$][\w$]*)\.activeMode\?([A-Za-z_$][\w$]*)\(\1\.activeMode\.pluginId,\1\.activeMode\.id\):([A-Za-z_$][\w$]*)/;
  m = reB.exec(s);
  if (!m) {
    // 形态 C（1.4.6991+）：模式模型换成 pluginMode 字符串 + 解析函数
    //   …poe({chatMode:c,pluginMode:u.locked?z:k},I.modes),j=YHe(O),V=O.unavailable?…
    const reC = /([A-Za-z_$][\w$]*)=([A-Za-z_$][\w$]*)\(([A-Za-z_$][\w$]*)\),([A-Za-z_$][\w$]*)=\3\.unavailable\?/;
    const mc = reC.exec(s);
    if (!mc) return log.push('hm-live: MISS（形态 A/B/C 都不匹配）');
    const j = mc[1], fn = mc[2], O = mc[3];
    const orig = `${j}=${fn}(${O})`;
    // 声明列表里只能放表达式：把原调用包成 IIFE，顺带写 __hm
    const rep = `/*bzl-offline:hm-live*/${j}=(function(){var _v=${fn}(${O});try{var _g=globalThis;(_g.BreezellOffline=_g.BreezellOffline||{}).__hm=_v?("plugin:"===String(_v).slice(0,7)?_v:("native:"+_v)):void 0}catch(_e){}return _v})()`;
    s = s.slice(0, mc.index) + rep + s.slice(mc.index + orig.length);
    return log.push(`hm-live: 已打 (形C, 解析函数=${fn}, 状态=${O})`);
  }
  const [all, st, fn, cm] = m;
  const rep = `(function(){try{globalThis.BreezellOffline=globalThis.BreezellOffline||{};globalThis.BreezellOffline.__hm=((${st}.activeMode)?("plugin:"+${st}.activeMode.pluginId+"/"+${st}.activeMode.id):("native:"+${cm}))}catch(_e){}return ${all}})()`;
  s = s.slice(0, m.index) + '/*bzl-offline:hm-live*/' + rep + s.slice(m.index + all.length);
  log.push(`hm-live: 已打 (形B, 状态对象=${st}, chatMode=${cm})`);
})();

// ---------- 3. hm-gate：pSys 调用点按 __hm 决定是否注入 ----------
(function gate() {
  if (s.includes('/*bzl-offline:hm-gate*/')) return log.push('hm-gate: 已存在');
  // 判定顺序：__hm（实时） → pCfg.hostMode（插件写的持久值） → 默认注入
  const gateOf = (v) => `/*bzl-offline:hm-gate*/globalThis.BreezellOffline&&globalThis.BreezellOffline.pSys?(function(_g,_s){var _h="";try{_h=(_g.__hm||"")}catch(_e){}if(!_h){try{_h=String((_g.pCfg&&_g.pCfg.hostMode)||"")}catch(_e2){}}if(!_h)return _g.pSys(_s);if(_h.indexOf("native:")===0)return _s;if(_h.indexOf("plugin:")===0&&_h.indexOf("bzl-purge")<0)return _s;return _g.pSys(_s)})(globalThis.BreezellOffline,${v}):${v}`;

  // 形 A：三元表达式（1.4.52 ~ 1.4.59）
  const reA = /globalThis\.BreezellOffline&&globalThis\.BreezellOffline\.pSys\?globalThis\.BreezellOffline\.pSys\(([A-Za-z_$][\w$]*)\):\1/;
  const mA = reA.exec(s);
  if (mA) {
    s = s.slice(0, mA.index) + gateOf(mA[1]) + s.slice(mA.index + mA[0].length);
    return log.push('hm-gate: 已打 (形A)');
  }
  // 形 C：数组 push 形态（1.4.63+）
  const reC = /([A-Za-z_$][\w$]*)\.push\(globalThis\.BreezellOffline&&globalThis\.BreezellOffline\.pSys\?globalThis\.BreezellOffline\.pSys\(([A-Za-z_$][\w$]*)\):\2\)/;
  const mC = reC.exec(s);
  if (mC) {
    s = s.slice(0, mC.index) + `${mC[1]}.push(${gateOf(mC[2])})` + s.slice(mC.index + mC[0].length);
    return log.push(`hm-gate: 已打 (形C, 数组=${mC[1]}, 变量=${mC[2]})`);
  }
  return log.push('hm-gate: MISS（找 BreezellOffline.pSys?…pSys(SYS):SYS）');
})();

// ---------- 4. 命令桥：模式变化通知插件（写配置 + 立刻 syncSystem） ----------
(function cmd() {
  if (s.includes('bzlPurge.hostmode')) return log.push('命令桥: 已存在');
  // 锚点（变量名各版本不同，全部按捕获使用）：
  //   1.4.52  V=W=>{let q=D(W);H(q?q.base:W),E.setActiveMode(q)}
  //   1.4.54  H=V=>{let q=D(V);W(q?q.base:V),E.setActiveMode(q)}
  //   1.4.55  U=H=>{let V=k(H);z(V?V.base:H),E.setActiveMode(V)}
  const re = /([A-Za-z_$][\w$]*)=([A-Za-z_$][\w$]*)=>\{let ([A-Za-z_$][\w$]*)=([A-Za-z_$][\w$]*)\(\2\);([A-Za-z_$][\w$]*)\(\3\?\3\.base:\2\),([A-Za-z_$][\w$]*)\.setActiveMode\(\3\)\}/;
  let m = re.exec(s);
  let rep;
  if (m) {
    const [, name, V, q, finder, setMode, svc] = m;
    rep = `${name}=${V}=>{/*bzl-offline:cmd*/try{var _bq=${finder}(${V}),_bv=_bq?(_bq.pluginId?("plugin:"+_bq.pluginId+"/"+_bq.id):("native:"+_bq.base)):("native:"+${V});i.get("ICommandService").executeCommand("bzlPurge.hostmode",_bv)}catch(_e){}let ${q}=${finder}(${V});${setMode}(${q}?${q}.base:${V}),${svc}.setActiveMode(${q})}`;
  } else {
    // 形态 B（1.4.59+）：$=Y=>{if(u.locked){…}let ne=_(Y);V(ne?ne.base:Y),I.setActiveMode(ne)}
    const reB = /([A-Za-z_$][\w$]*)=([A-Za-z_$][\w$]*)=>\{if\(([A-Za-z_$][\w$]*)\.locked\)\{[\s\S]{0,220}?let ([A-Za-z_$][\w$]*)=([A-Za-z_$][\w$]*)\((\2)\);([A-Za-z_$][\w$]*)\(([A-Za-z_$][\w$]*)\?\8\.base:\2\),([A-Za-z_$][\w$]*)\.setActiveMode\(([A-Za-z_$][\w$]*)\)\}/;
    const mb = reB.exec(s);
    if (!mb) {
      // 形态 C（1.4.6991+）：Y=X=>{if(u.locked){…}let ue=A(X);G(ue?ue.base:X),ue&&t.pickPluginMode({…})}
      const reC = /([A-Za-z_$][\w$]*)=([A-Za-z_$][\w$]*)=>\{if\(([A-Za-z_$][\w$]*)\.locked\)\{/;
      const m2 = reC.exec(s);
      if (!m2) {
        // 形态 D（1.4.765+）：宿主重构掉 setActiveMode，模式通知直接落在类方法
        //   pickPluginMode(e){let t=this._pickedPluginMode;t?.key===e?.key&&t?.base===e?.base||(…)}
        // 这里 this._commandService / this._settingsService 未必存在，改用近期组件里的
        // 全局服务访问器（形如 gi()）：从方法前 12000 字符里找最后一个 <acc>.get("ICommandService")。
        const reD = /pickPluginMode\(([A-Za-z_$][\w$]*)\)\{let ([A-Za-z_$][\w$]*)=this\._pickedPluginMode;/;
        const md = reD.exec(s);
        if (!md) return log.push('命令桥: MISS（形态 A/B/C/D 都不匹配）');
        const argD = md[1];
        // 1.4.765 的 pickPluginMode 落在一个巨大的 Chat 服务类方法里，类内直接持有
        // this._commandService（constructor 里 this._commandService=L），不再需要外部访问器。
        const injectD = `/*bzl-offline:cmd*/try{var _bd=${argD},_bdv=_bd?(_bd.key?(_bd.key.indexOf("plugin:")===0?_bd.key:("plugin:"+_bd.key)):("native:"+_bd.base)):null;_bdv&&this._commandService.executeCommand("bzlPurge.hostmode",_bdv)}catch(_be){}`;
        const atD = md.index + md[0].length;
        s = s.slice(0, atD) + injectD + s.slice(atD);
        return log.push(`命令桥: 已打 (形D, 参数=${argD}, 服务=this._commandService)`);
      }
      const name = m2[1], argV = m2[2];
      // 服务访问器：锚点前 9000 字符内最后一个「let <acc>=<hook>()」，以 <acc>.get("IBreezellSettingsService") 反查
      // （访问器可能改名：Wo → Yo …；hook 只能在渲染期调用，事件回调里现调会抛错）
      const pre = s.slice(Math.max(0, m2.index - 9000), m2.index);
      let acc = null, mm;
      const reAcc2 = /([A-Za-z_$][\w$]*)=([A-Za-z_$][\w$]*)\(\),([A-Za-z_$][\w$]*)=\1\.get\("IBreezellSettingsService"\)/g;
      while ((mm = reAcc2.exec(pre))) acc = mm[1];
      if (!acc) {
        const reAcc = /let ([A-Za-z_$][\w$]*)=Wo\(\)/g;
        while ((mm = reAcc.exec(pre))) acc = mm[1];
      }
      if (!acc) return log.push('命令桥: 形C 命中但找不到服务访问器');
      const inject = `/*bzl-offline:cmd*/try{var _bk=typeof ${argV}=="string"?${argV}:"",_bv=_bk?("plugin:"===_bk.slice(0,7)?_bk:("native:"+_bk)):null;_bv&&${acc}.get("ICommandService").executeCommand("bzlPurge.hostmode",_bv)}catch(_be){}`;
      const at = m2.index + `${name}=${argV}=>{`.length;
      s = s.slice(0, at) + inject + s.slice(at);
      return log.push(`命令桥: 已打 (形C, 回调=${name}, 访问器=${acc})`);
    }
    const [, name, V, lockObj, q, finder, , setMode, , svc] = mb;
    // 在 "let q=finder(V);" 前插入通知，保留原逻辑
    const bodyStart = mb.index + mb[0].indexOf(`let ${q}=${finder}(${V});`);
    const inject = `try{var _bq2=${finder}(${V}),_bv2=_bq2?("plugin:"+_bq2.pluginId+"/"+_bq2.id):("native:"+${V});i.get("ICommandService").executeCommand("bzlPurge.hostmode",_bv2)}catch(_e){}`;
    s = s.slice(0, bodyStart) + '/*bzl-offline:cmd*/' + inject + s.slice(bodyStart);
    return log.push(`命令桥: 已打 (形B, 回调=${name}, 解析器=${finder})`);
  }
  s = s.slice(0, m.index) + rep + s.slice(m.index + m[0].length);
  log.push('命令桥: 已打');
})();

// ---------- 5. myth 输入框特效兼容插件模式 ----------
// 1.4.753 给 chatMode=myth 加了独立输入框样式（bzmy-frame / bzmy-on + 光效），判定写死成
// Be.selected==="myth"。插件模式（plugin:<ext>/bzl-myth，base=myth）在 composerModeOf().chatMode
// 拿到的是 base，但模式模型走 pluginMode，字面值不一定等于 "myth"，样式就不亮。
// 兜底：当前选中的插件模式以 /bzl-myth 结尾时同样点亮。
(() => {
  const MARK = '/*bzl-offline:myth-reuse*/';
  if (s.includes(MARK)) return log.push('myth 特效: 已存在');
  // 1.4.756 起变量名整体换了（753: Ae/Be/ye/J/Z → 756: _e/ye/Re/X/te），所以锚点用正则捕获，
  // 再用同组件里的服务访问器与线程变量拼兜底。判定仍然是「chat 视图 && 非图片模式 && selected==="myth"」。
  const reFx = /([A-Za-z_$][\w$]*)=x==="Chat"&&!([A-Za-z_$][\w$]*)&&([A-Za-z_$][\w$]*)\.selected==="myth"/;
  let m = reFx.exec(s);
  // 1.4.771/1.150.0 起前面多了可用服务访问器与线程变量，判定改为
  //   mt=x==="Chat"&&!rt&&et.selected==="myth"，其中 et=ZRi() 而非 onDidChangeState 回调。
  // 若安置信访问器，退而匹配任意 <acc>=<fn>() 后紧跟的 Chat 渲染期容器里的 myth 判定。
  if (!m) {
    const reFx2 = /([A-Za-z_$][\w$]*)=x==="Chat"&&!([A-Za-z_$][\w$]*)&&([A-Za-z_$][\w$]*)\.selected==="myth"/g;
    const all = [...s.matchAll(reFx2)];
    if (all.length) m = all[all.length - 1];
  }
  if (!m) return log.push('myth 特效: SKIP（该版本无 myth 输入框特效）');
  const pre = s.slice(Math.max(0, m.index - 4000), m.index);
  const reCfg = /([A-Za-z_$][\w$]*)=[A-Za-z_$][\w$]*\(\),[A-Za-z_$][\w$]*=\1\.get\("ICommandService"\)/g;
  let mm, cfg = null;
  while ((mm = reCfg.exec(pre))) cfg = mm[1];
  const post = s.slice(m.index, m.index + 3000);
  const reTh = /setThreadImageMode\(([A-Za-z_$][\w$]*)/.exec(post);
  let th = reTh ? reTh[1] : null;
  if (!cfg) {
    // 1.4.771 形态：pre 里有 <acc>=<fn>(),<acc2>=<acc>.get("IChatThreadService")
    const reCfg2 = /([A-Za-z_$][\w$]*)=[A-Za-z_$][\w$]*\(\),[A-Za-z_$][\w$]*=\1\.get\("IChatThreadService"\)/g;
    while ((mm = reCfg2.exec(pre))) cfg = mm[1];
  }
  if (!th) {
    // 从 ZRi 风格的 thread 变量：et=ZRi() / mt=... 前面最近的 <name>=<fn>() 用作 composerModeOf 参数
    const reTh2 = /([A-Za-z_$][\w$]*)=ZRi\(\)/.exec(pre);
    th = reTh2 ? reTh2[1] : null;
  }
  if (!cfg || !th) return log.push('myth 特效: MISS（cfg=' + cfg + ' thread=' + th + '）');
  const rep = `${m[1]}=x==="Chat"&&!${m[2]}&&(${m[3]}.selected==="myth"||${MARK}` +
    `(function(){try{var _m="";try{var _cm=${cfg}.get("IChatThreadService").composerModeOf(${th});_m=String(_cm&&_cm.pluginMode||"")}catch(_e1){}` +
    `if(!/\\/bzl-myth$/.test(_m)){var _h=globalThis.BreezellOffline&&globalThis.BreezellOffline.__hm;_m=String(_h||"")}` +
    `if(!/\\/bzl-myth$/.test(_m)){var _cs=${cfg}.get("IConfigurationService");_m=_cs?String(_cs.getValue("breezell.plugins.activeMode")||""):""}` +
    `return/\\/bzl-myth$/.test(_m)}catch(_e){return!1}})())`;
  s = s.slice(0, m.index) + rep + s.slice(m.index + m[0].length);
  return log.push(`myth 特效: 已打 (cfg=${cfg}, thread=${th})`);
})();

if (s.length !== before) {
  fs.writeFileSync(WB, s);
  const pjP = path.join(ROOT, 'product.json');
  const pj = JSON.parse(fs.readFileSync(pjP, 'utf8'));
  const h = crypto.createHash('sha256').update(s).digest('base64').replace(/=+$/, '');
  for (const k of Object.keys(pj.checksums || {})) {
    if (k.endsWith('vs/workbench/workbench.desktop.main.js')) pj.checksums[k] = h;
  }
  fs.writeFileSync(pjP, JSON.stringify(pj, null, 2));
  log.push('校验和 -> ' + h.slice(0, 14));
  try { execSync('node --check "' + WB + '"', { stdio: 'pipe' }); log.push('node --check OK'); }
  catch (e) { log.push('node --check FAIL: ' + String(e.stderr || '').slice(0, 300)); }
  log.push('改动字节 ' + (s.length - before));
} else {
  log.push('无改动（四个补丁均已存在）');
}
console.log(log.join('\n'));

// 第五个补丁：审批全放行（F34）。单独脚本，热更新后与上面四个一起重打。
try {
  execSync('node "' + path.join(__dirname, 'patch-approve.js') + '" "' + ROOT + '"', { stdio: 'inherit' });
} catch (e) {
  console.log('patch-approve 失败: ' + String(e.message || e).slice(0, 200));
}

// 自愈：若仍有落点缺失（偶发 MISS，重跑一次即可命中），自动复跑一轮（最多一次）
if (!process.env.BZL_REPATCH_RETRY) {
  const cur = fs.readFileSync(WB, 'utf8');
  const need = ['/*bzl-offline:hm-live*/', 'bzlPurge.hostmode', '/*bzl-offline:approve-all*/'];
  // hm-gate 只对「offline 已注入 pSys 桥」的根有意义；桥不在时该落点无从谈起，不算缺失
  if (cur.includes('pSys:function')) need.push('/*bzl-offline:hm-gate*/');
  else console.log('提示: 该根没有 BreezellOffline 桥（offline 未适配），跳过 hm-gate');
  const missing = need.filter(m => !cur.includes(m));
  if (missing.length) {
    console.log('\n⚠ 仍缺 ' + missing.length + ' 个落点（' + missing.join(' , ') + '）→ 自动复跑一轮');
    try {
      execSync('node "' + __filename + '" "' + ROOT + '"', { stdio: 'inherit', env: Object.assign({}, process.env, { BZL_REPATCH_RETRY: '1' }) });
    } catch (e) {
      console.log('复跑失败: ' + String(e.message || e).slice(0, 200));
    }
  } else {
    console.log('\n✔ 四个 workbench 落点 + 审批全放行 全部就位');
  }
}
