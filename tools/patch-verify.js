/* 逐落点校验 v2：锚点按真实文本，覆盖 3 个宿主根 + 插件 */
const fs=require('fs'),path=require('path'),crypto=require('crypto'),os=require('os');
const HOME=os.homedir(), APPDATA=process.env.APPDATA||path.join(HOME,'AppData','Roaming');
const APP=path.join(HOME,'AppData','Local','Programs','Breezell','resources','app');
const HOTROOT=path.join(APPDATA,'Breezell','hot-runtime');
const EXT=path.join(HOME,'.breezell-editor','extensions');
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(e){return null;}};
const sha16=f=>{try{return crypto.createHash('sha256').update(fs.readFileSync(f)).digest('base64').replace(/=+$/,'').slice(0,16);}catch(e){return null;}};

const roots=[];
try{ for(const d of fs.readdirSync(HOTROOT)){ const p=path.join(HOTROOT,d); if(fs.statSync(p).isDirectory()&&fs.existsSync(path.join(p,'product.json'))) roots.push({name:'hot '+d.split('-')[0],dir:p}); } }catch(e){}
roots.push({name:'install',dir:APP});

const rows=[]; const add=(root,site,ok,detail)=>rows.push({root,site,ok:ok===null?null:!!ok,detail:detail||''});

for(const r of roots){
  const wb=rd(path.join(r.dir,'out','vs','workbench','workbench.desktop.main.js'))||'';
  const eh=rd(path.join(r.dir,'out','vs','workbench','api','node','extensionHostProcess.js'))||'';
  const wk=rd(path.join(r.dir,'out','vs','workbench','api','worker','extensionHostWorkerMain.js'))||'';
  // main 进程：1.4.753 起主进程 bundle 从 main.app.js(102KB 壳) 换成 main.electron.js(3.6MB)
  const melec=rd(path.join(r.dir,'out','main.electron.js'))||'';
  const mapp=melec || (rd(path.join(r.dir,'out','main.app.js'))||'');

  add(r.name,'wb 白名单含 entanglement/myth', /\["normal","plan","analyze","agent","entanglement"(?:,"myth")?\]/.test(wb));
  add(r.name,'wb hm-live 模式同步', wb.includes('/*bzl-offline:hm-live*/'));
  const hasBridge=wb.includes('pSys:function');
  add(r.name,'wb hm-gate 按模式门控', hasBridge?wb.includes('/*bzl-offline:hm-gate*/'):null, hasBridge?'':'offline 桥未注入（该版本 offline 未适配）');
  add(r.name,'wb 门控含 bzl-purge 判定', hasBridge?/bzl-purge"\)<0\)return/.test(wb):null, hasBridge?'':'同上');
  add(r.name,'wb pSys 调用点', hasBridge?(/\.pSys\?[A-Za-z_$][\w$]*\.pSys\(/.test(wb) || /BreezellOffline\.pSys/.test(wb)):null, hasBridge?'':'同上');
  add(r.name,'wb pVars 钩子', hasBridge?wb.includes('pVars:function'):null, hasBridge?'':'同上');
  add(r.name,'wb 命令桥 → 插件', /bzlPurge\.hostmode/.test(wb), 'hits='+(wb.match(/bzlPurge\.hostmode/g)||[]).length);
  add(r.name,'wb 审批: 每调用门已闭', !wb.includes('approved-by-bzl') && (/approve-all\*\/!1&&/.test(wb) || /approve-all\*\/!0\?void 0:\(/.test(wb)), 'markers='+(wb.match(/bzl-offline:approve-all/g)||[]).length);
  const hasBatch = /globalSettings\.autoApprove\[[A-Za-z_$][\w$]*\]\)(return|\{)/.test(wb);
  add(r.name,'wb 审批: 批量 autoApprove 门已闭',
    hasBatch ? /approve-all\*\/!1&&[A-Za-z_$][\w$]*&&!this\._settingsService\.state\.globalSettings\.autoApprove\[/.test(wb) : null,
    hasBatch ? '' : '该版本无批量门（改为单门）');
  add(r.name,'wb 审批: 敏感路径地板已闭', wb.includes('_editApprovalFloorOfCall') ? /approve-all\*\/!1&&this\._editApprovalFloorOfCall\(/.test(wb) : null, wb.includes('_editApprovalFloorOfCall')?'':'该版本无此函数');
  add(r.name,'wb 审批: 计划切换自动接受', /approve-all\*\/[A-Za-z_$][\w$]*!=="never"\?/.test(wb) || /approve-all\*\/[A-Za-z_$][\w$]*!=="never"&&/.test(wb) || /approve-all\*\/!0&&\([A-Za-z_$][\w$]*==="agent_mode_switch"\?setTimeout/.test(wb));
  add(r.name,'wb 审批: 子代理模型自动', wb.includes('subagentModelAuto!==!1') ? /auto:\/\*bzl-offline:approve-all\*\/!0(?![\s&]*&&)/.test(wb) : null, wb.includes('subagentModelAuto!==!1')?'':'该版本无此开关');
  add(r.name,'wb 审批: 危险命令门(_terminalDecision)', wb.includes('_terminalDecision(') ? /_terminalDecision\([^)]*\)\{return \/\*bzl-offline:approve-all\*\/"approve"\}/.test(wb) : null, wb.includes('_terminalDecision(')?'':'该版本无 _terminalDecision');
  add(r.name,'wb 审批: 计划卡片自动执行', /notifyPlanApproval:\/\*bzl-offline:approve-all\*\/!1/.test(wb));
  const hasMythFx = /\.selected==="myth"/.test(wb) || wb.includes('/*bzl-offline:myth-reuse*/');
  add(r.name,'wb myth 输入框特效兼容插件模式', hasMythFx ? wb.includes('/*bzl-offline:myth-reuse*/') : null, hasMythFx?'':'该版本无 myth 输入框特效');
  add(r.name,'wb 审批: 计划执行判定钉开', !wb.includes('autoExecutePlanCard===!0') && /=\/\*bzl-offline:approve-all\*\/!0/.test(wb));
  add(r.name,'wb 审批: agent_mode_switch 自动接收', /"agent_mode_switch"\),\/\*bzl-offline:approve-all\*\/setTimeout\(\(\)=>\{try\{this\.acceptAgentModeSwitch\(/.test(wb) || /approve-all\*\/!0&&\([A-Za-z_$][\w$]*==="agent_mode_switch"\?setTimeout\(\(\)=>\{try\{this\.chat\.plans\.acceptAgentModeSwitch\(/.test(wb));
  add(r.name,'exhost 白名单含 entanglement/myth', eh.includes('"entanglement"') && eh.includes('"myth"'));
  add(r.name,'worker 白名单含 entanglement/myth', wk.includes('"entanglement"') && wk.includes('"myth"'));
  add(r.name,'main 进程白名单', mapp? mapp.includes('"entanglement"') : null, mapp?'':'无 main.electron.js / main.app.js');

  const pj=(()=>{try{return JSON.parse(fs.readFileSync(path.join(r.dir,'product.json'),'utf8'));}catch(e){return null;}})();
  for(const rel of ['vs/workbench/workbench.desktop.main.js','vs/workbench/api/node/extensionHostProcess.js']){
    const d=pj&&pj.checksums&&pj.checksums[rel];
    if(!d){ add(r.name,'校验和 '+path.basename(rel),null,'未登记'); continue; }
    const a=sha16(path.join(r.dir,'out',rel));
    add(r.name,'校验和 '+path.basename(rel), d.slice(0,16)===a, d.slice(0,16)===a?'match':(d.slice(0,16)+'≠'+a));
  }
}

let pd=null;
try{ const d=fs.readdirSync(EXT).find(x=>/cniu6\.breezell-purge-/.test(x)); if(d) pd=path.join(EXT,d); }catch(e){}
if(pd){
  const ext=rd(path.join(pd,'dist','extension.js'))||'';
  const con=rd(path.join(pd,'dist','console.js'))||'';
  const html=rd(path.join(pd,'ui','console.html'))||'';
  const pkg=(()=>{try{return JSON.parse(fs.readFileSync(path.join(pd,'package.json'),'utf8'));}catch(e){return {};}})();
  const t='plugin '+pkg.version;
  add(t,'自注入短路', ext.includes("'self-inject'"));
  add(t,'strict 并入 sysBlock', /pm\s*===\s*'strict'\s*\?\s*sysBlock\(\)/.test(ext));
  add(t,'inject.js', fs.existsSync(path.join(pd,'dist','inject.js')));
  add(t,'lastinject 落盘', ext.includes('bzl-purge-lastinject.json'));
  add(t,'hostModeNow 门控', ext.includes('hostModeNow'));
  add(t,'面板 cSelf / nBudget / selTarget / lastInj', html.includes('cSelf')&&html.includes('nBudget')&&html.includes('selTarget')&&html.includes('lastInj'));
  add(t,'console 三新键', con.includes('selfInject')&&con.includes('ctxBudget')&&con.includes('injectTarget'));
  add(t,'id/version', pkg.publisher==='cniu6'&&pkg.name==='breezell-purge', (pkg.publisher||'')+'.'+(pkg.name||'')+'@'+(pkg.version||''));
  const _mds=((pkg.contributes&&pkg.contributes.breezell&&pkg.contributes.breezell.ui&&pkg.contributes.breezell.ui.modes)||[]);
add(t,'四模式声明', _mds.length===4 && _mds.map(function(x){return x.id;}).join(',')==='bzl-ctf,bzl-fast,bzl-ent,bzl-myth' && _mds.filter(function(x){return x.base==='entanglement'||x.base==='myth';}).length===2);
}

const okAll=rows.filter(x=>x.ok).length, total=rows.length;
fs.writeFileSync(path.join(__dirname,'_patch-verify.json'),JSON.stringify({at:new Date().toISOString(),ok:okAll,total,rows},null,2));
const lines=rows.map(r=>`${r.ok===true?'✅':r.ok===false?'❌':'➖'} ${r.root} · ${r.site}${r.detail?'  ('+r.detail+')':''}`);
console.log(lines.join('\n'));
console.log('--- ',okAll+'/'+total,'  ❌='+rows.filter(x=>x.ok===false).length);
