/* The My data screen: answered once, used by every form */
const ROWS = FORM.filter(s => s.r).map(s => s.r);
const START = { educ: ['0', '1', '3'].map(level => ({ level })), elig: [{}], work: [{ now: true, wes: true, gov: 'y' }] };
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
function cleanData(raw) {
  const d = { f: {}, r: {} };
  const take = (src, out, [k, , o = {}]) => {
    const v = src?.[k];
    if (o.t === 'check') { if (v === true) out[k] = true; return; }
    if (!['string', 'number'].includes(typeof v)) return;
    const s = String(v); if (o.t === 'date' && !DATE_RE.test(s)) return;
    if (Array.isArray(o.o) && !o.o.some(x => x[0] === s)) return;
    out[k] = s;
  };
  FORM.forEach(s => groupsOf(s).forEach(g => g.f.forEach(f => take(raw?.f, d.f, f))));
  ROWS.forEach(r => {
    d.r[r.k] = (Array.isArray(raw?.r?.[r.k]) ? raw.r[r.k] : START[r.k] || []).map(row => { const o = {}; r.f.forEach(f => take(row, o, f)); return o; });
  });
  return d;
}
const hasData = d => Object.values(d.f).some(v => v === true || String(v).trim()) || Object.values(d.r).flat().some(r => Object.entries(r).some(([k, v]) => !['level', 'now', 'wes', 'gov'].includes(k) && v));
const isoToday = () => { const n = new Date(); return [n.getFullYear(), n.getMonth() + 1, n.getDate()].map(x => String(x).padStart(2, '0')).join('-'); };

let genPair = null;
const openRows = new WeakSet();
function pairs() {
  const a = activeApp(), l = [...(a ? [a] : []), ...S.apps, S].map(x => x.cur + '>' + x.tgt);
  return [...new Set(l)];
}
const pairNow = () => (pairs().includes(genPair) ? genPair : pairs()[0]).split('>');
/* Which answers each form needs */
const NEEDS = {
  pds: m => m.sec !== 'letter' && m.sec !== 'none' && !m.wes, wes: m => m.sec === 'work' || m.k === 'sur',
  letter: m => m.sec === 'letter' || ['sur', 'first', 'mobile', 'email'].includes(m.k), c2: m => ['sur', 'first', 'mobile', 'school', 'div', 'q40b', 'q40c'].includes(m.k)
};
const reviewNow = cur => review(S.d, POS[cur].line === 'SA');

function control([k, l, o = {}], src, id, attr) {
  const v = src[k] ?? '', a = `id="${id}" ${attr}${o.req ? ' aria-required="true"' : ''}`;
  if (o.t === 'check') return `<label class="check full"><input type="checkbox" ${a}${v ? ' checked' : ''}>${l}</label>`;
  const opts = o.o === 'countries' ? [[OTHER_COUNTRY, OTHER_COUNTRY], ...TPL.countries.map(c => [c[1], c[1]])] : o.o;
  const inp = opts ? `<select ${a}>${opt('', v, 'Choose')}${opts.map(([x, t]) => `<option value="${esc(x)}"${x === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`
    : o.t === 'area' ? `<textarea ${a}>${esc(v)}</textarea>`
      : `<input type="${o.t === 'date' ? 'date' : o.t === 'num' ? 'number' : 'text'}"${o.t === 'num' ? ' min="0" step="any" inputmode="decimal"' : ''}${o.t === 'date' ? ' max="2100-12-31"' : ''} autocomplete="off" ${a} value="${esc(v)}">`;
  return `<label class="${o.t === 'area' ? 'full' : ''}"><span>${l}${o.req ? ' <b class="req" aria-hidden="true">*</b>' : ''}${o.hint ? ` <small>${o.hint}</small>` : ''}</span>${inp}</label>`;
}
const rowName = (r, x, i) => esc(x[{ child: 'name', educ: 'school', elig: 'name', work: 'title', ld: 'title', vol: 'org' }[r.k]] || (r.k === 'educ' && x.level ? LEVELS[x.level] : `${r.one[0].toUpperCase()}${r.one.slice(1)} ${i + 1}`));

function sectionHTML(s) {
  const gs = groupsOf(s).filter(g => !g.show || g.show(S.d)).map(g => `<div class="fgroup">${g.h ? `<h3>${g.h}</h3>` : ''}<div class="grid2${g.wide ? ' wide' : ''}">${g.f.filter(f => !f[2]?.show || f[2].show(S.d)).map(f => control(f, S.d.f, 'f-' + f[0], `data-f="${f[0]}"`)).join('')}</div></div>`).join('');
  let rows = '';
  if (s.r) {
    const r = s.r, list = S.d.r[r.k];
    rows = `<div class="fgroup"><h3>${r.t}</h3>${list.length ? '' : `<p class="none">Nothing listed yet. ${r.need ? '' : 'If you have none, the form will show N/A.'}</p>`}
    ${list.map((x, i) => `<details class="entry" data-entry="${r.k}:${i}"${openRows.has(x) || list.length < 3 ? ' open' : ''}><summary><span>${rowName(r, x, i)}</span></summary>
      <div class="grid2">${r.f.filter(f => !f[2]?.show || f[2].show(x)).map(f => control(f, x, `r-${r.k}-${i}-${f[0]}`, `data-r="${r.k}" data-i="${i}" data-k="${f[0]}"`)).join('')}</div>
      <button class="btn danger" data-rowdel="${r.k}:${i}">Remove ${r.one}</button></details>`).join('')}
    <button class="btn ghost" data-rowadd="${r.k}">Add ${r.one}</button></div>`;
  }
  return s.id === 'other' ? rows + gs : gs + rows;
}

function navState() {
  const m = reviewNow(pairNow()[0]).missing, n = {};
  m.forEach(x => (n[x.sec] = (n[x.sec] || 0) + 1));
  return n;
}
function syncNav() {
  const n = navState();
  FORM.forEach(s => { const b = $(`[data-sec="${s.id}"] i`); if (b) { b.textContent = n[s.id] ? n[s.id] + ' missing' : 'Complete'; b.className = n[s.id] ? '' : 'ok'; } });
}

const FORMS = [['pds', 'Personal Data Sheet', 'Excel', 'Official CS Form 212, Revised 2026'], ['wes', 'Work Experience Sheet', 'Word', 'Attached to the PDS'], ['letter', 'Letter of intent', 'Word', 'Addressed to the SDS'], ['c2', 'Checklist and Omnibus Sworn Statement', 'Word', 'Annex C-2, with your details at the top']];
function finishHTML() {
  const [cur, tgt] = pairNow(), { missing, na, warn } = reviewNow(cur), all = pairs(), bySec = FORM.map(s => [s, missing.filter(m => m.sec === s.id)]).filter(x => x[1].length);
  const bad = checkMove(cur, tgt).s === 'no';
  return `<header class="sec-head"><h2>Download your forms</h2><p>You can download even if something is missing. In the PDS, missing answers stay blank so you can spot them.</p></header>
  <div class="fgroup"><label class="pairlbl">For this application<select id="genFor">${all.map(p => { const [a, b] = p.split('>'); return `<option value="${p}"${p === cur + '>' + tgt ? ' selected' : ''}>${POS[a].n} to ${POS[b].n}</option>`; }).join('')}</select></label>
  ${bad ? '<p class="gap">This move is not allowed yet under the ECP rules. See the Check tab first.</p>' : ''}</div>
  <ul class="files gen">${FORMS.map(([k, t, kind, d]) => { const n = missing.filter(NEEDS[k]).length; return `<li><span class="kind ${kind}">${kind}</span><div><h3>${t}</h3><p>${d}. ${n ? `<b class="need">${n} missing</b>` : '<b class="fine">Data complete</b>'}</p></div><button class="btn" data-make="${k}">Download</button></li>`; }).join('')}</ul>
  ${warn.map(w => `<div class="callout">${w}</div>`).join('')}
  ${bySec.length ? `<div class="fgroup"><h3>Still missing</h3><ul class="lack">${bySec.map(([s, l]) => `<li><button data-sec="${s.id}">${s.t}</button><span>${l.slice(0, 5).map(x => esc(x.t)).join('; ')}${l.length > 5 ? `; and ${l.length - 5} more` : ''}</span></li>`).join('')}</ul></div>` : ''}
  ${na.length ? `<details class="entry"><summary><span>${na.length} answers will show as N/A</span></summary><p class="nas">${na.map(esc).join('; ')}</p></details>` : ''}
  <div class="fgroup"><h3>What you still do yourself</h3><ul class="plain"><li>Read the whole form. You are the one swearing that it is true.</li><li>Sign and date every page of the PDS, including any continuation sheets you used.</li><li>Attach your photo and place your right thumbmark on page 4.</li><li>In Annex C-2, check the documents you submitted and have it sworn before an authorized officer.</li></ul></div>
  <div class="fgroup"><h3>Your data</h3><p class="none">Your answers are saved only in this browser. If other people use this computer, delete them when you are done. The backup file holds personal information, so keep it safe.</p>
  <div class="row"><button class="btn ghost" data-act="export">Download backup</button>${importBtn()}<button class="btn danger" data-act="wipe">Delete my data</button></div></div>`;
}

function drawData() {
  const i = FORM.findIndex(s => s.id === S.sec), s = FORM[i], end = i < 0;
  $('#v-data').innerHTML = `<div class="intro"><h1>Enter your data once</h1><p>The PDS, Work Experience Sheet, letter of intent, and Annex C-2 are filled in from here. Every answer saves automatically.</p></div>
  <div class="shell"><nav class="secs" aria-label="Form sections">${FORM.map(x => `<button data-sec="${x.id}"${x.id === S.sec ? ' aria-current="step"' : ''}><span>${x.t}</span><i></i></button>`).join('')}<button class="last" data-sec="done"${end ? ' aria-current="step"' : ''}><span>Download your forms</span></button></nav>
  <label class="secsel">Form section<select id="secSel">${FORM.map(x => `<option value="${x.id}"${x.id === S.sec ? ' selected' : ''}>${x.t}</option>`).join('')}<option value="done"${end ? ' selected' : ''}>Download your forms</option></select></label>
  <div class="sheet pane" id="pane">${end ? finishHTML() : `<header class="sec-head"><h2>${s.t}</h2><p>${s.d}</p>${s.id === 'other' ? '' : '<p class="star"><b class="req">*</b> required</p>'}</header>${sectionHTML(s)}
    <div class="row foot">${i ? `<button class="btn ghost" data-sec="${FORM[i - 1].id}">Back</button>` : ''}<button class="btn" data-sec="${FORM[i + 1]?.id || 'done'}">${FORM[i + 1] ? 'Next: ' + FORM[i + 1].t : 'Review and download'}</button></div>`}</div></div>`;
  syncNav();
}
function goSec(id) { S.sec = id; save(); drawData(); scrollTo(0, 0); const h = $('#pane h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); }
function redrawKeep(id) { drawData(); document.getElementById(id)?.focus({ preventScroll: true }); }

async function make(kind, cur, tgt) {
  if (!hasData(S.d)) { S.sec = 'personal'; show('data'); scrollTo(0, 0); toast('Enter your data first, then the app will generate the form'); return; }
  const [fn, name, ext] = MAKE[kind];
  try {
    const blob = await fn(S.d, TPL, { cur: POS[cur].n, curSG: POS[cur].sg, tgt: POS[tgt].n, tgtSG: POS[tgt].sg, sa: POS[cur].line === 'SA', today: isoToday() });
    const who = (S.d.f.sur || '').trim().replace(/[\\/:*?"<>|\s]+/g, '-');
    download(new Blob([blob], { type: MIME[ext] }), `${name}${who ? '-' + who : ''}.${ext}`);
    toast(`Downloaded: ${FORMS.find(f => f[0] === kind)[1]}`);
  } catch (e) {
    console.error(e);
    toast(/^Too many/.test(e.message) ? e.message : 'The form could not be generated. Update Chrome or Edge, then try again.');
  }
}
function dataClick(d) {
  if (d.sec) goSec(d.sec);
  else if (d.make) make(d.make, ...(S.view === 'data' ? pairNow() : S.view === 'apps' && activeApp() ? [activeApp().cur, activeApp().tgt] : S.view === 'files' ? pairNow() : [S.cur, S.tgt]));
  else if (d.rowadd) { const x = {}; openRows.add(x); S.d.r[d.rowadd].push(x); save(); const i = S.d.r[d.rowadd].length - 1; drawData(); const c = $(`[data-entry="${d.rowadd}:${i}"]`); c.querySelector('input,select').focus(); }
  else if (d.rowdel) {
    const [k, i] = d.rowdel.split(':'), x = S.d.r[k][i], r = ROWS.find(q => q.k === k);
    if (filled(x) && !confirm(`Remove "${rowName(r, x, +i).replace(/&[^;]+;/g, ' ')}"?`)) return;
    S.d.r[k].splice(i, 1); save(); drawData(); $(`[data-rowadd="${k}"]`).focus({ preventScroll: true });
  } else return false;
  return true;
}
function dataEdit(t) {
  const d = t.dataset, v = t.type === 'checkbox' ? t.checked : t.value;
  if (d.f) S.d.f[d.f] = v;
  else if (d.r) { const x = S.d.r[d.r][d.i]; x[d.k] = v; openRows.add(x); $('summary span', t.closest('details')).innerHTML = rowName(ROWS.find(q => q.k === d.r), x, +d.i); }
  else return false;
  save();
  if (t.type === 'checkbox' || t.tagName === 'SELECT') redrawKeep(t.id); else syncNav();
  return true;
}
