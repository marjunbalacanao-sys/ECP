/* Sidebar and the Overview screen */
const svg = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const SVG = {
  home: svg('<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>'),
  users: svg('<circle cx="9" cy="8" r="3.500"/><path d="M2.500 19.500a6.500 6.500 0 0 1 13 0M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500a6.500 6.500 0 0 1 3.500 5"/>'),
  check: svg('<path d="M4 20h5v-5h5v-5h6V5"/>'),
  data: svg('<path d="M5 20l1-4L16.5 5.500a1.800 1.800 0 0 1 2.600 2.600L9 18.500z"/>'),
  apps: svg('<path d="M8 5h12M8 12h12M8 19h12M4 5h.01M4 12h.01M4 19h.01"/>'),
  files: svg('<path d="M4 6a1 1 0 0 1 1-1h4l2 2h8a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/>'),
  user: svg('<circle cx="12" cy="8" r="4"/><path d="M4.500 20a7.500 7.500 0 0 1 15 0"/>')
};
const NAV = [['Plan', [['home', 'Overview'], ['check', 'Check']]], ['Apply', [['data', 'My data'], ['apps', 'Applications'], ['files', 'Files']]]];
const TITLES = { ...Object.fromEntries(NAV.flatMap(g => g[1])), users: 'Users', account: 'Account', privacy: 'Privacy notice' };

function drawMenu() {
  $('#nav').innerHTML = [...NAV, ...(isDev ? [['Developer', [['users', 'Users']]]] : [])].map(([g, l]) => `<div class="navgroup"><p class="lbl">${g}</p>${l.map(([v, t]) => `<button data-view="${v}" title="${t}">${SVG[v]}<span>${t}</span>${v === 'apps' ? '<b id="appCount" class="count" hidden></b>' : ''}</button>`).join('')}</div>`).join('');
  $(`#nav [data-view="${S.view}"]`)?.setAttribute('aria-current', 'page'); drawCount();
}
function drawNav() {
  drawMenu();
  $('#footData').innerHTML = CLOUD ? 'Your PDS answers stay in this browser. <button class="linkbtn" data-view="privacy">Privacy notice</button>' : 'Your data is saved only in this browser.';
  let folded = false; try { folded = localStorage.getItem('ecp-fold') === '1'; } catch { }
  setFold(folded);
  $('#fold').addEventListener('click', () => { const f = !document.body.classList.contains('folded'); setFold(f); try { localStorage.setItem('ecp-fold', f ? '1' : '0'); } catch { } });
}
function setFold(f) { document.body.classList.toggle('folded', f); const b = $('#fold'); b.setAttribute('aria-expanded', !f); b.setAttribute('aria-label', f ? 'Expand menu' : 'Collapse menu'); }

/* One column per salary grade on the target's career line, so the climb is visible at a glance */
function stairs(cur, tgt) {
  const line = POS[tgt].line, at = sg => Object.keys(POS).find(k => POS[k].line === line && POS[k].sg === sg);
  let h = '';
  for (let sg = 11; sg <= 22; sg++) {
    const k = at(sg), isCur = sg === POS[cur].sg, isTgt = sg === POS[tgt].sg, can = k && !isCur && checkMove(cur, k).s !== 'no';
    h += `<div class="st${isCur ? ' cur' : isTgt ? ' tgt' : can ? ' can' : ''}" style="--h:${10 + (sg - 11) * 5.8}%;--i:${sg - 11}"><span>${isCur ? 'You' : isTgt ? 'Target' : ''}</span><i></i><em>${sg}</em></div>`;
  }
  return `<div class="stairs" role="img" aria-label="${POS[cur].n} is SG ${POS[cur].sg}. ${POS[tgt].n} is SG ${POS[tgt].sg}.">${h}</div>`;
}

function nextUp(a) {
  if (!a) return [['check', 'Choose your current and target positions'], ['check', 'Take the self-check against the quality standards'], ['data', 'Enter your data once for all forms'], ['apps', 'Start an application to track your documents']];
  const docs = docsFor(a.tgt, a.cur).filter(d => !d.opt && a.docs[d.id] !== 'done');
  if (!a.steps.submit?.done && docs.length) return docs.slice(0, 5).map(d => ['apps', d.t, a.docs[d.id] === 'doing' ? 'In progress' : 'Not yet']);
  return STEPS.filter(s => !a.steps[s.id]?.done).slice(0, 5).map(s => ['apps', s.t]);
}

function drawHome() {
  const a = activeApp(), cur = a?.cur || S.cur, tgt = a?.tgt || S.tgt, m = checkMove(cur, tgt), hr = new Date().getHours();
  const name = (S.d.f.first || '').trim().split(/\s+/)[0], missing = reviewNow(cur).missing;
  const open = new Set(missing.map(x => x.sec)), ready = FORM.filter(s => !open.has(s.id)).length;
  const req = docsFor(tgt, cur).filter(d => !d.opt).length, p = a ? progress(a) : { n: 0, of: req }, d = a && daysLeft(a.deadline), sent = a?.steps.submit?.done;
  const steps = a ? STEPS.filter(s => a.steps[s.id]?.done).length : 0, nx = a && nextStep(a);
  const due = sent ? 'Submitted' : d == null ? 'Not set' : d < 0 ? 'Overdue' : d === 0 ? 'Today' : `${d} day${d === 1 ? '' : 's'}`;
  const bar = (n, of) => `<div class="bar"><i style="width:${of ? n / of * 100 : 0}%"></i></div>`;
  const label = { yes: 'You can apply', cond: 'Possible, with conditions', no: 'Not eligible yet' }[m.s];
  const next = nextUp(a);
  $('#v-home').innerHTML = `<div class="intro"><h1>Good ${hr < 12 ? 'morning' : hr < 18 ? 'afternoon' : 'evening'}${name ? ', ' + esc(name) : ''}</h1>
    <p>${a ? (nx ? `Next for ${POS[tgt].n}: ${nx.t}` : `Your application for ${POS[tgt].n} is complete.`) : 'See how far you can move up, then get your papers ready.'}</p></div>
  <div class="homegrid"><section class="hero"><div class="hero-top"><div><p>${a ? 'Your application' : 'Your selected move'}</p><h2>${POS[cur].n} to ${POS[tgt].n}</h2></div><span class="tag ${{ yes: 'ok', cond: 'mid', no: 'bad' }[m.s]}">${label}</span></div>
    ${stairs(cur, tgt)}<p class="axis">Salary grade</p>
    <div class="row">${a ? '<button class="btn" data-view="apps">Open application</button><button class="btn ghost" data-view="check">Check another position</button>' : '<button class="btn" data-view="check">Choose positions</button>'}</div></section>
  <section class="sheet nextup"><h2>${a ? (sent ? 'Steps ahead' : p.n < p.of ? 'Documents to finish' : 'Steps ahead') : 'Start here'}</h2>${next.length ? `<ol>${next.map(([v, t, s]) => `<li><button data-view="${v}"><span>${t}</span>${s ? `<small>${s}</small>` : ''}</button></li>`).join('')}</ol>` : '<p class="none">Nothing left to do. Congratulations.</p>'}</section></div>
  <div class="tiles">
    <button class="tile t1" data-view="apps"><small>Documents ready</small><strong>${p.n} of ${p.of}</strong>${bar(p.n, p.of)}</button>
    <button class="tile t2" data-view="data"><small>Data sections complete</small><strong>${ready} of ${FORM.length}</strong>${bar(ready, FORM.length)}</button>
    <button class="tile t3" data-view="apps"><small>Submission deadline</small><strong>${due}</strong><span>${a?.deadline ? new Date(a.deadline + 'T00:00').toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' }) : a ? 'Add the SDO deadline' : 'Start an application first'}</span></button>
    <button class="tile t4" data-view="apps"><small>Steps finished</small><strong>${steps} of ${STEPS.length}</strong>${bar(steps, STEPS.length)}</button>
  </div>`;
}
