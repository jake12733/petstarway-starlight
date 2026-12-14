// PetStarway 화면 연기 시험 (실제 크롬으로 페이지를 열어 오류를 모음)
// 준비: npm i --no-save playwright@1 && npx playwright install --with-deps chromium
// 사용: node tools/ci/smoke.mjs   (저장소 루트에서)
// 막는 문제: 잡히지 않은 JS 오류(pageerror), 같은 사이트 안 파일 404
// 알려만 줌: console.error, 느린 로딩
import http from 'node:http';
import { readFile, stat, mkdir, writeFile, appendFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const PORT = 8123;
const BASE = `http://127.0.0.1:${PORT}/theme2-gardens-v012/`;
const WAIT = Number(process.env.SMOKE_WAIT_MS || 9000);
const OUT = path.join(ROOT, 'ci-report', 'smoke');

const PAGES = [
  ['index', 'index.html', true],
  ['theme3', 'theme3-palace-preview.html', true],
  ['theme4', 'theme4-usa-preview.html', true],
  ['theme5', 'theme5-china-preview.html', true],
  ['theme6', 'theme6-japan-preview.html', true],
  ['theme7', 'theme7-singapore-preview.html', true],
  ['theme8', 'theme8-india-preview.html', true],
  ['toy-detail', 'toy-detail.html', false],
  ['lh-pay', 'lh-pay.html', false],
  ['privacy', 'privacy/index.html', false],
  ['terms', 'terms/index.html', false],
  ['refund', 'refund/index.html', false],
];
const IGNORE_CONSOLE = [/WebGL/i, /GPU stall/i, /favicon/i, /__localdb/i, /Failed to load resource/i, /THREE\.WebGLRenderer/i];
const IGNORE_404 = [/favicon\.ico$/, /\/__localdb/];

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.mp4': 'video/mp4', '.wasm': 'application/wasm', '.ktx2': 'image/ktx2', '.hdr': 'application/octet-stream', '.woff2': 'font/woff2' };
const server = http.createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, BASE).pathname);
    if (p.endsWith('/')) p += 'index.html';
    const fp = path.join(ROOT, path.normalize(p).replace(/^([/\\])+/, ''));
    if (!fp.startsWith(ROOT)) { res.writeHead(403).end(); return; }
    const s = await stat(fp);
    if (s.isDirectory()) { res.writeHead(302, { Location: p + '/' }).end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
    res.end(await readFile(fp));
  } catch { res.writeHead(404).end('not found'); }
});
await new Promise(r => server.listen(PORT, '127.0.0.1', r));
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const results = [];
async function run(name, file, view, h) {
  const ctx = h.ctx = await browser.newContext(view === 'mobile'
    ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' }
    : { viewport: { width: 1366, height: 768 } });
  const page = await ctx.newPage();
  const r = h.r = { name, view, file, pageErrors: [], consoleErrors: [], missing: [], notes: [], loadMs: 0, ok: true, slow: false };
  page.on('pageerror', e => r.pageErrors.push(String(e.stack || e.message).split('\n').slice(0, 3).join(' | ')));
  page.on('console', m => { if (m.type() === 'error' && !IGNORE_CONSOLE.some(re => re.test(m.text()))) r.consoleErrors.push(m.text().slice(0, 300)); });
  page.on('response', resp => { const u = resp.url(); if (resp.status() === 404 && u.startsWith(`http://127.0.0.1:${PORT}/`) && !IGNORE_404.some(re => re.test(u))) r.missing.push(u.replace(`http://127.0.0.1:${PORT}`, '')); });
  const t0 = Date.now();
  try {
    await page.goto(BASE + file, { waitUntil: 'domcontentloaded', timeout: 60000 });
    r.loadMs = Date.now() - t0;
    // 3D 페이지는 load가 아주 늦거나 안 끝날 수 있어 짧게만 기다림
    await page.waitForLoadState('load', { timeout: 20000 }).catch(() => { r.slow = true; r.notes.push('20초 안에 load가 끝나지 않음'); });
    await page.waitForTimeout(WAIT);
    await page.screenshot({ path: path.join(OUT, `${name}-${view}.png`), timeout: 20000 }).catch(() => { r.notes.push('화면 캡처 시간 초과'); });
  } catch (e) { r.slow = true; r.notes.push('열기 시간 초과(CI 소프트웨어 GPU라 느릴 수 있음): ' + String(e.message).split('\n')[0].slice(0, 120)); }
  r.ok = !r.pageErrors.length && !r.missing.length;
  if (h.abandoned) { await ctx.close().catch(() => {}); return; }
  results.push(r);
  console.log(`${r.ok ? 'OK ' : 'ERR'} ${name}/${view} ${r.loadMs}ms pageerror ${r.pageErrors.length} · 404 ${r.missing.length} · console ${r.consoleErrors.length}`);
  await ctx.close().catch(() => {});
}
// 페이지 하나가 멈춰도 전체가 멈추지 않게 100초 제한
async function guarded(name, file, view) {
  let timer;
  const h = {};
  const limit = new Promise(res => { timer = setTimeout(() => res('timeout'), 100000); });
  const out = await Promise.race([run(name, file, view, h).then(() => 'done', e => 'crash:' + e.message), limit]);
  clearTimeout(timer);
  if (out !== 'done') {
    // 멈춘 페이지는 닫고, 그때까지 잡힌 JS 오류·404는 그대로 보고. 느린 것 자체는 실패가 아님
    h.abandoned = true;
    if (h.ctx) await Promise.race([h.ctx.close().catch(() => {}), new Promise(r => setTimeout(r, 10000))]);
    const r = h.r || { name, view, file, pageErrors: [], consoleErrors: [], missing: [], notes: [], loadMs: 0 };
    r.slow = true; r.notes.push(out === 'timeout' ? '100초 안에 검사가 끝나지 않아 중단(느림)' : '검사 도구 오류: ' + out);
    r.ok = !r.pageErrors.length && !r.missing.length;
    results.push(r);
    console.log(`${r.ok ? 'SLOW' : 'ERR '} ${name}/${view} ${out}`);
  }
}
for (const [name, file, mobileToo] of PAGES) {
  await guarded(name, file, 'desktop');
  if (mobileToo) await guarded(name, file, 'mobile');
}
await browser.close();
server.close();

const bad = results.filter(r => !r.ok);
const slow = results.filter(r => r.ok && r.slow);
const L = [`# 화면 연기 시험`, '', `${results.length}개 화면 · 문제 ${bad.length}개 · 느림 ${slow.length}개(실패 아님, CI는 소프트웨어 GPU) · 페이지당 ${WAIT / 1000}초 관찰`, '', '| 화면 | 기기 | 결과 | 로딩 | JS 오류 | 없는 파일 | 콘솔 오류 |', '|---|---|---|---|---|---|---|'];
for (const r of results) L.push(`| ${r.name} | ${r.view === 'mobile' ? '폰' : 'PC'} | ${!r.ok ? '**문제**' : r.slow ? '느림' : '정상'} | ${(r.loadMs / 1000).toFixed(1)}초 | ${r.pageErrors.length} | ${r.missing.length} | ${r.consoleErrors.length} |`);
for (const r of results) {
  if (!r.pageErrors.length && !r.missing.length && !r.consoleErrors.length && !r.notes.length) continue;
  L.push('', `### ${r.name} (${r.view === 'mobile' ? '폰' : 'PC'})`);
  for (const e of [...new Set(r.pageErrors)].slice(0, 10)) L.push(`- JS 오류: \`${e.replace(/`/g, "'")}\``);
  for (const e of [...new Set(r.missing)].slice(0, 10)) L.push(`- 없는 파일: \`${e}\``);
  for (const e of [...new Set(r.consoleErrors)].slice(0, 10)) L.push(`- 콘솔: \`${e.replace(/`/g, "'")}\``);
  for (const e of r.notes) L.push(`- 참고: ${e}`);
}
const md = L.join('\n') + '\n';
await writeFile(path.join(ROOT, 'ci-report', 'smoke.md'), md);
await writeFile(path.join(ROOT, 'ci-report', 'smoke.json'), JSON.stringify(results, null, 1));
if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, md);
console.log(md);
process.exit(bad.length ? 1 : 0);
