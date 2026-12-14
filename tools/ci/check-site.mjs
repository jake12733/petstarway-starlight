// PetStarway 사이트 정적 검사 (의존성 없음, Node 20+)
// 1) JS 문법  2) 로컬 파일 참조(없는 파일)  3) ?v= 캐시 태그(바뀐 파일인데 태그 그대로)
// 4) 프런트 비밀키  5) 디버그 훅(경고)
// 사용: node tools/ci/check-site.mjs [--base <git ref>]
// 결과: 콘솔 + ci-report/check-site.md, 오류가 있으면 exit 1
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, existsSync, mkdirSync, writeFileSync, appendFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import os from 'node:os';

const ROOT = process.cwd();
const SITE = 'theme2-gardens-v012';
const args = process.argv.slice(2);
const baseRef = args.includes('--base') ? args[args.indexOf('--base') + 1] : (process.env.CHECK_BASE || '');

const errors = []; // 막는 문제
const warns = [];  // 알려만 줌
const err = (kind, file, msg) => errors.push({ kind, file, msg });
const warn = (kind, file, msg) => warns.push({ kind, file, msg });

function git(...a) { return execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 }); }

// 저장소 파일 목록
let files;
if (process.env.CHECK_PATHS_JSON) files = JSON.parse(readFileSync(process.env.CHECK_PATHS_JSON, 'utf8'));
else files = git('ls-files').split('\n').filter(Boolean);
const fileSet = new Set(files);
const isCode = p => p.startsWith(SITE + '/') && !p.includes('/vendor/') && !p.includes('/archive/');
const jsFiles = files.filter(p => isCode(p) && /\.(m?js)$/.test(p));
const htmlFiles = files.filter(p => isCode(p) && /\.html$/.test(p));
const read = p => readFileSync(path.join(ROOT, p), 'utf8');

// 1) JS 문법: 모듈로 먼저, 안 되면 일반 스크립트로
// 파일마다 node를 띄우면 느려서, vm 모듈로 한 프로세스에서 파싱만 함
const checker = `
const vm=require('node:vm'),fs=require('node:fs');
const list=JSON.parse(fs.readFileSync(0,'utf8'));const out=[];
for(const f of list){const src=fs.readFileSync(f,'utf8');
 try{new vm.SourceTextModule(src,{identifier:f});continue}catch(e){
  try{new vm.Script(src,{filename:f});continue}catch(e2){
   const m=String(e.stack||'').match(/:(\\d+)\\n/);out.push({f,line:m?m[1]:'',msg:String(e.message)})}}}
process.stdout.write(JSON.stringify(out));`;
let syn;
if (vm.SourceTextModule) { // node --experimental-vm-modules 로 실행했을 때: 같은 프로세스에서
  const out = [];
  for (const f of jsFiles) {
    const src = read(f);
    try { new vm.SourceTextModule(src, { identifier: f }); continue; } catch (e) {
      try { new vm.Script(src, { filename: f }); continue; } catch {
        const m = String(e.stack || '').match(new RegExp(f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ':(\\d+)')); out.push({ f, line: m ? m[1] : '', msg: String(e.message) });
      }
    }
  }
  syn = { status: 0, stdout: JSON.stringify(out) };
} else syn = spawnSync(process.execPath, ['--experimental-vm-modules', '--no-warnings', '-e', checker], { input: JSON.stringify(jsFiles), cwd: ROOT, encoding: 'utf8', maxBuffer: 16 << 20 });
if (syn.status !== 0) err('문법', '-', '문법 검사기를 실행하지 못함: ' + (syn.stderr || '').slice(0, 300));
else for (const r of JSON.parse(syn.stdout || '[]')) {
  if (!r.line) { // 줄 번호는 node --check 로 다시 얻음 (실패한 파일만)
    try {
      const tmp = path.join(os.tmpdir(), 'psw-syntax-' + process.pid + '.mjs');
      writeFileSync(tmp, read(r.f));
      const c = spawnSync(process.execPath, ['--check', tmp], { encoding: 'utf8', timeout: 15000 });
      const m = (c.stderr || '').match(/\.mjs:(\d+)/); if (m) r.line = m[1];
    } catch {}
  }
  err('문법', r.f, (r.line ? r.line + '번째 줄: ' : '') + r.msg);
}

// 2) 로컬 참조: HTML의 src/href, JS의 import
const refRe = {
  html: /<[^>]*?\b(?:src|href)\s*=\s*["']([^"'#]+)["'][^>]*>/gi,
  js: /(?:import\s*(?:[\w*{}\s,]+from\s*)?|import\s*\(\s*|new\s+URL\s*\(\s*)["'`](\.{1,2}\/[^"'`$]+?)["'`]/g,
};
const refs = []; // { from, to, tag, raw }
function addRefs(f, kind) {
  const src = read(f);
  for (const m of src.matchAll(refRe[kind])) {
    const raw = m[1].trim();
    if (/^(?:[a-z]+:|\/\/|data:|mailto:|tel:|javascript:|#|\{|\$)/i.test(raw)) continue;
    if (raw.startsWith('/')) continue; // 절대 경로는 배포 위치에 따라 달라서 건너뜀
    const [p, q = ''] = raw.split('?');
    if (!p || p.endsWith('/')) continue;
    const to = path.posix.normalize(path.posix.join(path.posix.dirname(f), decodeURIComponent(p)));
    const tag = (q.match(/(?:^|&)v=([^&]+)/) || [])[1] || '';
    refs.push({ from: f, to, tag, raw });
    if (!fileSet.has(to)) {
      const msg = `"${raw}" 가 가리키는 ${to} 파일이 저장소에 없음`;
      if (/data-development/.test(m[0])) warn('없는 파일(개발용 링크)', f, msg); else err('없는 파일', f, msg);
    }
  }
}
htmlFiles.forEach(f => addRefs(f, 'html'));
jsFiles.forEach(f => addRefs(f, 'js'));

// 3) 캐시 태그: 이번 변경에서 내용이 바뀐 파일을 부르는 ?v= 태그가 그대로면 오류
if (baseRef) {
  let changed = [];
  try { changed = git('diff', '--name-only', `${baseRef}...HEAD`).split('\n').filter(Boolean); }
  catch { warn('캐시 태그', '-', `기준 ${baseRef} 와 비교하지 못함 (얕은 clone?)`); }
  const changedSet = new Set(changed);
  const baseText = new Map();
  const readBase = f => { if (!baseText.has(f)) { try { baseText.set(f, git('show', `${baseRef}:${f}`)); } catch { baseText.set(f, null); } } return baseText.get(f); };
  for (const r of refs) {
    if (!r.tag || !changedSet.has(r.to)) continue;
    if (readBase(r.to) === null) continue; // 새 파일
    const before = readBase(r.from);
    if (before === null) continue;
    const name = path.posix.basename(r.to).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const old = [...before.matchAll(new RegExp(name + '\\?(?:[^"\'`]*&)?v=([^&"\'`]+)', 'g'))].map(m => m[1]);
    if (old.includes(r.tag)) err('캐시 태그', r.from, `${r.to} 내용이 바뀌었는데 ?v=${r.tag} 가 그대로라 본섭 캐시에 옛 파일이 남음`);
  }
}

// 4) 프런트 비밀키
const secretRes = [
  [/AKIA[0-9A-Z]{16}/, 'AWS 액세스 키'],
  [/(?:live|test)_sk_[A-Za-z0-9]{10,}/, 'Toss 시크릿 키'],
  [/\bsk-(?:proj-)?[A-Za-z0-9_-]{24,}/, 'OpenAI 키'],
  [/\btsk_[A-Za-z0-9_-]{20,}/, 'Tripo 키'],
  [/-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/, '개인 키'],
];
for (const f of [...jsFiles, ...htmlFiles, ...files.filter(p => isCode(p) && /\.json$/.test(p))]) {
  const src = read(f);
  for (const [re, label] of secretRes) if (re.test(src)) err('비밀키', f, `${label}로 보이는 문자열이 프런트 파일에 있음`);
}

// 5) 디버그 훅 (본섭 전 제거 대상, 경고만)
const hookRe = /\bwindow\.(__[A-Za-z0-9_]+)\s*=/g;
const hooks = new Map();
for (const f of jsFiles) for (const m of read(f).matchAll(hookRe)) { if (!hooks.has(m[1])) hooks.set(m[1], f); }
if (hooks.size) warn('디버그 훅', '-', `window.__ 로 시작하는 훅 ${hooks.size}개: ${[...hooks.keys()].slice(0, 20).join(', ')}${hooks.size > 20 ? ' …' : ''}`);

// 보고
const lines = [];
lines.push(`# 사이트 정적 검사`, '', `JS ${jsFiles.length}개 · HTML ${htmlFiles.length}개 · 참조 ${refs.length}개${baseRef ? ` · 기준 ${baseRef}` : ''}`, '');
lines.push(`## 오류 ${errors.length}건`);
for (const e of errors) lines.push(`- [${e.kind}] \`${e.file}\` ${e.msg}`);
lines.push('', `## 경고 ${warns.length}건`);
for (const w of warns) lines.push(`- [${w.kind}] ${w.file === '-' ? '' : '`' + w.file + '` '}${w.msg}`);
const md = lines.join('\n') + '\n';
mkdirSync(path.join(ROOT, 'ci-report'), { recursive: true });
writeFileSync(path.join(ROOT, 'ci-report', 'check-site.md'), md);
writeFileSync(path.join(ROOT, 'ci-report', 'check-site.json'), JSON.stringify({ errors, warns, js: jsFiles.length, html: htmlFiles.length, refs: refs.length }, null, 1));
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
console.log(md);
process.exit(errors.length ? 1 : 0);
