const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DEFAULT = { view: 'home', cur: 'T3', tgt: 'T6', mode: 'cur', level: 'reg', p: {}, apps: [], active: null, sec: 'personal' };

/* Every stored or imported value is checked here, so a bad backup file cannot break the app */
function clean(raw) {
  const s = { ...DEFAULT, p: {}, apps: [], d: cleanData(raw?.d) };
  s.seen = raw?.seen === true;
  if (!raw || typeof raw !== 'object') return s;
  const target = k => POS[k] && POS[k].line !== 'OLD';
  if (Object.keys(TITLES).includes(raw.view)) s.view = raw.view;
  if (POS[raw.cur]) s.cur = raw.cur;
  if (target(raw.tgt)) s.tgt = raw.tgt;
  if (raw.mode === 'tgt') s.mode = 'tgt';
  if (raw.level === 'shs') s.level = 'shs';
  if (raw.sec === 'done' || FORM.some(x => x.id === raw.sec)) s.sec = raw.sec;
  for (const k of ['edu', 'mgmt', 'yrs', 'sup', 'hrs', 'ish', 'let', 'vs', 'nq']) if (['string', 'number'].includes(typeof raw.p?.[k])) s.p[k] = String(raw.p[k]);
  s.p.neap = raw.p?.neap === true;
  const date = d => (/^\d{4}-\d{2}-\d{2}$/.test(d) ? d : '');
  for (const a of Array.isArray(raw.apps) ? raw.apps : []) {
    if (!a || !POS[a.cur] || !target(a.tgt)) continue;
    const n = { id: s.apps.length + 1, cur: a.cur, tgt: a.tgt, deadline: date(a.deadline), notes: String(a.notes ?? ''), docs: {}, steps: {} };
    DOCS.forEach(d => { if (['doing', 'done'].includes(a.docs?.[d.id])) n.docs[d.id] = a.docs[d.id]; });
    STEPS.forEach(t => { const v = a.steps?.[t.id]; if (v) n.steps[t.id] = { done: !!v.done, date: date(v.date) }; });
    if (a.id === raw.active) s.active = n.id;
    s.apps.push(n);
  }
  if (!s.active && s.apps[0]) s.active = s.apps[0].id;
  return s;
}
let S;
try { S = clean(JSON.parse(localStorage.getItem(storeKey()))); } catch { S = clean(null); }
function save() { try { localStorage.setItem(storeKey(), JSON.stringify(S)); queueSync(); } catch { toast('This browser cannot save your data. Download a backup.'); } }
let toastT;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2800); }

function download(blob, name) { const u = URL.createObjectURL(blob), l = Object.assign(document.createElement('a'), { href: u, download: name }); document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
const importBtn = () => '<label class="btn ghost" tabindex="0" role="button" id="importLbl">Restore backup<input type="file" id="importFile" accept=".json,application/json" hidden></label>';
const MAKES = { loi: 'letter', pds: 'pds', wes: 'wes', c2: 'c2' };

const ICON = {
  yes: '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M5 16l7 7L25 8"/></svg>',
  cond: '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M15 6v11M15 23.5v.1"/></svg>',
  no: '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M8 8l14 14M22 8L8 22"/></svg>'
};
const MARK = { yes: 'Can apply', cond: 'Conditional', no: '' };
const fileUrl = f => 'files/' + encodeURIComponent(f);
const fileLabel = f => /BLANK/.test(f) ? 'Get the blank PDS' : /SAMPLE/.test(f) ? 'See the sample' : /EDITABLE|TEMPLATE|Work-Exp/.test(f) ? 'Get the template' : /C-2.*OFFICIAL/.test(f) ? 'Original PDF' : /^RF/.test(f) ? 'Open the form' : 'Open the file';
const docsFor = (tgt, cur) => DOCS.filter(d => (d.who === 'both' || d.who === POS[tgt].line) && !(d.id === 'cor' && POS[cur].line === 'SA'));
const docFiles = (d, tgt) => d.form ? [formFor(tgt)] : d.f || [];

/* ---------- Check ---------- */
function drawLadder() {
  const a = POS[S.cur].sg, b = POS[S.tgt].sg, lo = Math.min(a, b), hi = Math.max(a, b);
  const bySG = (line, sg) => Object.keys(POS).find(k => POS[k].line === line && POS[k].sg === sg);
  const cell = k => {
    if (!k) return '<span></span>';
    const r = checkMove(S.cur, k).s, cur = k === S.cur, tgt = k === S.tgt;
    const tag = cur ? 'You' : tgt ? 'Target' : MARK[r];
    return `<button class="pos s-${r}${cur ? ' is-cur' : ''}${tgt && !cur ? ' is-tgt' : ''}" data-pos="${k}" aria-label="${POS[k].n}, SG ${POS[k].sg}. ${cur ? 'Current' : tgt ? 'Target' : MARK[r] || 'Not yet'}"><span>${POS[k].n}</span><i>${tag}</i></button>`;
  };
  let h = '';
  for (let sg = 22; sg >= 11; sg--) h += `<div class="rung${sg >= lo && sg <= hi ? ' route' : ''}">${cell(bySG('CT', sg))}<div class="sg">${sg}</div>${cell(bySG('SA', sg))}</div>`;
  const old = Object.keys(POS).filter(k => POS[k].line === 'OLD');
  h += `<div class="aside"><label>Head Teacher or Assistant Principal?
    <select id="oldPos"><option value="">Choose your position</option>${old.map(k => `<option value="${k}"${k === S.cur ? ' selected' : ''}>${POS[k].n}</option>`).join('')}</select></label></div>`;
  $('#ladder').innerHTML = h;
  $('#mCur').textContent = POS[S.cur].n; $('#mTgt').textContent = POS[S.tgt].n;
  $$('[data-mode]').forEach(x => x.setAttribute('aria-pressed', x.dataset.mode === S.mode));
}

function drawResult() {
  const m = checkMove(S.cur, S.tgt), qs = checkQS(S.tgt, S.p, S.cur);
  const gaps = qs.filter(q => q.ok === false), blank = qs.filter(q => q.ok === null);
  let title, extra = '';
  if (m.s === 'no') {
    title = S.cur === S.tgt ? 'Choose another target' : 'Not eligible yet';
    const path = S.cur !== S.tgt && POS[S.tgt].sg > POS[S.cur].sg ? findPath(S.cur, S.tgt) : null;
    if (path && path.length > 2) extra = `<div><h3>Your path to ${POS[S.tgt].n}</h3><div class="path">${path.map((k, i) => (i ? '<span>then</span>' : '') + (i ? `<button data-goto="${k}">${POS[k].n}</button>` : `<b>${POS[k].n}</b>`)).join('')}</div></div>`;
  } else {
    title = m.s === 'cond' ? 'Possible, with conditions' : 'You can apply';
    if (gaps.length) { extra = `<div><h3>What you still lack</h3><ul class="plain" style="margin-top:8px">${gaps.map(g => `<li><b>${g.k}:</b> ${esc(g.gap)}</li>`).join('')}</ul></div>`; if (m.s === 'yes') title = 'The move is allowed, but you lack some QS'; }
    else if (blank.length) extra = `<p>You still have to meet the quality standards. <a href="#details">Take the self-check</a> to see if anything is missing.</p>`;
    else extra = '<p><b>You meet the minimum quality standards.</b> The PPST or PPSSH requirements and your documents come next.</p>';
  }
  const cls = m.s === 'yes' && gaps.length ? 'cond' : m.s;
  $('#result').innerHTML = `<div class="verdict ${cls}" role="status"><p class="route-line">${POS[S.cur].n} (SG ${POS[S.cur].sg}) to ${POS[S.tgt].n} (SG ${POS[S.tgt].sg})</p><h2>${ICON[cls]}<span>${title}</span></h2></div>
  <div class="body"><ul class="plain">${m.why.map(w => `<li>${esc(w)}</li>`).join('')}</ul>${extra}
  ${m.s === 'no' ? '' : '<div class="row"><button class="btn" data-act="start">Start application</button><a class="btn ghost" href="#prep">See what to prepare</a></div>'}</div>`;
}

function qsText(t) {
  const q = QS[t], shs = S.level === 'shs' && POS[t].line === 'CT';
  const edu = q.edu === 'prin' ? EDU.prin(q.mgmt) : shs ? (q.edu === 'mast' ? EDU.shsMast : EDU.shsBach(q.shs)) : EDU[q.edu];
  const plural = n => `${n} year${n === 1 ? '' : 's'}`;
  let exp = q.yrs ? `${plural(q.yrs)} ${shs && t[0] === 'T' || shs && t === 'M1' ? 'of teaching or industry work in the relevant strand/subject' : 'of teaching'}` : 'None required';
  if (q.sup) exp += t[0] === 'M' ? ` and ${plural(q.sup)} of instructional supervision and technical assistance to teachers`
    : t === 'P1' ? ' and 1 year in any of learning area coordination, subject area supervision, school management and operations, or instructional supervision'
    : ` and ${plural(q.sup)} of school management and operations`;
  let trn = q.hrs ? `${q.hrs} hours in ${q.focus}${q.is ? `, and ${q.is} hours in Instructional Supervision` : ''}, within the last 5 years` : 'None required';
  const neap = q.neap ? `Or completion of the NEAP program for Career Stage ${q.neap}.` : '';
  const elig = t[0] === 'P' ? 'RA 1080, as amended (Teacher)' : shs ? 'RA 1080, as amended (Teacher-Secondary) for permanent appointment' : 'RA 1080, as amended. Elementary: Teacher-Elementary or Secondary. Secondary: Teacher-Secondary.';
  return { Education: [edu], Experience: [exp], Training: [trn, neap], Eligibility: [elig] };
}
const opt = (v, cur, t) => `<option value="${v}"${v === (cur || '') ? ' selected' : ''}>${t}</option>`;
const yn = k => `<select data-p="${k}">${opt('', S.p[k], 'Choose')}${opt('y', S.p[k], 'Yes')}${opt('n', S.p[k], 'No')}</select>`;
const num = k => `<input type="number" min="0" step="any" inputmode="decimal" data-p="${k}" value="${esc(S.p[k])}">`;

function qsList() {
  const t = S.tgt, txt = qsText(t), res = checkQS(t, S.p, S.cur);
  txt.Performance = ['Very Satisfactory or higher for the last full year in your current position'];
  if (res.some(r => r.k === 'School head assessment')) txt['School head assessment'] = ["Passed the NQESH, Principal's Test, or equivalent"];
  return res.map(r => `<div><dt>${r.k}</dt><dd>${txt[r.k].filter(Boolean).map(x => `<p>${esc(x)}</p>`).join('')}${r.ok === false ? `<p class="gap">${esc(r.gap)}</p>` : ''}</dd><span class="tag ${r.ok === true ? 'ok' : r.ok === false ? 'bad' : ''}">${r.ok === true ? 'Met' : r.ok === false ? 'Not met' : 'No answer yet'}</span></div>`).join('');
}

function drawDetails() {
  const t = S.tgt, b = POS[t], a = POS[S.cur], q = QS[t], sa = b.line === 'SA', crossing = a.line === 'CT' && b.line === 'CT' && b.stage > a.stage;
  const nonTeacher = b.line === 'CT' && a.line !== 'CT';
  let perf;
  if (sa) perf = `<ul class="plain"><li>Very Satisfactory or higher in the OPCRF or IPCRF of the last rating period</li>${a.line === 'SA' ? '<li>No need to retake the school head assessment</li>' : "<li>Passed the NQESH, Principal's Test, or equivalent</li>"}</ul>`;
  else if (nonTeacher) perf = `<ul class="plain"><li>Very Satisfactory or higher in the ${t === 'T2' ? 'last rating period' : 'last 3 rating periods, one full year each'}</li><li>Classroom observation using the COT-RSP, and a portfolio for the NCOI</li></ul>`;
  else if (!PERF[t]) perf = '<p>Teacher I is an entry position, so it does not go through reclassification.</p>';
  else {
    const entry = ENTRY[b.stage];
    perf = `<ul class="plain">${PERF[t].map(x => `<li>${x}</li>`).join('')}</ul>`;
    if (crossing) perf += `<p class="note">You are moving up a career stage, so you need three IPCRFs to cover all 37 indicators.${entry !== t ? ` You must also meet the requirement for ${POS[entry].n}: ${PERF[entry].join('; ')}.` : ''}</p>`;
    else perf += '<p class="note">You can use one to three IPCRFs, as long as the count is complete.</p>';
    perf += '<p class="note">Short on some ratings? Until February 24, 2028, you may still be considered if you are only one level below the requirement and your overall IPCRF is Very Satisfactory. Up to 3 indicators go in the commitment form (DO 034, Section 28).</p>';
  }
  $('#details').innerHTML = `
  <section class="block" id="qs"><header><div><h2>Quality standards for ${b.n}</h2><p>The minimum you need before evaluation. Take the self-check to see if anything is missing.</p></div>
    ${sa ? '' : `<div class="seg" role="group" aria-label="Level"><button data-level="reg" aria-pressed="${S.level === 'reg'}">Elementary and JHS</button><button data-level="shs" aria-pressed="${S.level === 'shs'}">Senior High</button></div>`}</header>
    <div class="sheet qs"><div><dl id="qsList">${qsList()}</dl></div>
    <div><h3>Self-check</h3><div class="fields">
      <label>Highest education completed<select data-p="edu">${opt('', S.p.edu, 'Choose')}${opt('bach', S.p.edu, "Bachelor's that meets the QS")}${opt('mastEd', S.p.edu, "Master's in Education, EdM, or EdL")}${opt('mastSub', S.p.edu, "Master's in another relevant field")}</select></label>
      ${sa ? `<label id="mgmtField">Units in Management${num('mgmt')}</label>` : ''}
      <div class="two"><label>Years of teaching${num('yrs')}</label>${q.sup ? `<label>Years of ${sa ? 'school management' : 'instructional supervision'}${num('sup')}</label>` : ''}</div>
      <div class="two"><label>Training hours, last 5 years${num('hrs')}</label>${q.is ? `<label>Hours in Instructional Supervision${num('ish')}</label>` : ''}</div>
      ${q.neap ? `<label class="check"><input type="checkbox" data-p="neap"${S.p.neap ? ' checked' : ''}>I completed the NEAP program for this stage</label>` : ''}
      <label>Do you have a valid teacher license (RA 1080)?${yn('let')}</label>
      <label>Very Satisfactory or higher in the last full year?${yn('vs')}</label>
      ${sa && a.line !== 'SA' ? `<label>Passed the NQESH or Principal's Test?${yn('nq')}</label>` : ''}
    </div></div></div>
    ${S.level === 'shs' && !sa ? '<div class="callout"><b>The SHS standards shown are for the Academic track and core subjects.</b> Arts and Design, Sports, and TVL have different Education requirements. See DO 019, s. 2025.</div>' : ''}
  </section>
  <section class="block"><div class="perf">
    <div class="sheet"><h3>${sa ? 'Performance and assessment' : 'PPST performance requirement'}</h3>${perf}</div>
    <div class="sheet"><h3>How you are scored</h3><dl class="pts">${POINTS[b.line].map(([n, v]) => `<div><dt>${n}</dt><span class="bar" aria-hidden="true"><i style="width:${v / 30 * 100}%"></i></span><dd>${v}</dd></div>`).join('')}</dl><p class="note">${sa ? 'School Principal has no cut-off score.' : 'You need at least 50 points.'} Education, Training, and Experience earn points only above the minimum.</p></div>
  </div></section>
  <section class="block" id="prep"><header><div><h2>What to prepare</h2><p>Complete these before the SDO deadline. Applicants with missing mandatory documents are left out of the official pool.</p></div></header>
    <div class="sheet">${docList(t, S.cur)}</div></section>`;
  syncMgmt();
}
function syncMgmt() { const f = $('#mgmtField'); if (f) f.hidden = S.p.edu !== 'mastSub'; }

function docList(tgt, cur, app) {
  return `<ul class="docs">${docsFor(tgt, cur).map(d => {
    const v = app?.docs[d.id] || '', note = d.opt ? ' <span class="tag">If applicable</span>' : d.extra ? ' <span class="tag">Asked by the HRMPSB</span>' : '';
    const links = docFiles(d, tgt).map(f => `<a href="${fileUrl(f)}" ${f.endsWith('.pdf') ? 'target="_blank" rel="noopener"' : 'download'}>${fileLabel(f)}</a>`).join('');
    return `<li><div><h3>${d.t}${note}</h3><p>${d.how}</p>${links ? `<div class="links">${MAKES[d.id] ? `<button class="linkbtn" data-make="${MAKES[d.id]}">Generate from my data</button>` : ''}${links}</div>` : ''}</div>${app ? `<select data-doc="${d.id}" class="${v}" aria-label="Status of ${d.t}">${opt('', v, 'Not yet')}${opt('doing', v, 'In progress')}${opt('done', v, 'Ready')}</select>` : ''}</li>`;
  }).join('')}</ul>`;
}
function drawCheck() { drawLadder(); drawResult(); drawDetails(); }

/* ---------- Applications ---------- */
const activeApp = () => S.apps.find(a => a.id === S.active);
function progress(a) { const d = docsFor(a.tgt, a.cur).filter(x => !x.opt); return { n: d.filter(x => a.docs[x.id] === 'done').length, of: d.length }; }
function nextStep(a) { return STEPS.find(s => !a.steps[s.id]?.done); }
function daysLeft(d) { if (!d) return null; const [y, m, x] = d.split('-').map(Number), n = new Date(); return Math.round((Date.UTC(y, m - 1, x) - Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5); }
function statusHTML(a) {
  const p = progress(a), nx = nextStep(a), d = daysLeft(a.deadline), sent = a.steps.submit?.done;
  const dl = sent ? 'Submitted' : d === null ? 'No date yet' : d < 0 ? `${-d} day${d === -1 ? '' : 's'} overdue` : d === 0 ? 'Due today' : `${d} day${d === 1 ? '' : 's'} left`;
  return `<div><small>${POS[a.cur].n} to</small><h2>${POS[a.tgt].n}</h2><p>${nx ? `Next: ${nx.t}` : 'The whole process is complete'}</p></div>
  <div><small>Documents ready</small><strong>${p.n} of ${p.of}</strong><div class="bar"><i style="width:${p.n / p.of * 100}%"></i></div></div>
  <div><small>Submission deadline</small><strong>${dl}</strong></div>`;
}
function drawApps() {
  const el = $('#v-apps'), a = activeApp();
  const tools = `<div class="row"><button class="btn ghost" data-act="export">Download backup</button>${importBtn()}</div>`;
  if (!a) {
    el.innerHTML = `<div class="intro"><h1>My applications</h1></div><div class="empty"><h2>You have no applications yet</h2><p>Choose a target position first. Then track your documents, deadline, and every step up to appointment here.</p><button class="btn" data-view="check">Choose a target position</button></div><div style="margin-top:24px">${tools}</div>`;
  } else {
    el.innerHTML = `<div class="intro"><h1>My applications</h1></div>
    ${S.apps.length > 1 ? `<div class="tabs" role="group" aria-label="Choose an application">${S.apps.map(x => { const p = progress(x); return `<button data-app="${x.id}" aria-pressed="${x.id === a.id}"><b>${POS[x.tgt].n}</b><small>${p.n} of ${p.of} documents</small></button>`; }).join('')}</div>` : ''}
    <div class="status" id="status">${statusHTML(a)}</div>
    <div class="work"><div><h2>Documents</h2><div class="sheet">${docList(a.tgt, a.cur, a)}</div></div>
    <div><h2>Application progress</h2><div class="sheet"><ol class="steps">${STEPS.map(s => { const v = a.steps[s.id] || {}; return `<li class="${v.done ? 'done' : ''}"><input type="checkbox" id="st-${s.id}" data-step="${s.id}"${v.done ? ' checked' : ''}><label for="st-${s.id}">${s.t}</label><p>${s.d}</p><input type="date" data-stepdate="${s.id}" value="${v.date || ''}" aria-label="Date: ${s.t}"></li>`; }).join('')}</ol></div>
    <div class="sheet pad fields" style="margin-top:24px"><label>SDO deadline<input type="date" id="deadline" value="${a.deadline}"></label><label>Notes<textarea id="notes" placeholder="e.g. HRMO's name, missing signatures">${esc(a.notes)}</textarea></label></div></div></div>
    <div class="row" style="margin-top:32px"><button class="btn" data-act="print">Print status</button>${tools.replace(/^<div class="row">|<\/div>$/g, '')}<button class="btn danger" data-act="delete">Delete application</button></div>`;
  }
  drawCount();
}
function drawCount() { const c = $('#appCount'); c.textContent = S.apps.length; c.hidden = !S.apps.length; }

/* ---------- Files ---------- */
function drawFiles() {
  const fmt = [
    ['Font', 'Arial Narrow. Already set in the answer cells of the official Excel file, so leave it as is.'],
    ['Size and style', 'Bold, 8 to 10 points depending on the cell. For example: 8 in Work Experience, 9 in L&D, 10 in Personal Information.'],
    ['Paper', 'A4, portrait. Margins and scale are already set. Do not change the scaling when printing.'],
    ['How to fill it in', 'On a computer, using the Excel file from the CSC website.'],
    ['Dates', 'dd/mm/yyyy, for example 15/08/1990'],
    ['Names', 'Surname, first name, name extension if any, middle name. Use the maiden name for your mother.'],
    ['No answer', 'Write N/A. Do not leave it blank.'],
    ['Schools, positions, and offices', 'Full names. Do not abbreviate: Department of Education, not DepEd.'],
    ['Work experience', 'Start with your current job. Salary as in P36,125.00; salary grade and step as in 13-1.'],
    ['Training', 'Most recent first, with number of hours, type, and the full name of the sponsor.'],
    ['Photo', '4.5 cm x 3.5 cm, passport-size, unfiltered, taken within the last 6 months.'],
    ['Signature', 'E-signature or digital certificate and date at the bottom of every page. Page 4 is sworn.'],
    ['Not enough rows', 'In the same Excel file: C5 L&D, C6 work experience, C7 family, C8 education, C9 eligibility, C10 voluntary work, C11 other information. Print only the ones you used.']
  ];
  $('#v-files').innerHTML = `<div class="intro"><h1>Forms and files</h1><p>Download, edit in Excel or Word, then save to your own folder so the originals stay clean.</p></div>
  <div class="promo"><div><h2>No need to type everything again and again</h2><p>Enter your data once. The app fills in the PDS, Work Experience Sheet, letter of intent, and Annex C-2.</p></div><button class="btn" data-view="data">Enter my data</button></div>
  ${FILES.map((g, i) => `<section class="block"${i ? '' : ' style="margin-top:0"'}><header><h2>${g.g}</h2></header><div class="sheet"><ul class="files">${g.items.map(([f, t, d, k]) => `<li><span class="kind ${k}">${k}</span><div><h3>${t}</h3><p>${d}</p></div><a class="btn ghost" href="${fileUrl(f)}" ${k === 'PDF' ? 'target="_blank" rel="noopener"' : 'download'} aria-label="${k === 'PDF' ? 'Open' : 'Download'}: ${t}">${k === 'PDF' ? 'Open' : 'Download'}</a></li>`).join('')}</ul></div></section>`).join('')}
  <section class="block"><header><div><h2>Correct PDS format</h2><p>Based on the CSC guide (Revised 2026) and the settings of the official Excel file.</p></div></header>
  <div class="sheet tablewrap"><table><tbody>${fmt.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table></div>
  <div class="callout"><b>The CSC guide does not name a required font.</b> It asks you to use the official Excel file, and that is where Arial Narrow comes from.</div>
  <div class="callout"><b>Ask your HRMO which version they accept.</b> DO 024 says "Revised 2025", but the PDS on the CSC website is now "Revised 2026".</div></section>`;
}

/* ---------- Navigation and events ---------- */
function show(v) {
  if (v === 'users' && !isDev) v = 'home';
  if (v !== 'account' && v !== 'privacy') S.seen = true;
  S.view = v; save();
  document.body.classList.toggle('gated', v === 'account' && CLOUD && (!me || !!recovery));
  $$('.view').forEach(x => (x.hidden = x.id !== 'v-' + v));
  $$('#nav [data-view]').forEach(x => (x.dataset.view === v ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current')));
  $('#crumb').textContent = TITLES[v];
  ({ home: drawHome, users: drawUsers, account: drawAccount, privacy: drawPrivacy, check: drawCheck, data: drawData, apps: drawApps, files: drawFiles })[v]();
}
document.addEventListener('click', e => {
  const b = e.target.closest('button, a'); if (!b) return;
  const d = b.dataset;
  if (b.type === 'submit' && b.form) return;
  if (d.authMode) { authMode = d.authMode; authNote = null; drawAccount(); $('#v-account input')?.focus(); }
  else if (d.view) { show(d.view); scrollTo(0, 0); }
  else if (d.mode) { S.mode = d.mode; save(); drawLadder(); $(`[data-mode=${d.mode}]`).focus(); }
  else if (d.pos) {
    const picked = S.mode === 'tgt';
    if (picked) S.tgt = d.pos; else { S.cur = d.pos; S.mode = 'tgt'; }
    save(); drawCheck(); $(`[data-pos=${d.pos}]`).focus({ preventScroll: true });
    if (picked && matchMedia('(max-width: 1040px)').matches) $('#result').scrollIntoView();
  }
  else if (d.goto) { S.tgt = d.goto; S.mode = 'tgt'; save(); drawCheck(); $(`[data-pos=${d.goto}]`).focus({ preventScroll: true }); }
  else if (d.level) { S.level = d.level; save(); drawDetails(); $(`[data-level=${d.level}]`).focus({ preventScroll: true }); }
  else if (d.app) { S.active = Number(d.app); save(); drawApps(); $(`[data-app="${d.app}"]`).focus(); }
  else if (d.act) ACT[d.act]();
  else dataClick(d);
});
const ACT = {
  start() {
    const old = S.apps.find(a => a.cur === S.cur && a.tgt === S.tgt);
    if (old) { S.active = old.id; toast('Opened the application you already started'); }
    else { const id = Math.max(0, ...S.apps.map(a => a.id)) + 1; S.apps.push({ id, cur: S.cur, tgt: S.tgt, deadline: '', notes: '', docs: {}, steps: {} }); S.active = id; toast('Application started'); }
    show('apps'); scrollTo(0, 0);
  },
  print() { window.print(); },
  sync() { syncNow().then(ok => toast(ok ? 'Synced' : 'Not synced yet. Check your internet, then try again.')); },
  signout: signOut, delacct: deleteAccount,
  delete() {
    const a = activeApp();
    if (!confirm(`Delete the application for ${POS[a.tgt].n}? Its checklist, dates, and notes will be lost.`)) return;
    S.apps = S.apps.filter(x => x !== a); S.active = S.apps[0]?.id ?? null; save(); drawApps(); toast('Application deleted');
  },
  export() {
    download(new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' }), 'ecp-monitor-backup.json'); toast('Backup downloaded');
  },
  wipe() {
    if (!confirm('Delete all your answers in My data? You cannot get them back without a backup. Your applications and checklists will stay.')) return;
    S.d = cleanData(null); S.sec = 'personal'; save(); drawData(); scrollTo(0, 0); toast('Your data was deleted');
  }
};
function onEdit(e) {
  const t = e.target, d = t.dataset, a = activeApp();
  if (d.f || d.r) { if (e.type === 'input') dataEdit(t); return; }
  if (d.p) { S.p[d.p] = t.type === 'checkbox' ? t.checked : t.value; save(); $('#qsList').innerHTML = qsList(); syncMgmt(); drawResult(); }
  else if (t.id === 'notes') { a.notes = t.value; save(); }
  else if (t.id === 'deadline') { a.deadline = t.value; save(); $('#status').innerHTML = statusHTML(a); }
  else if (d.stepdate) { a.steps[d.stepdate] = { ...a.steps[d.stepdate], date: t.value }; save(); }
}
document.addEventListener('input', onEdit);
document.addEventListener('toggle', e => { const k = e.target.dataset?.entry; if (!k) return; const [g, i] = k.split(':'), x = S.d.r[g]?.[i]; if (x) openRows[e.target.open ? 'add' : 'delete'](x); }, true);
document.addEventListener('change', async e => {
  const t = e.target, d = t.dataset, a = activeApp();
  if (t.id === 'oldPos' && t.value) { S.cur = t.value; S.mode = 'tgt'; save(); drawCheck(); $('#oldPos').focus({ preventScroll: true }); }
  else if (t.id === 'secSel') goSec(t.value);
  else if (t.id === 'genFor') { genPair = t.value; redrawKeep('genFor'); }
  else if (d.doc) { a.docs[d.doc] = t.value; t.className = t.value; save(); $('#status').innerHTML = statusHTML(a); }
  else if (d.step) { a.steps[d.step] = { ...a.steps[d.step], done: t.checked }; t.closest('li').classList.toggle('done', t.checked); save(); $('#status').innerHTML = statusHTML(a); }
  else if (t.id === 'importFile' && t.files[0]) {
    try {
      const raw = JSON.parse(await t.files[0].text());
      if (!Array.isArray(raw?.apps)) throw 0;
      if ((S.apps.length || hasData(S.d)) && !confirm('The backup will replace everything saved now. Continue?')) { t.value = ''; return; }
      const v = S.view; S = clean(raw); show(v); toast('Backup restored');
    } catch { toast('This is not an ECP Monitor backup. Choose ecp-monitor-backup.json.'); t.value = ''; }
  }
});
document.addEventListener('keydown', e => { if (e.target.id === 'importLbl' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); $('#importFile').click(); } });
drawNav();
drawCount();
if (location.hash === '#privacy') S.view = 'privacy';
show(CLOUD && !me && !S.seen && S.view === 'home' ? 'account' : S.view);
startCloud();
