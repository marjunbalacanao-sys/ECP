/* Users screen for the developer. This file only decides what to show: the database refuses anyone not on its developer list. */
let isDev = false, usersQ = '', usersSkip = 0, usersT, usersRun = 0;
const PER = 50;
async function checkDev() {
  const id = me?.id; let ok = false;
  if (id) try { ok = await api('/rest/v1/rpc/is_developer', { method: 'POST', token: await token(), body: {} }) === true; } catch { return; }
  if ((me?.id) !== id || ok === isDev) return;
  isDev = ok; drawMenu();
}
const day = s => { const d = s ? new Date(s) : null; return d && !isNaN(d) ? d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' }) : ''; };

function drawUsers() {
  usersQ = ''; usersSkip = 0;
  $('#v-users').innerHTML = `<div class="intro"><h1>Users</h1><p>Everyone with an account on this site. Passwords cannot be viewed, and PDS answers never leave the teacher's device.</p></div>
  <div class="tiles three" id="userTiles"></div>
  <div class="userbar"><label class="field">Search by email<input id="userSearch" type="search" autocomplete="off" spellcheck="false"></label><button class="btn ghost" data-users="refresh">Refresh</button></div>
  <div id="userList" aria-live="polite"><p class="none">Loading accounts</p></div>`;
  loadUsers();
}
async function loadUsers() {
  const run = ++usersRun, box = $('#userList');
  if (!me) { box.innerHTML = '<p class="none">Sign in with the developer account to see this page.</p>'; return; }
  try {
    const r = await api('/rest/v1/rpc/developer_accounts', { method: 'POST', token: await token(), body: { search: usersQ.trim(), skip: usersSkip } });
    if (run !== usersRun || !$('#userList')) return;
    $('#userTiles').innerHTML = [['t2', 'Accounts', r.total], ['t4', 'Email confirmed', r.confirmed], ['t3', 'Signed in, last 7 days', r.active]].map(([c, t, n]) => `<div class="tile ${c}"><small>${t}</small><strong>${Number(n)}</strong></div>`).join('');
    const end = usersSkip + r.rows.length;
    box.innerHTML = r.rows.length ? `<div class="sheet tablewrap"><table class="users"><thead><tr><th scope="col">Email</th><th scope="col">Created</th><th scope="col">Last sign-in</th><th scope="col">Applications</th></tr></thead><tbody>${r.rows.map(u => `<tr><td data-l="Email"><b>${esc(u.email)}</b>${u.confirmed ? '' : ' <span class="tag mid">Not confirmed</span>'}</td><td data-l="Created">${day(u.created_at)}</td><td data-l="Last sign-in">${day(u.last_sign_in_at) || 'Never'}</td><td data-l="Applications">${u.moves.filter(m => POS[m[0]] && POS[m[1]]).map(m => `<p>${POS[m[0]].n} to ${POS[m[1]].n}</p>`).join('') || 'None yet'}</td></tr>`).join('')}</tbody></table></div>
      <div class="userbar foot2"><p class="none">Showing ${usersSkip + 1} to ${end} of ${Number(r.found)}</p>${usersSkip ? '<button class="btn ghost" data-users="prev">Previous</button>' : ''}${end < r.found ? '<button class="btn ghost" data-users="next">Next</button>' : ''}</div>`
      : `<div class="empty"><h2>No accounts found</h2><p>${usersQ ? 'Check the spelling or clear the search.' : 'Accounts will appear here once people sign up.'}</p></div>`;
  } catch (e) {
    if (run !== usersRun || !$('#userList')) return;
    const no = e.status === 403; if (no) $('#userTiles').innerHTML = '';
    box.innerHTML = `<div class="empty"><h2>${no ? 'Page not available' : 'Accounts could not be loaded'}</h2><p>${no ? 'Go back to Overview to continue.' : esc(e.message)}</p>${no ? '<button class="btn" data-view="home">Go to Overview</button>' : '<button class="btn" data-users="refresh">Try again</button>'}</div>`;
  }
}
document.addEventListener('click', e => {
  const k = e.target.closest('[data-users]')?.dataset.users; if (!k) return;
  if (k === 'next') usersSkip += PER; else if (k === 'prev') usersSkip = Math.max(0, usersSkip - PER);
  loadUsers();
});
document.addEventListener('input', e => { if (e.target.id !== 'userSearch') return; usersQ = e.target.value; usersSkip = 0; clearTimeout(usersT); usersT = setTimeout(loadUsers, 300); });
