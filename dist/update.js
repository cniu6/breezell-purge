// BZL 破甲 · 云端版本检测（异步、非阻塞、失败静默）
// 数据源：多个候选，逐个尝试，谁先拿到合法 tag 用谁。结果缓存到 %APPDATA%\Breezell\bzl-purge-update.json
// 触发：Box 空间页面打开（onDidOpenSurface）时 fire-and-forget；也可手动命令/页面按钮刷新。
const fs = require('fs');
const path = require('path');
const https = require('https');

const RELEASE_PAGE = 'https://github.com/cniu6/breezell-purge/releases';
const SOURCES = [
  { name: 'jsdelivr-gcore', kind: 'pkg', url: 'https://gcore.jsdelivr.net/gh/cniu6/breezell-purge@main/package.json' },
  { name: 'jsdelivr-cdn', kind: 'pkg', url: 'https://cdn.jsdelivr.net/gh/cniu6/breezell-purge@main/package.json' },
  { name: 'jsdelivr-fastly', kind: 'pkg', url: 'https://fastly.jsdelivr.net/gh/cniu6/breezell-purge@main/package.json' },
  { name: 'gh-api', kind: 'release', url: 'https://api.github.com/repos/cniu6/breezell-purge/releases/latest' },
  { name: 'gh-proxy', kind: 'release', url: 'https://gh-proxy.com/https://api.github.com/repos/cniu6/breezell-purge/releases/latest' }
];
const HEADERS = { 'User-Agent': 'bzl-purge-update-check', 'Accept': 'application/json', 'Cache-Control': 'no-cache' };
const TTL_MS = 10 * 60 * 1000;

function cacheFile(appDataDir) { return path.join(appDataDir || '', 'bzl-purge-update.json'); }
function verCmp(a, b) {
  const pa = String(a || '0').replace(/^v/, '').split('.').map(n => parseInt(n, 10) || 0);
  const pb = String(b || '0').replace(/^v/, '').split('.').map(n => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) { const d = (pa[i] || 0) - (pb[i] || 0); if (d) return d > 0 ? 1 : -1; }
  return 0;
}
function readCache(appDataDir) { try { return JSON.parse(fs.readFileSync(cacheFile(appDataDir), 'utf8')); } catch (e) { return null; } }
function writeCache(appDataDir, obj) {
  try { const f = cacheFile(appDataDir); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(Object.assign({ at: new Date().toISOString() }, obj), null, 2)); } catch (e) {}
}
function decorate(c, cur) {
  const latest = String((c.latest || '').replace(/^v/, ''));
  const status = (c.status === 'update' || c.status === 'current')
    ? (latest ? (verCmp(latest, cur) > 0 ? 'update' : 'current') : c.status) : c.status;
  return Object.assign({}, c, { status, current: cur });
}
function fetchOne(src, timeoutMs) {
  return new Promise(resolve => {
    let done = false;
    const finish = o => { if (!done) { done = true; try { req && req.destroy(); } catch (e) {} resolve(o); } };
    const timer = setTimeout(() => finish({ ok: false, err: 'timeout' }), timeoutMs);
    const sep = src.url.indexOf('?') >= 0 ? '&' : '?';
    let req;
    try {
      req = https.get(src.url + sep + 't=' + Date.now(), { headers: HEADERS }, res => {
        if (res.statusCode !== 200) { res.resume(); clearTimeout(timer); finish({ ok: false, err: 'http ' + res.statusCode }); return; }
        let body = ''; res.setEncoding('utf8');
        res.on('data', c => { body += c; if (body.length > 2e6) finish({ ok: false, err: 'too large' }); });
        res.on('end', () => {
          clearTimeout(timer);
          try {
            const j = JSON.parse(body);
            if (src.kind === 'pkg') {
              const latest = String(j.version || '').replace(/^v/, '');
              if (!latest) return finish({ ok: false, err: 'no version' });
              return finish({ ok: true, latest: latest, url: RELEASE_PAGE + '/tag/v' + latest, publishedAt: null, notes: '', sha256: null });
            }
            const latest = String((j.tag_name || j.name || '').replace(/^v/, ''));
            if (!latest) return finish({ ok: false, err: 'no tag' });
            const notes = (j.body || '').slice(0, 1200);
            const sha = (notes.match(/sha256:\s*`?([a-f0-9]{64})`?/i) || [])[1] || null;
            finish({ ok: true, latest: latest, url: j.html_url || RELEASE_PAGE, publishedAt: j.published_at || null, notes: notes, sha256: sha });
          } catch (e) { finish({ ok: false, err: String(e && e.message || e) }); }
        });
      });
      req.on('error', e => { clearTimeout(timer); finish({ ok: false, err: String(e && e.message || e) }); });
    } catch (e) { clearTimeout(timer); finish({ ok: false, err: String(e && e.message || e) }); }
  });
}

function check(appDataDir, currentVersion, opts) {
  opts = opts || {};
  const cur = String(currentVersion || '0').replace(/^v/, '');
  const cached0 = readCache(appDataDir);
  const fresh = cached0 && cached0.status !== 'error' && cached0.checkedAt && (Date.now() - new Date(cached0.checkedAt).getTime() < TTL_MS);
  if (fresh && !opts.force) return Promise.resolve(decorate(cached0, cur));
  return (async () => {
    const errors = [];
    for (const src of SOURCES) {
      const r = await fetchOne(src, 6000);
      if (r.ok) {
        const out = { status: verCmp(r.latest, cur) > 0 ? 'update' : 'current', latest: r.latest, url: r.url, publishedAt: r.publishedAt, notes: r.notes, sha256: r.sha256, checkedAt: new Date().toISOString(), source: src.name, error: null };
        writeCache(appDataDir, out); return out;
      }
      errors.push(src.name + ': ' + r.err);
    }
    const out = Object.assign({}, cached0 || {}, { status: 'error', error: errors.join(' | '), checkedAt: new Date().toISOString() });
    writeCache(appDataDir, out); return out;
  })();
}
function cached(appDataDir, currentVersion) { return decorate(readCache(appDataDir) || { status: 'unknown' }, currentVersion); }
module.exports = { check, cached, cacheFile, verCmp };
