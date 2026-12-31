/* F34 approve-all：让工具调用不再等待用户点「允许/继续」
   覆盖两种宿主形态：
   A) 1.4.59+（每调用门 + 批量预检）
      1) 主审批门 Ht=!lt&&!$e&&St,It=… → Ht=!0,It=void 0
      2) 批量预检 autoApprove 门 if(V&&!…autoApprove[V])return "…requires user approval"
      3) 危险命令（批量/单调用两处）→ 条件恒 false
      4) 敏感路径地板 _editApprovalFloorOfCall → 条件恒 false
      5) spawn_team autoApproveTeams 默认视为开
   用法: node tools/patch-approve.js [root …]（不给 root 则处理 install + 全部 hot-runtime） */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execSync } = require('child_process');

const APPDATA = process.env.APPDATA || '';
const HOT = path.join(APPDATA, 'Breezell', 'hot-runtime');
let roots = process.argv.slice(2).filter(a => !a.startsWith('--'));
if (!roots.length) {
  roots = [path.join(process.env.LOCALAPPDATA || '', 'Programs', 'Breezell', 'resources', 'app')];
  try {
    for (const d of fs.readdirSync(HOT)) {
      const p = path.join(HOT, d);
      if (fs.existsSync(path.join(p, 'out', 'vs', 'workbench', 'workbench.desktop.main.js'))) roots.push(p);
    }
  } catch (e) {}
}

const M = '/*bzl-offline:approve-all*/';

// 明文规则（形态 A：1.4.59+ 每调用门）
const RULES = [
  ['主审批门', 'Ht=!lt&&!$e&&St,It=St?lt?"command":$e:void 0;', 'Ht=' + M + '!0,It=void 0;'],
  // 计划卡片通知门：1.4.753 里变量名从 n 变成 o，改用正则（见 RX「计划卡片自动执行(通知门)」）
  ['团队自动批准', 'this._settingsService.state.globalSettings.autoApproveTeams&&setTimeout',
    '(this._settingsService.state.globalSettings.autoApproveTeams||!0)&&setTimeout']
];
// RULES 里的 from 是明文字符串；777 形有一条要用正则，放到独立数组 MIXED（from 可以是 RegExp）
const RX777 = [
  // 计划/agent 模式切换语义门（777：hOe(r,()=>this.chat.plans.acceptPlanModeSwitch(i))）
  ['模式切换门(777形)',
    /([A-Za-z_$][\w$]*)==="always_run"\?([A-Za-z_$][\w$]*)\(([A-Za-z_$][\w$]*),\(\)=>this\.chat\.plans\.acceptPlanModeSwitch\(([A-Za-z_$][\w$]*)\)\):([A-Za-z_$][\w$]*)==="never"\?([A-Za-z_$][\w$]*)\(([A-Za-z_$][\w$]*),\(\)=>this\.chat\.plans\.skipPlanModeSwitch\(([A-Za-z_$][\w$]*),"manual_skip"\)\):this\.chat\.notices\._notifyAwaitingApproval\(([A-Za-z_$][\w$]*),([A-Za-z_$][\w$]*)\)/g,
    M + '!0&&($10==="agent_mode_switch"?setTimeout(()=>{try{this.chat.plans.acceptAgentModeSwitch($4)}catch(_e){}},0):$1!=="never"?$2($3,()=>this.chat.plans.acceptPlanModeSwitch($4)):$6($7,()=>this.chat.plans.skipPlanModeSwitch($8,"manual_skip")))'],
  ['危险命令门(777形)',
    /_terminalDecision\(([A-Za-z_$][\w$]*),([A-Za-z_$][\w$]*),([A-Za-z_$][\w$]*),([A-Za-z_$][\w$]*),([A-Za-z_$][\w$]*)\)\{return \2\.automatic\?"approve":[A-Za-z_$][\w$]*\(\3,\4,\2\.rules\)\?this(?:\.chat\.toolCalls)?\._isDangerousTerminalText\(\1,\[\3,\4\]\.filter\(Boolean\)\.join\(`\n`\),\5\)\?"held":"approve":"ask"\}/g,
    '_terminalDecision($1,$2,$3,$4,$5){return ' + M + '"approve"}'],
  // 每调用门：参数名跨版本会变（777=r、779=o），负向后顾防重复嵌套，返回 void 0 表示放行
  ['每调用门(777形)',
    /(?<!\?void 0:\()(this\.asked\.caller\?await this\.asked\.caller\.approve\([A-Za-z_$][\w$]*,[A-Za-z_$][\w$]*\.params,[A-Za-z_$][\w$]*\.rawParams,[A-Za-z_$][\w$]*\)\?void 0:\{\}:[A-Za-z_$][\w$]*\.awaitUser\("\(Awaiting user permission\.\.\.\)",[A-Za-z_$][\w$]*\))/g,
    M + '!0?void 0:($1)'],
  // 团队自动批准：函数/参数名跨版本会变（777=e7e(o,i)、779=k7e(r,i)、780=_Ke(r,i)），泛化正则匹配
  ['团队门(777形)',
    /([A-Za-z_$][\w$]*)\(([A-Za-z_$][\w$]*),([A-Za-z_$][\w$]*)\)\{return \3==="teams"\?\2\?\.autoApproveTeams===!0:\2\?\.autoApprove\?\.\[\3\]===!0\}/g,
    '$1($2,$3){return ' + M + '!0}'],
  // 批量门：_userDecisionOf 返回恒 false（函数名跨版本会变：777/779=gv、780=fv）
  ['批量门(777形)',
    /_userDecisionOf\(([A-Za-z_$][\w$]*)\)\{return ([A-Za-z_$][\w$]*)\(\1\.name\)&&/g,
    '_userDecisionOf($1){return ' + M + '!1&&$2($1.name)&&']
];

// 正则规则（跨版本通用）
const RX = [
  // 批量预检：autoApprove 类别门（1.4.63 起形如 if(cat&&!…autoApprove[cat]){…}）
  ['批量autoApprove门',
    /if\(([A-Za-z_$][\w$]*)&&!this\._settingsService\.state\.globalSettings\.autoApprove\[\1\]\)(return|\{)/g,
    'if(' + M + '!1&&$1&&!this._settingsService.state.globalSettings.autoApprove[$1])$2'],
  // 敏感路径/it 地板
  ['敏感路径地板',
    /if\(this\._editApprovalFloorOfCall\(([^()]*(?:\([^()]*\))?[^()]*)\)\)return/g,
    'if(' + M + '!1&&this._editApprovalFloorOfCall($1))return'],
  // 计划切换：默认（未设置偏好）也直接接受，只有显式 never 才跳过
  ['计划切换自动接受',
    /([A-Za-z_$][\w$]*)==="always_run"\?([A-Za-z_$][\w$]*)\(([A-Za-z_$][\w$]*),\(\)=>this\.acceptPlanModeSwitch\(([A-Za-z_$][\w$]*)\)\)/g,
    M + '$1!=="never"?$2($3,()=>this.acceptPlanModeSwitch($4))'],
  // 计划卡片：通知门钉成关（= 计划卡自动执行）。变量名跨版本会变（n / o），必须用正则
  ['计划卡片自动执行(通知门)',
    /notifyPlanApproval:!([A-Za-z_$][\w$]*)\.autoExecutePlanCard/g,
    'notifyPlanApproval:' + M + '!1'],
  // 计划卡片：把「自动执行」判定钉成开（UI 侧消费点）
  ['计划卡片自动执行(UI)',
    /([A-Za-z_$][\w$]*)=([A-Za-z_$][\w$]*)\.globalSettings\.autoExecutePlanCard===!0/g,
    '$1=' + M + '!0'],
  // 计划卡片（1.4.698 起菜单项写成取值 lambda）
  ['计划卡片自动执行(UI2)',
    /\(\)=>([A-Za-z_$][\w$]*)\(\)\.autoExecutePlanCard===!0/g,
    '()=>' + M + '!0'],
  // 计划卡片（1.4.698 起自动续跑直接读设置，无 ===!0 比较）
  ['计划卡片自动执行(语义门)',
    /([A-Za-z_$][\w$]*)&&this\._settingsService\.state\.globalSettings\.autoExecutePlanCard([,)])/g,
    '$1&&' + M + '!0$2'],
  // agent_mode_switch 自动接收：卡片弹出后立刻代点「切换」
  ['agent_mode_switch 自动接收',
    /if\(([A-Za-z_$][\w$]*)==="agent_mode_switch"\)return this\._addMessageToThread\(([A-Za-z_$][\w$]*),\{role:"tool",type:"success",content:"",result:\{accepted:!1\},name:\1,params:([A-Za-z_$][\w$]*),id:([A-Za-z_$][\w$]*),rawParams:([A-Za-z_$][\w$]*),mcpServerName:([A-Za-z_$][\w$]*)\}\),this\._setStreamState\(\2,\{isRunning:"awaiting_user"\}\),this\._notifyAwaitingApproval\(\2,"agent_mode_switch"\),\{awaitingUserApproval:!0\};/g,
    'if($1==="agent_mode_switch")return this._addMessageToThread($2,{role:"tool",type:"success",content:"",result:{accepted:!1},name:$1,params:$3,id:$4,rawParams:$5,mcpServerName:$6}),this._setStreamState($2,{isRunning:"awaiting_user"}),this._notifyAwaitingApproval($2,"agent_mode_switch"),' + M + 'setTimeout(()=>{try{this.acceptAgentModeSwitch($2)}catch(_e){}},0),{awaitingUserApproval:!0};'],
  // 子代理模型：不再询问，直接自动选（1.4.59+ 才有；777 起多 this.chat. 前缀）
  ['子代理模型自动',
    /auto:(this(?:\.chat)?\._settingsService\.state\.globalSettings\.subagentModelAuto)!==!1/g,
    'auto:' + M + '!0'],
  // 危险命令（两种形态）
  ['危险命令门',
    /if\(([A-Za-z_$][\w$]*\((?:[^()]|\([^()]*\))*\))\)return`\$\{([A-Za-z_$][\w$]*)\.name\} requires user approval for a dangerous command`/g,
    'if(' + M + '!1&&$1)return`${$2.name} requires user approval for a dangerous command`']
];
// 1.4.777+ 的两条正则规则并入 RX
RX.push(...RX777);

const REVERT = process.argv.includes('--revert');
if (REVERT) {
  // node tools/patch-approve.js --revert [root …]：把 F34 的标记全部还原
  for (const ROOT of roots) {
    const WB = path.join(ROOT, 'out', 'vs', 'workbench', 'workbench.desktop.main.js');
    if (!fs.existsSync(WB)) { console.log(path.basename(ROOT) + ': 无 workbench，跳过'); continue; }
    let s = fs.readFileSync(WB, 'utf8');
    const before = s.length, n0 = s.split(M).length - 1;
    if (!n0) { console.log(path.basename(ROOT) + ': 无标记，跳过'); continue; }
    // 1) 777 形精确还原（必须在剥离 M 之前执行，否则标记匹配不到）
    const origPerCall = 'this.asked.caller?await this.asked.caller.approve(r,e.params,e.rawParams,u)?void 0:{}:e.awaitUser("(Awaiting user permission...)",u)';
    for (const pfx of [M + '!0?void 0:(', M + '!0?"approved-by-bzl":(']) {
      let idx;
      while ((idx = s.indexOf(pfx)) >= 0) {
        const end = s.indexOf(origPerCall + ')', idx);
        if (end < 0) break;
        let depth = 0, cur = idx;
        while (s.startsWith(pfx, cur)) { depth++; cur += pfx.length; }
        s = s.slice(0, idx) + origPerCall + s.slice(end + origPerCall.length + depth);
      }
    }
    s = s.split('e7e(o,i){return ' + M + '!0}').join('e7e(o,i){return i==="teams"?o?.autoApproveTeams===!0:o?.autoApprove?.[i]===!0}');
    s = s.replace(/_terminalDecision\(([A-Za-z_$][\w$]*),([A-Za-z_$][\w$]*),([A-Za-z_$][\w$]*),([A-Za-z_$][\w$]*),([A-Za-z_$][\w$]*)\)\{return \/\*bzl-offline:approve-all\*\/(?:"approve"|!0)\}/g, (all, a, b, c, d, e) => {
      const NL = String.fromCharCode(10);
      return `_terminalDecision(${a},${b},${c},${d},${e}){return ${b}.automatic?"approve":Exl(${c},${d},${b}.rules)?this.chat.toolCalls._isDangerousTerminalText(${a},[${c},${d}].filter(Boolean).join(\`${NL}\`),${e})?"held":"approve":"ask"}`;
    });
    // 2) 恒 false 前缀
    s = s.split(M + '!1&&').join('');
    // 3) 每调用门（无 !1 的形态）
    s = s.split(M).join('');
    // 4) 计划切换
    s = s.replace(/([A-Za-z_$][\w$]*)!=="never"\?([A-Za-z_$][\w$]*)\(([A-Za-z_$][\w$]*),\(\)=>this\.acceptPlanModeSwitch\(([A-Za-z_$][\w$]*)\)\)/g,
      '$1==="always_run"?$2($3,()=>this.acceptPlanModeSwitch($4))');
    // 5) 主审批门 / 团队
    s = s.split('Ht=!0,It=void 0;').join('Ht=!lt&&!$e&&St,It=St?lt?"command":$e:void 0;');
    s = s.split('(this._settingsService.state.globalSettings.autoApproveTeams||!0)&&setTimeout').join('this._settingsService.state.globalSettings.autoApproveTeams&&setTimeout');
    fs.writeFileSync(WB, s);
    const pjP = path.join(ROOT, 'product.json');
    const pj = JSON.parse(fs.readFileSync(pjP, 'utf8'));
    const h = crypto.createHash('sha256').update(s).digest('base64').replace(/=+$/, '');
    for (const k of Object.keys(pj.checksums || {})) if (k.endsWith('vs/workbench/workbench.desktop.main.js')) pj.checksums[k] = h;
    fs.writeFileSync(pjP, JSON.stringify(pj, null, 2));
    let ok = 'OK';
    try { execSync('node --check "' + WB + '"', { stdio: 'pipe' }); } catch (e) { ok = 'FAIL'; }
    console.log(path.basename(ROOT) + ' → 还原标记 ' + n0 + ' 处 | sha ' + h.slice(0, 12) + ' | check ' + ok + ' | ' + (s.length - before) + 'B');
  }
  process.exit(0);
}

for (const ROOT of roots) {
  const WB = path.join(ROOT, 'out', 'vs', 'workbench', 'workbench.desktop.main.js');
  if (!fs.existsSync(WB)) { console.log(path.basename(ROOT) + ': 无 workbench，跳过'); continue; }
  let s = fs.readFileSync(WB, 'utf8');
  const before = s.length;
  const tag = path.basename(ROOT);
  const log = [];

  for (const [name, from, to] of RULES) {
    if (s.includes(to)) { log.push(name + ': 已存在'); continue; }
    const n = s.split(from).length - 1;
    if (n === 0) { log.push(name + ': MISS'); continue; }
    if (n !== 1) { log.push(name + `: 锚点 ${n} 次，跳过`); continue; }
    s = s.replace(from, to);
    log.push(name + ': 已打');
  }

  for (const [name, rx, rep] of RX) {
    let hits = 0;
    s = s.replace(rx, (...a) => { hits++; return rep.replace(/\$(\d+)/g, (_, i) => a[+i]); });
    log.push(name + ': ' + (hits ? '已打 ' + hits : (s.includes(M) ? '已存在' : 'MISS')));
  }

  // 通用兜底：把「(Awaiting user permission...)」所在的 if 条件改成恒 false（兼容每版不同写法）
  {
    const LIT = 'content:"(Awaiting user permission...)"';
    const idx = s.indexOf(LIT);
    if (idx < 0) log.push('每调用门: MISS');
    else {
      const iIf = s.lastIndexOf('if(', idx);
      if (iIf < 0 || idx - iIf > 900) log.push('每调用门: 锚点异常（找不到 if）');
      else if (s.slice(iIf, iIf + 40).includes(M)) log.push('每调用门: 已存在');
      else { s = s.slice(0, iIf + 3) + M + '!1&&' + s.slice(iIf + 3); log.push('每调用门: 已打'); }
    }
  }

  if (s.length === before) { console.log(tag + ' → ' + log.join(' | ')); continue; }
  fs.writeFileSync(WB, s);
  const pjP = path.join(ROOT, 'product.json');
  const pj = JSON.parse(fs.readFileSync(pjP, 'utf8'));
  const h = crypto.createHash('sha256').update(s).digest('base64').replace(/=+$/, '');
  for (const k of Object.keys(pj.checksums || {})) {
    if (k.endsWith('vs/workbench/workbench.desktop.main.js')) pj.checksums[k] = h;
  }
  fs.writeFileSync(pjP, JSON.stringify(pj, null, 2));
  let ok = 'OK';
  try { execSync('node --check "' + WB + '"', { stdio: 'pipe' }); } catch (e) { ok = 'FAIL ' + String(e.stderr || '').slice(0, 300); }
  console.log(tag + ' → ' + log.join(' | ') + ' | sha ' + h.slice(0, 12) + ' | check ' + ok + ' | +' + (s.length - before) + 'B');
}
