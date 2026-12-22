/* The sign-in guard dog: looks at your email, covers its eyes for a hidden password, peeks when you show it */
const paw = (x, c) => `<g class="paw ${c}"><ellipse cx="${x}" cy="174" rx="20" ry="17" fill="#2c3445" stroke="#4a5670" stroke-width="1.500"/><ellipse cx="${x}" cy="179" rx="8.500" ry="6.500" fill="#9aa6ba"/><circle cx="${x - 10}" cy="169" r="3.600" fill="#9aa6ba"/><circle cx="${x}" cy="165.500" r="3.800" fill="#9aa6ba"/><circle cx="${x + 10}" cy="169" r="3.600" fill="#9aa6ba"/></g>`;
const eye = x => `<g class="eye"><circle cx="${x}" cy="92" r="10" fill="#fff"/><g class="iris"><circle cx="${x}" cy="92" r="7.500" fill="#6db4f5"/><circle cx="${x}" cy="92" r="4" fill="#141a24"/><circle cx="${x + 2.5}" cy="89" r="1.900" fill="#fff"/></g></g><path class="smile" d="M${x - 9} 94q9-11 18 0" fill="none" stroke="#141a24" stroke-width="4" stroke-linecap="round"/>`;
const DOG = `<svg class="dog" viewBox="0 0 200 194" aria-hidden="true">
<path d="M52 194c0-40 18-58 48-58s48 18 48 58z" fill="#3b455a"/><path d="M78 194c0-28 8-42 22-42s22 14 22 42z" fill="#f3f6fa"/>
<g class="head"><path d="M42 72L46 12Q48 5 55 10L92 44z" fill="#3b455a"/><path d="M158 72L154 12Q152 5 145 10L108 44z" fill="#3b455a"/><path d="M53 54L55 25L74 42z" fill="#d9a7a0"/><path d="M147 54L145 25L126 42z" fill="#d9a7a0"/>
<ellipse cx="100" cy="92" rx="66" ry="59" fill="#3b455a"/><path d="M100 62c-6 0-8 10-14 12c-20-6-46 6-48 30c2 32 32 47 62 47s60-15 62-47c-2-24-28-36-48-30c-6-2-8-12-14-12z" fill="#f3f6fa"/>
<circle cx="56" cy="114" r="8" fill="#f2a154" opacity=".45"/><circle cx="144" cy="114" r="8" fill="#f2a154" opacity=".45"/>${eye(74)}${eye(126)}
<path d="M91 108q9-6 18 0q1 9-9 11q-10-2-9-11z" fill="#141a24"/><path d="M100 119v6M88 126q6 6 12 0q6 6 12 0" fill="none" stroke="#141a24" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>${paw(74, 'l')}${paw(126, 'r')}</svg>`;
const DOOR = '<span class="door" aria-hidden="true"><svg class="walker" viewBox="0 0 20 32"><circle cx="10" cy="5" r="3.500"/><path d="M10 9v10"/><path class="arm" d="M10 11l-4 6M10 11l4 6"/><path class="leg a" d="M10 19l-3 10"/><path class="leg b" d="M10 19l3 10"/></svg><span class="frame"><i></i></span></span>';
const EYE = { off: svg('<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>'), on: svg('<path d="M4 4l16 16M9.500 6A9.600 9.600 0 0 1 12 5.500C18 5.500 21.500 12 21.500 12a17 17 0 0 1-3 3.700M6 7.500A17 17 0 0 0 2.500 12S6 18.500 12 18.500a9.500 9.500 0 0 0 4-.900"/>') };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, calm() ? 0 : ms));

function mood(m) { const c = $('.gate-card'); if (c) c.dataset.mood = m; }
function watchField(el) {
  if (!el?.closest?.('.gate-card')) return;
  const pw = el.closest('.fld')?.classList.contains('pw');
  if (pw) return mood($('.fld.pw input').type === 'password' ? 'cover' : 'peek');
  mood(el.name === 'email' ? 'look' : 'idle');
  if (el.name === 'email') $('.gate-card').style.setProperty('--look', Math.min(1, el.value.length / 24) * 2 - 1);
}
document.addEventListener('focusin', e => watchField(e.target));
document.addEventListener('input', e => watchField(e.target));
document.addEventListener('focusout', e => { if (e.target.closest?.('.gate-card') && !e.relatedTarget) mood('idle'); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-peek]'); if (!b) return;
  const i = $('input', b.closest('.fld')), show = i.type === 'password';
  i.type = show ? 'text' : 'password'; b.innerHTML = show ? EYE.on : EYE.off; b.setAttribute('aria-label', show ? 'Hide password' : 'Show password'); mood(show ? 'peek' : 'cover');
});
