// Lighthouse CI 결과(ci-report/lighthouse/manifest.json)를 표로 정리
// 사용: node tools/ci/lighthouse-summary.mjs  → ci-report/lighthouse.md (+ GitHub 요약)
import { readFile, writeFile, appendFile } from 'node:fs/promises';
const man = JSON.parse(await readFile('ci-report/lighthouse/manifest.json', 'utf8').catch(() => '[]'));
const pct = v => (v == null ? '-' : Math.round(v * 100));
const L = ['# 속도·품질 점수 (Lighthouse, 폰 기준)', '', 'CI는 그래픽카드가 없어 3D 화면 성능 점수는 실제보다 낮게 나와요. 같은 화면의 점수 변화(오르내림)를 보는 용도예요.', '',
  '| 화면 | 성능 | 접근성 | 권장사항 | 검색(SEO) |', '|---|---|---|---|---|'];
for (const r of man) {
  const s = r.summary || {};
  const name = new URL(r.url).pathname.replace('/theme2-gardens-v012/', '') || 'index.html';
  L.push(`| ${name} | ${pct(s.performance)} | ${pct(s.accessibility)} | ${pct(s['best-practices'])} | ${pct(s.seo)} |`);
}
if (!man.length) L.push('| (결과 없음) | - | - | - | - |');
const md = L.join('\n') + '\n';
await writeFile('ci-report/lighthouse.md', md);
await writeFile('ci-report/lighthouse.json', JSON.stringify(man.map(r => ({ url: r.url, summary: r.summary })), null, 1));
if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, md);
console.log(md);
