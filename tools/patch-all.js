// 一键补丁：自动找出「当前热更新根 + 所有 hot 目录 + install 底座」逐根重打，再跑验收
// 用法: node tools/patch-all.js
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');

const here = __dirname;
const appdata = process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming');
const hotRoot = path.join(appdata, 'Breezell', 'hot-runtime');

const roots = [];
function pushRoot(p) {
  const wb = path.join(p, 'out', 'vs', 'workbench', 'workbench.desktop.main.js');
  if (fs.existsSync(wb) && !roots.includes(p)) roots.push(p);
}

// 1. 当前运行时
try {
  const cur = JSON.parse(fs.readFileSync(path.join(hotRoot, 'current.json'), 'utf8'));
  if (cur && cur.dir) pushRoot(path.join(hotRoot, cur.dir));
} catch (e) { console.log('current.json 读取失败: ' + e.message); }

// 2. 其余 hot 目录（回滚目标也要能跑）
try {
  for (const e of fs.readdirSync(hotRoot, { withFileTypes: true })) {
    if (e.isDirectory()) pushRoot(path.join(hotRoot, e.name));
  }
} catch (e) {}

// 3. install 底座
pushRoot(path.join(process.env.LOCALAPPDATA || '', 'Programs', 'Breezell', 'resources', 'app'));

if (!roots.length) { console.log('没找到任何可打补丁的根'); process.exit(1); }

console.log('目标根 ' + roots.length + ' 个：');
roots.forEach(r => console.log('  ' + r));

let wbTotal = 0, wbMissing = 0;
for (const r of roots) {
  console.log('\n=== ' + r + ' ===');
  try {
    const out = execFileSync('node', [path.join(here, 'repatch-wb.js'), r], { encoding: 'utf8' });
    const keep = out.split('\n').filter(l => /hm-live|hm-gate|命令桥|白名单|✔|⚠|校验和|node --check/.test(l));
    console.log(keep.join('\n'));
  } catch (e) {
    console.log('repatch 失败: ' + String(e.stdout || e.message).slice(0, 400));
  }
}

// 4. 验收（以当前运行时根跑一次全量 verify）
const verifyRoot = roots[0];
console.log('\n=== patch-verify (' + verifyRoot + ') ===');
try {
  const out = execFileSync('node', [path.join(here, 'patch-verify.js'), verifyRoot], { encoding: 'utf8' });
  const lines = out.split('\n');
  console.log(lines.filter(l => /❌|\/69/.test(l)).join('\n') || lines.slice(-3).join('\n'));
  wbMissing = lines.filter(l => /❌(?!\s*=0)/.test(l)).length;
} catch (e) {
  console.log(String(e.stdout || e.message).slice(-1500));
}

// 5. 落点统计
console.log('\n=== marks ===');
for (const r of roots) {
  try { execFileSync('node', [path.join(here, 'marks.js'), r], { stdio: 'inherit' }); } catch (e) { }
}

console.log('\n完成。若宿主正在运行，重启一次让补丁生效（补丁只在 workbench 重新加载时进入内存）。');
process.exit(wbMissing ? 2 : 0);
