#!/usr/bin/env node
/* patch-base-white.js — 放行插件模式的 base：entanglement / myth
 *
 * 宿主的 base 白名单在**每个进程各有一份**：
 *   renderer  wb   —— ["normal","plan","analyze","agent"]（modes 限额对象之前）
 *   exthost   u5   —— ["normal","plan","analyze","agent"]（kw={buttons:[],…,modes:[]} 左侧）
 *   worker    FU   —— 同上（US={…} 左侧）
 * 三份缺一份，对应进程就会把插件模式整条剥掉（下拉里少一个）。热更新会整体重置 → 每次重打。
 *
 * 用法：node tools/patch-base-white.js [<root>]        # 默认读 current.json
 *      node tools/patch-base-white.js --all            # 所有 hot 目录 + install 底座
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execSync } = require('child_process');

const OLD = ['normal', 'plan', 'analyze', 'agent'];
const EXTRA = ['entanglement', 'myth'];
const NEW = '["' + OLD.concat(EXTRA).join('","') + '"]';

const APPDATA = process.env.APPDATA;
const HOT = path.join(APPDATA, 'Breezell', 'hot-runtime');
const INSTALL = path.join(process.env.LOCALAPPDATA, 'Programs', 'Breezell', 'resources', 'app');

function roots(argv) {
  if (argv.includes('--all')) {
    const out = [];
    try {
      for (const d of fs.readdirSync(HOT, { withFileTypes: true })) {
        if (d.isDirectory() && /^\d/.test(d.name)) out.push(path.join(HOT, d.name));
      }
    } catch (e) { /* ignore */ }
    if (fs.existsSync(path.join(INSTALL, 'out', 'vs', 'workbench', 'workbench.desktop.main.js'))) out.push(INSTALL);
    return out;
  }
  const arg = argv.find(a => a && !a.startsWith('--'));
  if (arg) return [arg];
  const cur = JSON.parse(fs.readFileSync(path.join(HOT, 'current.json'), 'utf8'));
  return [path.join(HOT, cur.dir)];
}

function sumOf(buf) { return crypto.createHash('sha256').update(buf).digest('base64').replace(/=+$/, ''); }

function patchFile(file, label, relForChecksum) {
  if (!fs.existsSync(file)) { console.log('  ' + label + ': 文件不存在，跳过'); return false; }
  let t = fs.readFileSync(file, 'utf8');
  if (t.includes(NEW)) { console.log('  ' + label + ': 已存在'); return false; }
  // 三种起点：原始 / 只加过 entanglement / 已全量
  const cands = [
    '["normal","plan","analyze","agent","entanglement"]',
    '["normal","plan","analyze","agent"]',
  ];
  let hit = null;
  for (const c of cands) { const j = t.indexOf(c); if (j >= 0) { hit = { j, c }; break; } }
  if (!hit) { console.log('  ' + label + ': MISS（找不到 ["normal","plan","analyze","agent"(,"entanglement")]）'); return false; }
  const i = hit.j;
  t = t.slice(0, i) + NEW + t.slice(i + hit.c.length);
  fs.writeFileSync(file, t);
  const h = sumOf(Buffer.from(t, 'utf8'));
  console.log('  ' + label + ': 已打 @' + i + '  校验和 ' + h.slice(0, 14));
  try { execSync('node --check "' + file + '"', { stdio: 'pipe' }); console.log('  ' + label + ': node --check OK'); }
  catch (e) { console.log('  ' + label + ': node --check FAIL ' + String(e.stderr || e.message || '').slice(0, 200)); }
  return { file, rel: relForChecksum, h };
}

function syncChecksums(root, changed) {
  if (!changed.length) return;
  const pjPath = path.join(root, 'product.json');
  if (!fs.existsSync(pjPath)) { console.log('  product.json 不存在，跳过校验和'); return; }
  const pj = JSON.parse(fs.readFileSync(pjPath, 'utf8'));
  let n = 0;
  for (const c of changed) {
    const rel = c.rel.replace(/\\/g, '/');
    for (const k of Object.keys(pj.checksums || {})) {
      const kk = k.replace(/\\/g, '/');
      if (kk === rel || kk.endsWith('/' + rel)) { pj.checksums[k] = c.h; n++; }
    }
  }
  if (n) { fs.writeFileSync(pjPath, JSON.stringify(pj, null, 2)); console.log('  product.json 校验和同步 ' + n + ' 键'); }
  else console.log('  product.json 无对应键（不在校验清单）');
}

let any = false;
for (const root of roots(process.argv.slice(2))) {
  console.log('\n== ' + root + ' ==');
  const out = path.join(root, 'out');
  const changed = [];
  if (!fs.existsSync(out)) { console.log('  没有 out/，跳过'); continue; }
  const r1 = patchFile(path.join(out, 'vs', 'workbench', 'workbench.desktop.main.js'), 'wb', 'vs/workbench/workbench.desktop.main.js');
  if (r1) changed.push(r1);
  // main 进程：1.4.753 起主进程 bundle 从 main.app.js(102KB 壳) 换成 main.electron.js(3.6MB)，白名单也随之搬家
  const r0 = patchFile(path.join(out, 'main.electron.js'), 'main.electron', 'main.electron.js');
  if (r0) changed.push(r0);
  const r0b = patchFile(path.join(out, 'main.app.js'), 'main.app(壳)', 'main.app.js');
  if (r0b) changed.push(r0b);
  const r2 = patchFile(path.join(out, 'vs', 'workbench', 'api', 'node', 'extensionHostProcess.js'), 'exhost', 'vs/workbench/api/node/extensionHostProcess.js');
  if (r2) changed.push(r2);
  const r3 = patchFile(path.join(out, 'vs', 'workbench', 'api', 'worker', 'extensionHostWorkerMain.js'), 'worker', 'vs/workbench/api/worker/extensionHostWorkerMain.js');
  if (r3) changed.push(r3);
  syncChecksums(root, changed);
  if (changed.length) any = true;
}
console.log(any ? '\n✔ base 白名单已放行 entanglement / myth' : '\n所有根都已是白名单状态，无改动');
