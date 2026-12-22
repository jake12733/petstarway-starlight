// 2026-12-22 해외 PG 심사: 브라우저가 그리는 '파일 선택 · 선택된 파일 없음' 글자는 사이트 언어를 따르지 않아(한국어 크롬이면 영어 화면에서도 한국어)
// 화면에 보이는 파일 칸만 사이트 언어로 된 버튼 + 파일 이름으로 바꿔 보여 줌. hidden·display:none 파일 칸(다른 버튼이 여는 것)은 그대로.
import { L } from './starlight-i18n.js?v=20261215bh1506';
const PICK = { en: 'Choose file', ja: 'ファイルを選択', 'zh-CN': '选择文件', 'zh-TW': '選擇檔案', es: 'Elegir archivo', fr: 'Choisir un fichier', de: 'Datei auswählen', vi: 'Chọn tệp' };
const NONE = { en: 'No file chosen', ja: '選択されていません', 'zh-CN': '未选择文件', 'zh-TW': '未選擇檔案', es: 'Ningún archivo seleccionado', fr: 'Aucun fichier choisi', de: 'Keine Datei ausgewählt', vi: 'Chưa chọn tệp' };
const picks = new Set();
function fileName(input) {
  const n = input.files?.length || 0;
  if (n > 1) return L(`파일 ${n}개`, { en: `${n} files`, ja: `${n} 件のファイル`, 'zh-CN': `${n} 个文件`, 'zh-TW': `${n} 個檔案`, es: `${n} archivos`, fr: `${n} fichiers`, de: `${n} Dateien`, vi: `${n} tệp` });
  return n ? input.files[0].name : L('선택된 파일 없음', NONE);
}
function paint(p) { p.btn.textContent = L('파일 선택', PICK); p.name.textContent = fileName(p.input); }
function wrap(input) {
  if (input.dataset.pswPick || input.hidden || getComputedStyle(input).display === 'none') return;
  input.dataset.pswPick = '1';
  const box = document.createElement('span'), btn = document.createElement('button'), name = document.createElement('span');
  box.className = 'psw-pick'; btn.type = 'button'; name.className = 'psw-pick-name';
  box.append(btn, name); input.after(box); input.classList.add('psw-pick-input');
  const p = { input, btn, name }; picks.add(p); paint(p);
  btn.addEventListener('click', (e) => { e.preventDefault(); input.click(); });
  input.addEventListener('change', () => paint(p));
  input.form?.addEventListener('reset', () => setTimeout(() => paint(p)));
}
function scan(root) { if (root.querySelectorAll) for (const i of root.querySelectorAll('input[type=file]')) wrap(i); }
const css = document.createElement('style');
css.textContent = '.psw-pick-input{position:absolute!important;width:1px!important;height:1px!important;opacity:0!important;overflow:hidden!important;clip-path:inset(50%)!important}.psw-pick{display:flex;align-items:center;gap:8px;margin-top:6px;font-size:14px;font-weight:400;min-width:0}.psw-pick>button{flex:none;font:inherit;padding:6px 12px;border:1px solid #b9b2cc;border-radius:8px;background:#fff;color:#2f2a44;cursor:pointer}.psw-pick-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#6b6680}';
document.head.append(css);
scan(document);
new MutationObserver((list) => { for (const m of list) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.matches?.('input[type=file]')) wrap(n); else scan(n); } }).observe(document.documentElement, { childList: true, subtree: true });
window.addEventListener('petstarway-lang-change', () => { for (const p of picks) paint(p); });