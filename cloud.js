/* Accounts and sync. Only the application tracker goes online. PDS answers (S.d) never leave the browser. */
const CLOUD = !!(CONFIG.url && CONFIG.key);
const API = CONFIG.url.replace(/\/+$/, '');
const SESSION = 'ecp-session', GUEST = 'ecp-monitor-v1', CONSENT = '2026-12-22';
const readJSON = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
/* "Keep me signed in" off: the session lives in this tab only */
const readSession = () => { try { return JSON.parse(sessionStorage.getItem(SESSION)) || readJSON(SESSION); } catch { return readJSON(SESSION); } };
let me = CLOUD ? readSession() : null, stay = !sessionStorage.getItem(SESSION);
if (!me?.id || !me?.refresh) me = null;
let authMode = 'signin', recovery = null, authNote = null, syncState = '', syncT, syncing = null;
const storeKey = () => (me ? GUEST + ':' + me.id : GUEST);

/* ---------- Requests ---------- */
const MSG = {
  invalid_credentials: 'Wrong email or password. Try again or reset your password.',
  email_not_confirmed: 'Open the confirmation link in your email first, then sign in.',
  user_already_exists: 'This email already has an account. Sign in instead.', email_exists: 'This email already has an account. Sign in instead.',
  weak_password: 'Use a longer password with letters and numbers.', same_password: 'Choose a password you have not used here before.',
  email_address_invalid: 'Check the email address and try again.', validation_failed: 'Check the email address and try again.',
  email_address_not_authorized: 'This site cannot send confirmation emails yet. Tell the site owner.',
  over_email_send_rate_limit: 'Too many emails were requested. Wait a few minutes, then try again.',
  over_request_rate_limit: 'Too many attempts. Wait a few minutes, then try again.', signup_disabled: 'New accounts are closed right now.'
};
class ApiError extends Error { constructor(status, body) { super(MSG[body?.error_code || body?.code] || (status === 429 ? MSG.over_request_rate_limit : 'Something went wrong. Try again in a moment.')); this.status = status; this.code = body?.error_code || body?.code; } }
async function api(path, { method = 'GET', body, token, headers } = {}) {
  let r;
  try { r = await fetch(API + path, { method, headers: { apikey: CONFIG.key, ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers }, body: body && JSON.stringify(body) }); }
  catch { const e = new Error('No connection. Check your internet, then try again.'); e.offline = true; throw e; }
  const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch { }
  if (!r.ok) throw new ApiError(r.status, j);
  return j;
}
function keep(t, user) {
  me = { id: user.id, email: user.email, token: t.access_token, refresh: t.refresh_token, exp: Date.now() + (t.expires_in || 3600) * 1000 };
  (stay ? localStorage : sessionStorage).setItem(SESSION, JSON.stringify(me)); (stay ? sessionStorage : localStorage).removeItem(SESSION);
}
async function token() {
  const other = readSession(); if (other?.id === me.id) me = other;
  if (me.exp - Date.now() > 60000) return me.token;
  try { const t = await api('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: me.refresh } }); keep(t, t.user || me); return me.token; }
  catch (e) {
    if (!e.offline && e.status >= 400 && e.status < 500 && e.status !== 429) { dropSession(); authNote = ['info', 'Your session ended. Sign in again to keep syncing. Nothing on this device was lost.']; show('account'); }
    throw e;
  }
}

/* ---------- Sync ---------- */
const payload = () => ({ v: 1, cur: S.cur, tgt: S.tgt, level: S.level, p: S.p, apps: S.apps, active: S.active });
const meta = () => readJSON(storeKey() + ':sync') || { rev: 0, last: '' };
const setMeta = m => localStorage.setItem(storeKey() + ':sync', JSON.stringify(m));
const dirty = () => JSON.stringify(payload()) !== meta().last;
function setSync(s) { syncState = s; drawWho(); }
function queueSync() { if (!me || !dirty()) return; setSync('Saving'); clearTimeout(syncT); syncT = setTimeout(syncNow, 1200); }
function takeCloud(row) { S = clean({ ...S, ...row.data, d: S.d }); localStorage.setItem(storeKey(), JSON.stringify(S)); setMeta({ rev: row.rev, last: JSON.stringify(payload()) }); }
async function fetchRow() { return (await api('/rest/v1/monitor?select=data,rev', { token: await token() }))[0] || null; }
/* Every write names the revision it started from, so one device never silently overwrites another */
async function push() {
  const m = meta(), data = payload(), last = JSON.stringify(data), t = await token(), rep = { Prefer: 'return=representation' }; let rows;
  if (m.rev) rows = await api(`/rest/v1/monitor?user_id=eq.${me.id}&rev=eq.${m.rev}&select=rev`, { method: 'PATCH', token: t, headers: rep, body: { data, rev: m.rev + 1, updated_at: new Date().toISOString() } });
  else try { rows = await api('/rest/v1/monitor?select=rev', { method: 'POST', token: t, headers: rep, body: { user_id: me.id, data } }); } catch (e) { if (e.status !== 409) throw e; rows = []; }
  if (rows.length) { setMeta({ rev: rows[0].rev, last }); return; }
  const row = await fetchRow();
  if (!row) { setMeta({ rev: 0, last: '' }); return push(); }
  if (!S.apps.length || confirm('Your account has newer changes from another device.\n\nOK: use those.\nCancel: keep what is on this device.')) { takeCloud(row); show(S.view); }
  else { setMeta({ rev: row.rev, last: '' }); return push(); }
}
function syncNow() {
  if (!me) return Promise.resolve();
  return syncing ??= (async () => {
    const id = me.id;
    try {
      if (dirty() && (meta().rev || S.apps.length)) await push();
      else { const row = await fetchRow(); if (me?.id === id && row && row.rev !== meta().rev) { takeCloud(row); if (!document.activeElement?.matches('input,select,textarea')) show(S.view); } else if (!row && dirty()) await push(); }
      setSync('Synced'); return true;
    } catch (e) { if (me) setSync(e.offline ? 'Offline. Will sync later' : 'Not synced yet'); return false; }
    finally { syncing = null; if (me && syncState === 'Synced' && dirty()) queueSync(); }
  })();
}

/* ---------- Account changes ---------- */
function loadStore() { S = clean(readJSON(storeKey())); }
function dropSession() { clearTimeout(syncT); me = null; localStorage.removeItem(SESSION); sessionStorage.removeItem(SESSION); loadStore(); drawWho(); isDev = false; drawMenu(); }
async function afterSignIn() {
  const guest = clean(readJSON(GUEST)); loadStore(); await syncNow();
  if ((guest.apps.length || hasData(guest.d)) && confirm('This device has data entered without an account. Is it yours?\n\nOK: move it to your account. PDS answers stay on this device.\nCancel: leave it where it is.')) {
    if (!hasData(S.d)) S.d = guest.d;
    guest.apps.forEach(g => { if (!S.apps.some(a => a.cur === g.cur && a.tgt === g.tgt)) S.apps.push({ ...g, id: Math.max(0, ...S.apps.map(a => a.id)) + 1 }); });
    S.active ??= S.apps[0]?.id ?? null; localStorage.removeItem(GUEST); save();
  }
  authNote = null; show('home'); scrollTo(0, 0); toast('Signed in'); checkDev();
}
const site = () => location.origin + location.pathname;
const canSignUp = () => CONFIG.owner && CONFIG.contact;
async function authSubmit(form) {
  const f = Object.fromEntries(new FormData(form)), kind = form.dataset.auth, btn = $('button[type=submit]', form), text = $('.bl', btn), label = text.textContent, t0 = Date.now();
  const fail = m => { const e = $('.form-err', form); e.textContent = m; e.hidden = false; mood('oops'); };
  const welcome = async () => { await wait(1100 - (Date.now() - t0)); text.textContent = 'Welcome'; mood('happy'); await wait(650); await afterSignIn(); };
  $('.form-err', form).hidden = true;
  if (f.email !== undefined && !/^\S+@\S+\.\S+$/.test(f.email = f.email.trim())) return fail('Enter your full email address.');
  if (['signup', 'newpass'].includes(kind) && f.password.length < 8) return fail('Use at least 8 characters for your password.');
  if (kind === 'signin' && !f.password) return fail('Enter your password.');
  if (kind === 'signup' && !f.consent) return fail('Read and accept the privacy notice to create an account.');
  btn.disabled = true; btn.classList.add('open'); text.textContent = 'Please wait'; mood('idle');
  try {
    if (kind === 'signin') { const t = await api('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: f.email, password: f.password } }); stay = !!f.stay; keep(t, t.user); await welcome(); }
    else if (kind === 'signup') {
      const t = await api('/auth/v1/signup?redirect_to=' + encodeURIComponent(site()), { method: 'POST', body: { email: f.email, password: f.password, data: { privacy_notice: CONSENT } } });
      if (t.access_token) { stay = true; keep(t, t.user); await welcome(); } else { authMode = 'signin'; authNote = ['ok', `We sent a confirmation link to ${f.email}. Open it, then sign in here. If you already have an account, just sign in.`]; show('account'); }
    } else if (kind === 'forgot') { await api('/auth/v1/recover?redirect_to=' + encodeURIComponent(site()), { method: 'POST', body: { email: f.email } }); authMode = 'signin'; authNote = ['ok', `If ${f.email} has an account, a reset link is on its way.`]; show('account'); }
    else if (kind === 'newpass') { await api('/auth/v1/user', { method: 'PUT', token: recovery, body: { password: f.password } }); recovery = null; authMode = 'signin'; authNote = ['ok', 'Password changed. Sign in with your new password.']; show('account'); }
  } catch (e) { fail(e.message); }
  finally { if (btn.isConnected) { btn.disabled = false; btn.classList.remove('open'); text.textContent = label; } }
}
async function signOut() {
  const wipeIt = $('#wipeDevice')?.checked;
  if (dirty() && !(await syncNow()) && wipeIt) return toast('Not synced yet. Connect to the internet before removing data from this device.');
  if (wipeIt && hasData(S.d) && !confirm('Your PDS answers are saved only on this device. Removing them cannot be undone unless you have a backup. Continue?')) return;
  const key = storeKey(), t = me.token;
  if (wipeIt) { localStorage.removeItem(key); localStorage.removeItem(key + ':sync'); }
  dropSession(); api('/auth/v1/logout?scope=local', { method: 'POST', token: t }).catch(() => { });
  authMode = 'signin'; authNote = null; show('account'); toast('Signed out');
}
async function deleteAccount() {
  if ($('#delWord')?.value.trim().toUpperCase() !== 'DELETE') { toast('Type DELETE in the box first'); $('#delWord')?.focus(); return; }
  try {
    await api('/rest/v1/rpc/delete_my_account', { method: 'POST', token: await token(), body: {} });
    const key = storeKey(); localStorage.removeItem(key); localStorage.removeItem(key + ':sync'); dropSession(); authMode = 'signup'; authNote = ['ok', 'Your account and its data were deleted.']; show('account');
  } catch (e) { toast(e.message); }
}

/* ---------- Screens ---------- */
const field = (n, l, type, ac, hint = '') => `<div class="fld${type === 'password' ? ' pw' : ''}"><label for="a-${n}">${l}${hint ? ` (${hint})` : ''}</label><input id="a-${n}" name="${n}" type="${type}" autocomplete="${ac}" aria-required="true"${n === 'email' ? ' autocapitalize="none" spellcheck="false"' : ''}>${type === 'password' ? `<button type="button" data-peek aria-label="Show password">${EYE.off}</button>` : ''}</div>`;
const go = (l, door = '') => `<button class="btn go" type="submit"><span class="bl">${l}</span>${door}</button>`;
const err = '<p class="form-err" role="alert" hidden></p>';
function drawAccount() {
  const el = $('#v-account'), note = authNote ? `<p class="auth-note ${authNote[0]}" role="status">${esc(authNote[1])}</p>` : '';
  if (!CLOUD) { el.innerHTML = '<div class="intro"><h1>Account</h1><p>Accounts are not turned on in this copy. Everything you enter is saved in this browser.</p></div>'; return; }
  if (me && !recovery) {
    el.innerHTML = `<div class="intro"><h1>Account</h1><p>Signed in as <b>${esc(me.email)}</b></p></div>${note}
    <div class="acct"><section class="sheet pad"><h2>What is saved where</h2><dl class="where"><div><dt>In your account</dt><dd>Applications, checklists, dates, notes, and self-check answers. You can open these on any device.</dd></div><div><dt>Only on this device</dt><dd>Everything in My data: your PDS answers, IDs, addresses, and family details.</dd></div></dl><p class="none" id="syncLine">${esc(syncState || 'Synced')}</p><div class="row"><button class="btn ghost" data-act="sync">Sync now</button><button class="btn ghost" data-act="export">Download backup</button></div></section>
    <section class="sheet pad"><h2>Sign out</h2><label class="check"><input type="checkbox" id="wipeDevice">Also remove my data from this device</label><p class="none">Tick this on a shared or school computer. Download a backup first if you still need your PDS answers.</p><button class="btn" data-act="signout">Sign out</button></section>
    <section class="sheet pad danger-zone"><h2>Delete account</h2><p class="none">This permanently deletes your account, everything saved in it, and your data on this device.</p><label class="field">Type DELETE to confirm<input id="delWord" autocomplete="off"></label><button class="btn danger" data-act="delacct">Delete my account</button></section></div>`;
    return;
  }
  const mode = recovery ? 'newpass' : authMode;
  const F = {
    signin: ['ECP Monitor', 'Welcome back. Your password is safe with this one.', field('email', 'Email', 'email', 'username') + field('password', 'Password', 'password', 'current-password') + '<div class="between"><label class="check"><input type="checkbox" name="stay" checked>Keep me signed in</label><button class="linkbtn" type="button" data-auth-mode="forgot">Forgot password?</button></div>' + err + go('Sign in', DOOR), 'New here? <button class="linkbtn" data-auth-mode="signup">Create an account</button>'],
    signup: ['Create an account', 'Keep your applications in one place, on every device.', canSignUp() ? field('email', 'Email', 'email', 'username') + field('password', 'Password', 'password', 'new-password', 'at least 8 characters') + '<div class="check consent"><input type="checkbox" name="consent" id="consent"><label for="consent">I have read and accept the</label><a href="#privacy" target="_blank" rel="noopener">privacy notice</a></div>' + err + go('Create account', DOOR) : '<p class="none">Sign-up is not open yet. The site owner still has to add their name and contact email.</p>', 'Already have an account? <button class="linkbtn" data-auth-mode="signin">Sign in</button>'],
    forgot: ['Reset your password', 'We will email you a link to set a new one.', field('email', 'Email', 'email', 'username') + err + go('Send reset link'), '<button class="linkbtn" data-auth-mode="signin">Back to sign in</button>'],
    newpass: ['Set a new password', 'Use one you do not use anywhere else.', field('password', 'New password', 'password', 'new-password', 'at least 8 characters') + err + go('Save new password'), '']
  }[mode];
  el.innerHTML = `<div class="gate"><div class="gate-card" data-mood="idle">${DOG}<h1>${F[0]}</h1><p class="none">${F[1]}</p>${note}<form data-auth="${mode}" novalidate>${F[2]}</form>${F[3] ? `<p class="auth-alt">${F[3]}</p>` : ''}</div>
  <p class="gate-foot"><button class="linkbtn" data-view="home">Continue without an account</button><button class="linkbtn" data-view="privacy">Privacy notice</button></p></div>`;
}
function drawPrivacy() {
  const who = CONFIG.owner ? esc(CONFIG.owner) : 'the owner of this site', mail = CONFIG.contact ? `<a href="mailto:${esc(CONFIG.contact)}">${esc(CONFIG.contact)}</a>` : 'the person who gave you this app';
  $('#v-privacy').innerHTML = `<div class="intro"><h1>Privacy notice</h1><p>Effective December 22, 2026. Written to follow the Data Privacy Act of 2012 (RA 10173).</p></div><div class="sheet pad prose">
  <h2>Who is responsible</h2><p>${who} runs this site. This is not an official website of DepEd or the Civil Service Commission. For questions or requests, contact ${mail}.</p>
  <h2>What stays on your device</h2><p>Everything you type in My data stays in your browser: your name, birth date, addresses, ID numbers, family details, work history, and answers to questions 34 to 40. The forms are made on your device. We never receive any of it.</p>
  <h2>What we store if you create an account</h2><ul class="plain"><li>Your email address and a protected form of your password</li><li>Your positions, applications, checklists, dates, notes, and self-check answers</li><li>Technical records such as sign-in times and IP address, kept by our service providers</li></ul><p>Do not type ID numbers or other sensitive details in the notes box.</p>
  <h2>Why we store it</h2><p>Only to sign you in and show your applications on your devices. We rely on your consent, which you give when you create an account. We do not sell it, show ads, or use it to evaluate you.</p>
  <h2>Who handles it</h2><p>Supabase hosts the accounts and database, and Vercel hosts the website. Their servers may be outside the Philippines. Each teacher can open only their own records. The site's developer can see a list of accounts with email address, sign-up date, last sign-in, and the positions applied for, to give support and keep the site running. The developer cannot see your password. The list does not show your notes, checklists, or self-check answers, although they are stored in the database the developer maintains.</p>
  <h2>How long we keep it</h2><p>Until you delete your account. Deleted records may remain in provider backups for a short time before they expire.</p>
  <h2>Your rights</h2><p>You can see, correct, download, or delete your data, object to its use, and withdraw your consent at any time. Download backup and Delete my account are in the Account page. You may also file a complaint with the National Privacy Commission at <a href="https://privacy.gov.ph" target="_blank" rel="noopener">privacy.gov.ph</a>.</p></div>`;
}
function drawWho() {
  $$('.who').forEach(w => {
  w.hidden = !CLOUD; if (!CLOUD) return;
  w.innerHTML = me ? `<span class="ava" aria-hidden="true">${esc(me.email[0].toUpperCase())}</span><span class="lbl"><b>${esc(me.email)}</b><small>${esc(syncState || 'Signed in')}</small></span>` : `<span class="ava" aria-hidden="true">${SVG.user}</span><span class="lbl"><b>Sign in</b><small>Optional account</small></span>`;
  w.setAttribute('aria-label', me ? `Account, ${me.email}` : 'Sign in'); });
  const l = $('#syncLine'); if (l) l.textContent = syncState || 'Synced';
}

/* Links from emails. The tokens in them are never stored: a confirmed teacher still signs in by hand. */
function readLink() {
  const h = new URLSearchParams(location.hash.slice(1));
  if (!CLOUD || !(h.get('access_token') || h.get('error_code') || h.get('error'))) return false;
  history.replaceState(null, '', location.pathname);
  if (h.get('type') === 'recovery' && h.get('access_token')) recovery = h.get('access_token');
  else if (h.get('access_token')) { authMode = 'signin'; authNote = ['ok', 'Email confirmed. You can sign in now.']; }
  else authNote = ['bad', 'That link is no longer valid. Request a new one.'];
  return true;
}
function startCloud() {
  drawWho(); if (!CLOUD) return;
  if (readLink() || (!me && location.hash !== '#privacy' && !readJSON(GUEST)?.seen)) show('account');
  if (me) { syncNow(); checkDev(); }
  addEventListener('online', () => me && syncNow());
  document.addEventListener('visibilitychange', () => { if (me && !document.hidden) syncNow(); });
  addEventListener('storage', e => { if (e.key === SESSION && (readSession()?.id || null) !== (me?.id || null)) location.reload(); });
  document.addEventListener('submit', e => { if (e.target.dataset.auth) { e.preventDefault(); authSubmit(e.target); } });
  document.addEventListener('input', e => { const f = e.target.closest('form[data-auth]'); if (f) $('.form-err', f).hidden = true; });
}
