const $ = (s) => document.querySelector(s);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
const v = (id) => (document.getElementById(id) ? document.getElementById(id).value : '');

document.querySelectorAll('#tabs button').forEach((b) => b.addEventListener('click', () => {
  document.querySelectorAll('#tabs button').forEach((x) => x.classList.toggle('on', x === b));
  ['sarf', 'adad', 'verb', 'adj'].forEach((t) => { $('#panel-' + t).style.display = t === b.dataset.tab ? '' : 'none'; });
}));

async function loadStats() {
  try {
    const d = await (await fetch('/api/stats')).json();
    if (!d.ok) return;
    const box = $('#stats'); box.innerHTML = '';
    const a = el('div', 'stat'); a.innerHTML = `<b>${d.problems}</b><span>حساب محفوظ</span>`;
    const b = el('div', 'stat'); b.innerHTML = `<b>${d.views}</b><span>مشاهدة</span>`;
    box.appendChild(a); box.appendChild(b);
  } catch (e) {}
}

function render(d) {
  const out = $('#out'); out.innerHTML = '';
  const card = el('section', 'card');
  if (!d.ok) { card.appendChild(el('div', 'err', d.reason || 'مش قادر أحسب. راجع الأرقام.')); out.appendChild(card); return; }
  card.appendChild(el('div', 'law', d.law));
  card.appendChild(el('div', 'formula', d.formula));
  card.appendChild(el('div', 'answer', '\u2066' + d.answer.display + '\u2069'));
  const ol = el('ol', 'steps');
  (d.steps || []).forEach((s) => ol.appendChild(el('li', '', s)));
  card.appendChild(ol);
  if (d.extra && d.extra.length) {
    const chips = el('div', 'chips');
    d.extra.forEach((x) => { const c = el('span', 'chip'); c.innerHTML = `${x.k}: <b>${x.v}</b>`; chips.appendChild(c); });
    card.appendChild(chips);
  }
  const share = el('div', 'share');
  const input = el('input'); input.type = 'text'; input.readOnly = true; input.value = location.origin + d.url;
  const copy = el('button', 'ghost', 'انسخ اللينك'); copy.type = 'button';
  copy.onclick = async () => { try { await navigator.clipboard.writeText(input.value); copy.textContent = 'اتنسخ'; } catch (e) { input.select(); } };
  const open = el('a', 'ghost'); open.href = d.url; open.textContent = 'افتح صفحة الحساب';
  open.style.cssText = 'display:inline-flex;align-items:center;padding:11px 16px;border:1px solid var(--line);border-radius:11px;color:var(--text)';
  share.appendChild(input); share.appendChild(copy); share.appendChild(open);
  card.appendChild(share);
  if (d.saved === false) card.appendChild(el('div', 'err', 'اتحسب صح بس الحفظ فشل، واللينك مش هيفتح. جرّب تاني.'));
  out.appendChild(card);
  out.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function post(payload, btn) {
  btn.disabled = true; const old = btn.textContent; btn.textContent = 'بيحسب...';
  try {
    const r = await fetch('/api/solve', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    render(await r.json());
    loadStats();
  } catch (e) { render({ ok: false, reason: 'مش قادر أوصل للسيرفر. جرّب تاني.' }); }
  finally { btn.disabled = false; btn.textContent = old; }
}

$('#sa-go').addEventListener('click', () => post({
  topic: 'sarf',
  params: { word: v('sa-word'), root: v('sa-root') }
}, $('#sa-go')));

$('#ad-go').addEventListener('click', () => post({
  topic: 'adad',
  params: { n: v('ad-n'), gender: v('ad-gender'), mufrad: v('ad-m'), mothanna: v('ad-mt'), jam: v('ad-j') }
}, $('#ad-go')));

$('#vb-go').addEventListener('click', () => post({
  topic: 'verb',
  params: { mode: v('vb-tense'), base: v('vb-base'), subject: v('vb-subject') }
}, $('#vb-go')));

$('#aj-go').addEventListener('click', () => post({
  topic: 'adj',
  params: { mode: v('aj-mode'), word: v('aj-word') }
}, $('#aj-go')));

loadStats();
