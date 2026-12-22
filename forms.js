/* Data form schema at taga-gawa ng forms. Binubuksan ang opisyal na file, cells lang ang nilalagyan ng laman, kaya buo pa rin ang format. */
const OTHER_COUNTRY = 'Not on the list';
const YN = [['y', 'YES'], ['n', 'NO']];
const LEVELS = ['Elementary', 'Secondary', 'Vocational / Trade course', 'College', 'Graduate studies'];
const mothers = [['maSur', "Mother's maiden surname", { req: 1 }], ['maFirst', 'First name', { req: 1 }], ['maMid', 'Middle name']];
const addr = p => [[p + 'House', 'House, block, or lot no.'], [p + 'Street', 'Street'], [p + 'Subd', 'Subdivision or village'], [p + 'Brgy', 'Barangay', { req: 1 }], [p + 'City', 'City or municipality', { req: 1 }], [p + 'Prov', 'Province', { req: 1 }], [p + 'Zip', 'ZIP code', { req: 1 }]];
const Q = [
  ['q34a', '34a. Are you related within the third degree to the appointing or recommending authority, or to the person who will be your immediate supervisor?', 'H3', 'J3', [['q34aD', 'Details', 'I6']]],
  ['q34b', '34b. Within the fourth degree? (For LGU career employees)', 'H8', 'J8', [['q34bD', 'Details', 'I11']]],
  ['q35a', '35a. Have you ever been found guilty of any administrative offense?', 'H13', 'J13', [['q35aD', 'Details', 'I15']]],
  ['q35b', '35b. Have you been criminally charged before any court?', 'H18', 'J18', [['q35bD', 'Details', 'L19'], ['q35bDate', 'Date filed', 'L20', 'date'], ['q35bStat', 'Status of case', 'L21']]],
  ['q36', '36. Have you ever been convicted of any crime or violation of any law, decree, ordinance, or regulation by any court or tribunal?', 'H23', 'J23', [['q36D', 'Details', 'I25']]],
  ['q37', '37. Have you ever been separated from the service through resignation, retirement, being dropped from the rolls, dismissal, termination, end of term, finished contract, or phase-out, in the public or private sector?', 'H27', 'J27', [['q37D', 'Details', 'I29']]],
  ['q38a', '38a. Have you been a candidate in a national or local election held within the last year, except a barangay election?', 'H31', 'J31', [['q38aD', 'Details', 'L32']]],
  ['q38b', '38b. Have you resigned from government service during the 3-month period before the last election to campaign for a national or local candidate?', 'H34', 'J34', [['q38bD', 'Details', 'L35']]],
  ['q39', '39. Have you acquired the status of an immigrant or permanent resident of another country?', 'H37', 'J37', [['q39D', 'Which country', 'I39']]],
  ['q40a', '40a. Are you a member of any indigenous group?', 'H43', 'J43', [['q40aD', 'Which group', 'M44']]],
  ['q40b', '40b. Are you a person with disability?', 'H45', 'J45', [['q40bD', 'PWD ID no.', 'M46']]],
  ['q40c', '40c. Are you a solo parent?', 'H47', 'J47', [['q40cD', 'Solo Parent ID no.', 'M48']]]
];
const FORM = [
  { id: 'personal', t: 'Personal', d: 'As written on your birth certificate.', f: [
    ['sur', 'Surname', { req: 1 }], ['first', 'First name', { req: 1 }], ['mid', 'Middle name'], ['ext', 'Name extension', { hint: 'Jr., Sr., III' }],
    ['dob', 'Date of birth', { t: 'date', req: 1 }], ['birthplace', 'Place of birth', { req: 1 }],
    ['sex', 'Sex at birth', { o: [['m', 'Male'], ['f', 'Female']], req: 1 }],
    ['civil', 'Civil status', { o: [['single', 'Single'], ['married', 'Married'], ['widowed', 'Widowed'], ['separated', 'Separated'], ['other', 'Other']], req: 1 }],
    ['cit', 'Citizenship', { o: [['fil', 'Filipino'], ['birth', 'Dual citizen, by birth'], ['nat', 'Dual citizen, by naturalization']], req: 1 }],
    ['country', 'Second country', { o: 'countries', req: 1, show: d => ['birth', 'nat'].includes(d.f.cit) }],
    ['height', 'Height (m)', { t: 'num', hint: 'e.g. 1.60' }], ['weight', 'Weight (kg)', { t: 'num' }],
    ['blood', 'Blood type', { o: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(x => [x, x]) }],
    ['mobile', 'Mobile no.', { req: 1 }], ['tel', 'Telephone no.'], ['email', 'E-mail address', { req: 1 }]] },
  { id: 'address', t: 'Address', d: 'Where you live now, and your permanent address.', g: [
    { h: 'Residential address', f: addr('r') },
    { h: 'Permanent address', f: [['same', 'Same as residential address', { t: 'check' }], ...addr('p').map(([k, l, o]) => [k, l, { ...o, show: d => !d.f.same }])] }] },
  { id: 'ids', t: 'Government IDs', d: 'These numbers are saved only in this browser. Blank ones will show as N/A.', g: [
    { f: [['umid', 'UMID ID no.'], ['pagibig', 'Pag-IBIG ID no.'], ['philhealth', 'PhilHealth no.'], ['philsys', 'PhilSys number (PSN)'], ['tin', 'TIN'], ['empno', 'Agency employee no.']] },
    { h: 'ID for page 4', f: [['gid', 'Type of ID', { req: 1, hint: 'e.g. PRC ID' }], ['gidNo', 'ID no.', { req: 1 }], ['gidWhere', 'Date and place of issuance', { req: 1, hint: 'dd/mm/yyyy, place' }]] }] },
  { id: 'family', t: 'Family', d: "List all your children. Use your mother's maiden name.", g: [
    { h: 'Spouse', show: d => d.f.civil !== 'single', f: [['spSur', 'Surname'], ['spFirst', 'First name'], ['spMid', 'Middle name'], ['spExt', 'Name extension'], ['spOcc', 'Occupation'], ['spEmp', 'Employer or business name'], ['spAddr', 'Business address'], ['spTel', 'Telephone no.']] },
    { h: 'Father', f: [['faSur', "Father's surname", { req: 1 }], ['faFirst', 'First name', { req: 1 }], ['faMid', 'Middle name'], ['faExt', 'Name extension']] },
    { h: 'Mother', f: mothers }],
    r: { k: 'child', t: 'Children', one: 'child', f: [['name', 'Full name', { req: 1 }], ['dob', 'Date of birth', { t: 'date', req: 1 }]] } },
  { id: 'educ', t: 'Education', d: 'Write school and degree names in full. Include graduate units even if unfinished.',
    r: { k: 'educ', t: 'Schools attended', one: 'school', f: [['level', 'Level', { o: LEVELS.map((x, i) => [String(i), x]), req: 1 }], ['school', 'Name of school', { req: 1 }], ['course', 'Basic education, degree, or course', { req: 1, hint: 'e.g. Bachelor of Elementary Education' }], ['from', 'From (year)', { req: 1 }], ['to', 'To (year)', { req: 1 }], ['grad', 'Year graduated'], ['units', 'Units earned, if not graduated'], ['honors', 'Scholarship or honors']] } },
  { id: 'elig', t: 'Eligibility', d: 'Enter your LET or PBET, and any other civil service eligibility.',
    r: { k: 'elig', t: 'Eligibilities', one: 'eligibility', need: 'Eligibility (RA 1080)', f: [['name', 'Eligibility', { req: 1, hint: 'e.g. RA 1080 (Licensure Examination for Teachers)' }], ['rating', 'Rating'], ['date', 'Date of examination', { t: 'date', req: 1 }], ['place', 'Place of examination', { req: 1 }], ['no', 'License no.'], ['until', 'Valid until', { t: 'date' }]] } },
  { id: 'work', t: 'Work experience', d: 'Add jobs in any order. The app sorts them, most recent first. Tick the ones to include in the Work Experience Sheet.',
    r: { k: 'work', t: 'Jobs', one: 'job', need: 'Current job', f: [
      ['title', 'Position title', { req: 1 }], ['agency', 'Department, agency, or company', { req: 1, hint: 'In full: Department of Education' }],
      ['from', 'From', { t: 'date', req: 1 }], ['to', 'To', { t: 'date', req: 1, show: r => !r.now }], ['now', 'I still work here', { t: 'check' }],
      ['salary', 'Monthly salary (pesos)', { t: 'num' }], ['sg', 'Salary grade and step', { hint: 'e.g. 13-1' }], ['status', 'Status of appointment', { hint: 'e.g. Permanent' }], ['gov', 'Government service?', { o: YN, req: 1 }],
      ['wes', 'Include in the Work Experience Sheet', { t: 'check' }],
      ...[['unit', 'Office or unit', { req: 1, hint: 'e.g. your school' }], ['sup', 'Immediate supervisor', { req: 1 }], ['place', 'Agency location'], ['acc', 'Accomplishments, one per line', { t: 'area' }], ['duty', 'Summary of actual duties', { t: 'area', req: 1 }]].map(([k, l, o]) => [k, l, { ...o, show: r => !!r.wes }])] } },
  { id: 'ld', t: 'Training', d: 'L&D programs and seminars. The app sorts them, most recent first.',
    r: { k: 'ld', t: 'Training', one: 'training', f: [['title', 'Training title', { req: 1 }], ['from', 'From', { t: 'date', req: 1 }], ['to', 'To', { t: 'date', req: 1 }], ['hrs', 'Number of hours', { t: 'num', req: 1 }], ['type', 'Type of L&D', { o: ['Managerial', 'Supervisory', 'Technical', 'Foundation'].map(x => [x, x]), req: 1 }], ['by', 'Conducted or sponsored by', { req: 1 }]] } },
  { id: 'other', t: 'Other information', d: 'Voluntary work, skills, recognition, and memberships.',
    r: { k: 'vol', t: 'Voluntary work', one: 'voluntary work', f: [['org', 'Name and address of organization', { req: 1 }], ['from', 'From', { t: 'date' }], ['to', 'To', { t: 'date' }], ['hrs', 'Number of hours', { t: 'num' }], ['pos', 'Position or nature of work', { req: 1 }]] },
    g: [{ h: 'Skills, recognition, and memberships', f: [['skills', 'Special skills and hobbies, one per line', { t: 'area' }], ['recog', 'Non-academic distinctions or recognition, one per line', { t: 'area' }], ['memb', 'Memberships in associations, one per line', { t: 'area' }]] }] },
  { id: 'quest', t: 'Questions 34 to 40', d: 'You swear to these answers, so the app never fills them in for you.',
    g: [{ wide: 1, f: Q.flatMap(([k, l, , , det]) => [[k, l, { o: YN, req: 1 }], ...det.map(([dk, dl, , t]) => [dk, dl, { t, req: 1, show: d => d.f[k] === 'y' }])]) }] },
  { id: 'refs', t: 'References', d: 'Three people who are not related to you or to the appointing authority.',
    g: [1, 2, 3].map(n => ({ h: 'Reference ' + n, f: [[`ref${n}`, 'Full name', { req: 1 }], [`ref${n}Addr`, 'Office or residential address', { req: 1 }], [`ref${n}Tel`, 'Contact no. or e-mail', { req: 1 }]] })) },
  { id: 'letter', t: 'Letter details', d: 'Used in the letter of intent and Annex C-2.', g: [
    { h: 'Addressed to', f: [['sds', 'Name of the Schools Division Superintendent', { req: 1 }], ['sal', 'Salutation', { o: [['Sir', 'Dear Sir'], ['Madam', 'Dear Madam']], req: 1 }], ['div', 'Schools Division Office of', { req: 1, hint: 'e.g. Quezon City' }], ['sdoAddr', 'SDO address', { req: 1 }], ['head', 'Name of school head', { req: 1 }], ['headPos', 'Position of school head', { req: 1 }]] },
    { h: 'About your position', f: [['school', 'School', { req: 1 }], ['district', 'District', { req: 1 }], ['item', 'Plantilla item no.', { req: 1 }], ['subj', 'Grade level or learning area you teach', { req: 1 }], ['yrs', 'Years of teaching', { t: 'num', req: 1 }], ['degree', 'Degree', { req: 1, hint: 'e.g. Bachelor of Elementary Education' }], ['hrs', 'Training hours in the last 5 years', { t: 'num', req: 1 }], ['rating', 'Latest performance rating', { o: [['Outstanding', 'Outstanding'], ['Very Satisfactory', 'Very Satisfactory'], ['Satisfactory', 'Satisfactory']], req: 1 }], ['why', 'Why are you applying? Complete the sentence "I am applying for this position because"', { t: 'area', req: 1 }]] },
    { h: 'For Annex C-2', f: [['religion', 'Religion'], ['ethnic', 'Ethnicity']] }] }
];
const groupsOf = s => s.g || (s.f ? [{ f: s.f }] : []);
const filled = r => Object.values(r).some(v => v === true || String(v || '').trim());
const lines = t => String(t || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean);

/* Ano pa ang kulang, at ano ang magiging N/A */
function review(d, sa) {
  const missing = [], na = [], warn = [], add = (s, l, k, wes) => missing.push({ sec: s.id, t: l, k, wes });
  const chk = (s, fs, src, pre, ctx = src) => fs.forEach(([k, l, o = {}]) => {
    if (o.t === 'check' || (o.show && !o.show(ctx)) || (sa && k === 'subj')) return;
    if (!String(src[k] ?? '').trim()) o.req ? add(s, pre + l, k, ['unit', 'sup', 'duty'].includes(k)) : ['religion', 'ethnic', 'acc', 'place'].includes(k) || na.push(pre + l);
  });
  for (const s of FORM) {
    groupsOf(s).forEach(g => { if (!g.show || g.show(d)) chk(s, g.f, d.f, g.h && !/Annex|Addressed|About your|Skills|ID for/.test(g.h) ? g.h + ': ' : '', d); });
    if (s.r) {
      const rows = d.r[s.r.k].filter(filled);
      if (!rows.length) s.r.need ? add(s, s.r.need) : s.id !== 'educ' && na.push(s.r.t);
      rows.forEach((r, i) => {
        chk(s, s.r.f.map(([k, l, o]) => [k, l, o]), r, `${s.r.t} ${i + 1}: `);
        if (r.from && r.to && !r.now && r.to < r.from) add(s, `${s.r.t} ${i + 1}: "To" is earlier than "From"`);
      });
      if (s.id === 'educ') ['0', '1', '3'].forEach(v => { if (!rows.some(r => r.level === v)) add(s, LEVELS[v]); });
    }
  }
  if (d.r.work.some(filled) && !d.r.work.some(r => r.wes)) add(FORM.find(s => s.id === 'work'), 'At least one job to include in the Work Experience Sheet', '', true);
  if (d.f.country === OTHER_COUNTRY && ['birth', 'nat'].includes(d.f.cit)) warn.push('Your country is not on the official PDS list. Write it in item 16 after downloading.');
  return { missing, na, warn };
}

/* ---------- ZIP ---------- */
const enc = new TextEncoder(), dec = new TextDecoder();
const pipe = async (u8, s) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(s)).arrayBuffer());
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
const crc32 = b => { let c = -1; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
class Zip {
  constructor(b64) {
    const b = this.b = Uint8Array.from(atob(b64), c => c.charCodeAt(0)), v = new DataView(b.buffer);
    let e = b.length - 22; while (v.getUint32(e, true) !== 0x06054b50) e--;
    this.e = new Map(); this.w = {};
    for (let p = v.getUint32(e + 16, true), n = v.getUint16(e + 10, true); n--;) {
      const nl = v.getUint16(p + 28, true), off = v.getUint32(p + 42, true), size = v.getUint32(p + 20, true);
      const s = off + 30 + v.getUint16(off + 26, true) + v.getUint16(off + 28, true);
      this.e.set(dec.decode(b.subarray(p + 46, p + 46 + nl)), { m: v.getUint16(p + 10, true), crc: v.getUint32(p + 16, true), raw: v.getUint32(p + 24, true), data: b.subarray(s, s + size) });
      p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
  }
  async text(n) { if (n in this.w) return this.w[n]; const e = this.e.get(n); return this.w[n] = dec.decode(e.m ? await pipe(e.data, new DecompressionStream('deflate-raw')) : e.data); }
  set(n, t) { this.w[n] = t; (this.dirty ??= new Set()).add(n); }
  async out() {
    const parts = [], dir = []; let off = 0;
    for (const [n, e0] of this.e) {
      let e = e0;
      if (this.dirty?.has(n)) { const r = enc.encode(this.w[n]); e = { m: 8, crc: crc32(r), raw: r.length, data: await pipe(r, new CompressionStream('deflate-raw')) }; }
      const nm = enc.encode(n), h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46));
      const common = (d, o) => { d.setUint16(o, 20, true); d.setUint16(o + 2, 0x800, true); d.setUint16(o + 4, e.m, true); d.setUint16(o + 8, 0x21, true); d.setUint32(o + 10, e.crc, true); d.setUint32(o + 14, e.data.length, true); d.setUint32(o + 18, e.raw, true); d.setUint16(o + 22, nm.length, true); };
      h.setUint32(0, 0x04034b50, true); common(h, 4);
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); common(c, 6); c.setUint32(42, off, true);
      parts.push(h, nm, e.data); dir.push(c, nm); off += 30 + nm.length + e.data.length;
    }
    const size = dir.reduce((a, x) => a + x.byteLength, 0), z = new DataView(new ArrayBuffer(22));
    z.setUint32(0, 0x06054b50, true); z.setUint16(8, this.e.size, true); z.setUint16(10, this.e.size, true); z.setUint32(12, size, true); z.setUint32(16, off, true);
    return new Blob([...parts, ...dir, z]);
  }
}
const xml = s => String(s ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- PDS ---------- */
const colNo = c => [...c].reduce((a, x) => a * 26 + x.charCodeAt(0) - 64, 0);
const splitRef = r => { const m = /^([A-Z]+)(\d+)$/.exec(r); return [colNo(m[1]), +m[2]]; };
/* Tinatayang lapad ng Arial Narrow Bold, sa em */
const textW = s => [...s].reduce((a, c) => a + (/[A-ZÑ0-9@%&]/.test(c) ? (/[MW@%]/.test(c) ? .72 : /[I]/.test(c) ? .23 : /\d/.test(c) ? .456 : .56) : /[ .,:;'|/ilj-]/.test(c) ? .24 : .47), 0);
class Styles {
  constructor(x) { this.x = x; this.xfs = /<cellXfs[^>]*>([\s\S]*?)<\/cellXfs>/.exec(x)[1].match(/<xf [^>]*?\/>|<xf [\s\S]*?<\/xf>/g); this.fonts = /<fonts[^>]*>([\s\S]*?)<\/fonts>/.exec(x)[1].match(/<font\/>|<font>[\s\S]*?<\/font>/g); this.memo = {}; }
  size(s) { return +(/<sz val="([\d.]+)"/.exec(this.fonts[/fontId="(\d+)"/.exec(this.xfs[s])[1]])?.[1] || 10); }
  wraps(s) { return /wrapText="1"/.test(this.xfs[s]); }
  fit(s, sz, like = s) {
    return this.memo[s + '|' + sz + '|' + like] ??= (() => {
      const src = this.xfs[like], f = +/fontId="(\d+)"/.exec(src)[1], al = /<alignment[^>]*\/>/.exec(src)?.[0] || '';
      let xf = this.xfs[s];
      if (like !== s) xf = /<alignment[^>]*\/>/.test(xf) ? xf.replace(/<alignment[^>]*\/>/, al) : /<\/xf>$/.test(xf) ? xf.replace(/^(<xf [^>]*>)/, '$1' + al) : xf.replace(/\/>$/, `>${al}</xf>`);
      this.fonts.push(this.fonts[f].replace(/<sz val="[\d.]+"/, `<sz val="${sz}"`));
      xf = xf.replace(/fontId="\d+"/, `fontId="${this.fonts.length - 1}"`).replace(/ apply(Font|Alignment)="\d"/g, '').replace(/^<xf /, '<xf applyFont="1" applyAlignment="1" ');
      if (/<alignment/.test(xf)) xf = xf.replace(/ (wrapText|shrinkToFit)="\d"/g, '').replace('<alignment', '<alignment wrapText="1"');
      else xf = /\/>$/.test(xf) && !/<\/xf>/.test(xf) ? xf.replace(/\/>$/, '><alignment vertical="center" wrapText="1"/></xf>') : xf.replace(/^(<xf [^>]*>)/, '$1<alignment vertical="center" wrapText="1"/>');
      return this.xfs.push(xf) - 1;
    })();
  }
  out() {
    return this.x.replace(/<fonts[^>]*>[\s\S]*?<\/fonts>/, () => `<fonts count="${this.fonts.length}">${this.fonts.join('')}</fonts>`)
      .replace(/<cellXfs[^>]*>[\s\S]*?<\/cellXfs>/, () => `<cellXfs count="${this.xfs.length}">${this.xfs.join('')}</cellXfs>`);
  }
}
class Sheet {
  constructor(x, st) {
    this.x = x; this.st = st; this.set = {}; this.like = {}; this.add = []; this.wd = []; this.mg = {};
    for (const m of x.matchAll(/<col min="(\d+)" max="(\d+)" width="([\d.]+)"/g)) for (let i = +m[1]; i <= Math.min(+m[2], 40); i++) this.wd[i] = +m[3];
    for (const m of x.matchAll(/<mergeCell ref="([A-Z]+\d+):([A-Z]+\d+)"/g)) this.mg[m[1]] = m[2];
    this.dh = +(/defaultRowHeight="([\d.]+)"/.exec(x)?.[1] || 13);
  }
  height(r) { return +(new RegExp(`<row r="${r}"[^>]*? ht="([\\d.]+)"`).exec(this.x)?.[1] || this.dh); }
  put(ref, v, like) {
    if (like && like !== ref) { this.like[ref] = like; if (like[0] === ref[0]) this.join(ref, like); }
    v = typeof v === 'number' || typeof v === 'boolean' ? v : String(v ?? '').trim();
    if (v !== '') this.set[ref] = v;
  }
  /* May ilang row sa opisyal na file na hindi naka-merge gaya ng iba */
  join(ref, like) {
    if (!this.mg[like] || this.mg[ref]) return;
    const end = this.mg[like].replace(/\d+/, n => +n + splitRef(ref)[1] - splitRef(like)[1]);
    this.mg[ref] = end; this.add.push(ref + ':' + end);
  }
  own(ref) { return +(new RegExp(`<c r="${ref}"[^>]*? s="(\\d+)"`).exec(this.x)?.[1] || 0); }
  style(ref, s, v) {
    const lk = this.like[ref] ? this.own(this.like[ref]) : s;
    const [c1, r1] = splitRef(ref), [c2, r2] = splitRef(this.mg[ref] || ref); let w = 0, h = 0;
    for (let c = c1; c <= c2; c++) w += (this.wd[c] ?? 9) * 5.25;
    for (let r = r1; r <= r2; r++) h += this.height(r);
    w -= 5; const base = this.st.size(lk), words = v.split(/\s+/);
    if (textW(v) * base <= w && base * 1.05 <= h) return lk === s ? s : this.st.fit(s, base, lk);
    for (let sz = base; ; sz -= .5) {
      let n = 1, x = 0, ok = true;
      for (const t of words) { const tw = textW(t) * sz, sp = x ? .24 * sz : 0; if (tw > w) ok = false; if (x + sp + tw > w) { n++; x = tw; } else x += sp + tw; }
      if ((ok && n * sz * 1.22 <= h) || sz <= 4.5) return sz === base && lk === s && this.st.wraps(s) ? s : this.st.fit(s, sz, lk);
    }
  }
  out() {
    const byRow = {}; Object.keys(this.set).forEach(k => (byRow[splitRef(k)[1]] ??= []).push(k));
    const x = this.add.length ? this.x.replace(/<mergeCells[^>]*>/, () => `<mergeCells count="${Object.keys(this.mg).length}">` + this.add.map(m => `<mergeCell ref="${m}"/>`).join('')) : this.x;
    return x.replace(/<row r="(\d+)"([^>]*?)(\/>|>([\s\S]*?)<\/row>)/g, (all, r, at, _, inner = '') => {
      if (!byRow[r]) return all;
      const cells = (inner.match(/<c [^>]*?\/>|<c [\s\S]*?<\/c>/g) || []).map(c => [/ r="([A-Z]+\d+)"/.exec(c)[1], c]);
      for (const ref of byRow[r]) {
        const v = this.set[ref], i = cells.findIndex(c => c[0] === ref);
        let s = +(i < 0 ? 0 : / s="(\d+)"/.exec(/^<c [^>]*>/.exec(cells[i][1])[0])?.[1] || 0);
        if (typeof v === 'string') s = this.style(ref, s, v);
        const a = `<c r="${ref}"${s ? ` s="${s}"` : ''}`;
        const c = typeof v === 'boolean' ? `${a} t="b"><v>${+v}</v></c>` : typeof v === 'number' ? `${a}><v>${v}</v></c>` : `${a} t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`;
        i < 0 ? cells.push([ref, c]) : (cells[i][1] = c);
      }
      cells.sort((a, b) => splitRef(a[0])[0] - splitRef(b[0])[0]);
      return `<row r="${r}"${at}>${cells.map(c => c[1]).join('')}</row>`;
    });
  }
}
const dmy = s => /^\d{4}-\d\d-\d\d$/.test(s || '') ? s.split('-').reverse().join('/') : '';
const NA = v => { const t = String(v ?? '').trim(); return t || 'N/A'; };
const recent = rows => rows.filter(filled).map((r, i) => [r, i]).sort(([a, i], [b, j]) => (!!b.now - !!a.now) || (b.from || '').localeCompare(a.from || '') || i - j).map(x => x[0]);
const numOr = v => v !== '' && v != null && isFinite(v) ? Number(v) : 'N/A';

async function makePDS(d, T) {
  const z = new Zip(T.pds), st = new Styles(await z.text('xl/styles.xml')), sh = {}, ticks = { 1: [], 4: [] }, f = d.f;
  const need = async n => sh[n] ??= new Sheet(await z.text(`xl/worksheets/sheet${n}.xml`), st);
  const c1 = await need(1), c2 = await need(2), c3 = await need(3), c4 = await need(4);
  const tick = (n, ref) => { ticks[n].push(ref); sh[n].put(ref, true); };
  const each = (o, fn) => Object.entries(o).forEach(([ref, k]) => fn(ref, k));
  /* C1: may hindi puwedeng gawing N/A, kaya iniiwang blangko para mapansin */
  each({ D10: 'sur', D11: 'first', D15: 'birthplace', I33: 'mobile', I34: 'email', D44: 'faSur', D45: 'faFirst', D48: 'maSur', D49: 'maFirst' }, (r, k) => c1.put(r, f[k]));
  each({ N11: 'ext', D12: 'mid', D22: 'height', D24: 'weight', D25: 'blood', D27: 'umid', D29: 'pagibig', D31: 'philhealth', D32: 'philsys', D33: 'tin', D34: 'empno', I32: 'tel', D46: 'faMid', D50: 'maMid' }, (r, k) => c1.put(r, NA(f[k])));
  c1.put('D13', dmy(f.dob));
  const addrTo = (p, cells) => ['House', 'Street', 'Subd', 'Brgy', 'City', 'Prov', 'Zip'].forEach((k, i) => c1.put(cells[i], ['Brgy', 'City', 'Prov', 'Zip'].includes(k) ? f[p + k] : NA(f[p + k])));
  addrTo('r', ['I17', 'L17', 'I19', 'L19', 'I22', 'L22', 'I24']); addrTo(f.same ? 'r' : 'p', ['I25', 'L25', 'I27', 'L27', 'I29', 'L29', 'I31']);
  if (f.sex) tick(1, f.sex === 'm' ? 'D16' : 'E16');
  const civ = { single: 'D17', married: 'E17', widowed: 'D18', separated: 'E19', other: 'D20' }[f.civil]; if (civ) tick(1, civ);
  if (f.cit === 'fil') tick(1, 'J13'); else if (f.cit) { tick(1, 'K13'); tick(1, f.cit === 'birth' ? 'L14' : 'M14'); }
  const ctry = f.cit && f.cit !== 'fil' ? T.countries.find(c => c[1] === f.country) : null; if (ctry) c1.put('J16', ctry[0]);
  const sp = k => (f.civil === 'single' ? 'N/A' : NA(f[k]));
  each({ D36: 'spSur', D37: 'spFirst', D38: 'spMid', D39: 'spOcc', D40: 'spEmp', D41: 'spAddr', D42: 'spTel' }, (r, k) => c1.put(r, sp(k)));
  c1.put('G37', 'NAME EXTENSION (JR., SR) ' + sp('spExt')); c1.put('G45', 'NAME EXTENSION (JR., SR) ' + NA(f.faExt));
  const kids = d.r.child.filter(filled);
  if (!kids.length) { c1.put('I37', 'N/A'); c1.put('M37', 'N/A'); }
  kids.slice(0, 13).forEach((k, i) => { c1.put('I' + (37 + i), k.name, 'I37'); c1.put('M' + (37 + i), dmy(k.dob), 'M37'); });
  /* Lalampas sa rows ng isang page? Sa continuation sheet ng mismong workbook */
  const spill = async (rows, n, start, max, fn) => {
    if (rows.length > max) throw new Error(`Too many entries for the official file. Its continuation sheet has only ${max} rows, and ${rows.length} are left over.`);
    if (rows.length) { const s = await need(n); rows.forEach((r, i) => fn(s, start + i, r)); }
  };
  await spill(kids.slice(13), 7, 4, 20, (s, r, k) => { s.put('I' + r, k.name); s.put('L' + r, dmy(k.dob)); });
  const edu = (s, r, e) => { const l = c => s === c1 ? c + 55 : c + 6; [['D', e.school], ['G', e.course], ['J', e.from], ['K', e.to], ['L', NA(e.units)], ['M', NA(e.grad)], ['N', NA(e.honors)]].forEach(([c, v]) => s.put(c + r, v, l(c))); };
  const used = new Set();
  LEVELS.forEach((_, i) => { const e = d.r.educ.find(r => filled(r) && r.level === String(i)); if (e) { used.add(e); edu(c1, 55 + i, e); } else if (i === 2 || i === 4) 'DGJKLMN'.split('').forEach(c => c1.put(c + (55 + i), 'N/A', c + 55)); });
  await spill(d.r.educ.filter(r => filled(r) && r.level && !used.has(r)), 8, 6, 37, (s, r, e) => { s.put('A' + r, LEVELS[e.level]); edu(s, r, e); });

  const blank = (s, r, cols) => [...cols].forEach(c => s.put(c + r, 'N/A'));
  const el = d.r.elig.filter(filled);
  const eli = cols => (s, r, e) => [e.name, NA(e.rating), dmy(e.date), e.place, NA(e.no), NA(dmy(e.until))].forEach((v, i) => s.put(cols[i] + r, v, cols[i] + 5));
  if (!el.length) blank(c2, 5, 'AFGILM');
  el.slice(0, 7).forEach((e, i) => eli('AFGILM')(c2, 5 + i, e)); await spill(el.slice(7), 9, 5, 24, eli('AFGIJK'));
  const wk = recent(d.r.work);
  const wrk = (s, r, w) => { const top = s === c2 ? 18 : 7; [['A', dmy(w.from)], ['C', w.now ? 'PRESENT' : dmy(w.to)], ['D', w.title], ['G', w.agency], ['J', numOr(w.salary)], ['K', NA(w.sg)], ['L', NA(w.status)], ['M', w.gov === 'y' ? 'YES' : w.gov === 'n' ? 'NO' : '']].forEach(([c, v]) => s.put(c + r, v, c + top)); };
  if (!wk.length) blank(c2, 18, 'ACDGJKLM');
  wk.slice(0, 24).forEach((w, i) => wrk(c2, 18 + i, w)); await spill(wk.slice(24), 6, 7, 33, wrk);

  const ld = recent(d.r.ld), ldr = (s, r, l) => { const top = s === c3 ? 5 : 6; [['A', l.title], ['E', dmy(l.from)], ['F', dmy(l.to)], ['G', String(l.hrs || '')], ['H', l.type], ['I', l.by]].forEach(([c, v]) => s.put(c + r, v, c + top)); };
  if (!ld.length) blank(c3, 5, 'AEFGHI');
  ld.slice(0, 17).forEach((l, i) => ldr(c3, 5 + i, l)); await spill(ld.slice(17), 5, 6, 44, ldr);
  const vo = recent(d.r.vol), vor = (s, r, v) => { const top = s === c3 ? 27 : 6; [['A', v.org], ['E', NA(dmy(v.from))], ['F', NA(dmy(v.to))], ['G', NA(v.hrs)], ['H', v.pos]].forEach(([c, x]) => s.put(c + r, x, c + top)); };
  if (!vo.length) blank(c3, 27, 'AEFGH');
  vo.slice(0, 9).forEach((v, i) => vor(c3, 27 + i, v)); await spill(vo.slice(9), 10, 6, 29, vor);
  for (const [k, col] of [['skills', 'A'], ['recog', 'C'], ['memb', 'I']]) {
    const l = lines(f[k]); if (!l.length) l.push('N/A');
    l.slice(0, 7).forEach((t, i) => c3.put(col + (39 + i), t)); await spill(l.slice(7), 11, 4, 31, (s, r, t) => s.put(col + r, t));
  }
  for (const [k, , y, n, det] of Q) { if (f[k] === 'y') { tick(4, y); det.forEach(([dk, , ref, t]) => c4.put(ref, t === 'date' ? dmy(f[dk]) : f[dk], 'I25')); } else if (f[k] === 'n') tick(4, n); }
  [1, 2, 3].forEach(n => { c4.put('A' + (51 + n), f[`ref${n}`]); c4.put('G' + (51 + n), f[`ref${n}Addr`]); c4.put('H' + (51 + n), f[`ref${n}Tel`], 'H52'); });
  c4.put('D61', f.gid); c4.put('D62', f.gidNo); c4.put('D64', f.gidWhere);

  /* Tatlong lugar nakasulat ang tsek: cell, control, at lumang VML drawing */
  for (const n of [1, 4]) {
    const rel = await z.text(`xl/worksheets/_rels/sheet${n}.xml.rels`), at = t => [...rel.matchAll(new RegExp(`Target="\\.\\./(${t}[^"]+)"`, 'g'))].map(m => 'xl/' + m[1]);
    for (const p of at('ctrlProps/')) {
      const x = await z.text(p), ref = /fmlaLink="([^"]+)"/.exec(x)?.[1];
      if (ticks[n].includes(ref)) z.set(p, x.replace('objectType="CheckBox"', 'objectType="CheckBox" checked="Checked"'));
      if (ctry && n === 1 && /objectType="Drop"/.test(x)) z.set(p, x.replace(/ sel="\d+"/, ` sel="${ctry[0]}"`));
    }
    for (const p of at('drawings/vmlDrawing')) {
      let v = await z.text(p);
      ticks[n].forEach(r => { v = v.replace(`<x:FmlaLink>${r}</x:FmlaLink>`, m => m + '<x:Checked>1</x:Checked>'); });
      if (ctry && n === 1) v = v.replace(/<x:Sel>\d+<\/x:Sel>/, `<x:Sel>${ctry[0]}</x:Sel>`);
      z.set(p, v);
    }
  }
  for (const n in sh) z.set(`xl/worksheets/sheet${n}.xml`, sh[n].out());
  z.set('xl/styles.xml', st.out());
  return z.out();
}

/* ---------- Word ---------- */
const PARA = /<w:p(?: [^>]*)?\/>|<w:p(?: [^>]*)?>[\s\S]*?<\/w:p>/g;
const EN_MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const longDate = (s, short) => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? `${+m[3]} ${short ? EN_MON[m[2] - 1].slice(0, 3) : EN_MON[m[2] - 1]} ${m[1]}` : ''; };
/* Pinapalitan ang laman ng paragraph pero iniiwan ang paragraph at font settings */
function paraText(p, text) {
  const run = (p.match(/<w:r(?: [^>]*)?>[\s\S]*?<\/w:r>/g) || []).find(r => /<w:t[ >]/.test(r) && /<w:t[^>]*>[^<]*\S[^<]*<\/w:t>/.test(r));
  const rpr = run && /<w:rPr>[\s\S]*?<\/w:rPr>/.exec(run)?.[0] || '';
  const open = /^<w:p(?: [^>]*)?>/.exec(p)[0].replace(/ w14:(paraId|textId)="[^"]*"/g, ''), ppr = /<w:pPr>[\s\S]*?<\/w:pPr>/.exec(p)?.[0] || '';
  return `${open}${ppr}<w:r>${rpr}<w:t xml:space="preserve">${xml(text)}</w:t></w:r></w:p>`;
}
const fullName = f => [f.first, f.mid ? f.mid.trim()[0] + '.' : '', f.sur].filter(Boolean).join(' ') + (f.ext ? ', ' + f.ext : '');

async function makeWES(d, T) {
  const z = new Zip(T.wes), P = 'word/document.xml', x = await z.text(P), jobs = recent(d.r.work).filter(r => r.wes);
  const rows = x.match(/<w:tr[ >][\s\S]*?<\/w:tr>/g), tpl = rows[2], ps = tpl.match(PARA);
  const pick = re => ps.find(p => re.test(p.replace(/<[^>]+>/g, ''))), clean = p => p.replace(/ w14:(paraId|textId)="[^"]*"/g, '');
  const gap = clean(ps[1]), head = tpl.slice(0, tpl.indexOf(ps[0])), tail = tpl.slice(tpl.lastIndexOf('</w:p>') + 6);
  const bullet = pick(/Developed recruitment/), duty = pick(/Responsible for/), lab = { a: pick(/List of Accomplishments/), s: pick(/Summary of Actual/) };
  const row = w => head + [gap,
    paraText(pick(/Duration/), `Duration: ${longDate(w.from, 1)} – ${w.now ? 'Present' : longDate(w.to, 1)}`),
    paraText(pick(/Position:/), `Position: ${w.title || ''}`),
    paraText(pick(/Office\/Unit/), `Name of Office/Unit: ${w.unit || ''}`),
    paraText(pick(/Immediate/), `Immediate Supervisor: ${w.sup || ''}`),
    paraText(pick(/Agency\/Org/), `Name of Agency/Organization and Location: ${[w.agency, w.place].filter(Boolean).join(', ')}`),
    gap, clean(lab.a), ...(lines(w.acc).length ? lines(w.acc) : ['N/A']).map(t => paraText(bullet, t)),
    gap, clean(lab.s), ...lines(w.duty).map(t => paraText(duty, t)), gap].join('') + tail;
  let out = x.replace(rows[2], () => jobs.map(row).join('') || rows[2]).replace(rows[3], () => (jobs.length ? '' : rows[3]));
  const sig = out.match(PARA).find(p => /Signature over/.test(p.replace(/<[^>]+>/g, '')) && !/<w:txbxContent/.test(p));
  if (sig && d.f.sur) out = out.replace(sig, () => paraText(sig, fullName(d.f).toUpperCase()) + sig);
  z.set(P, out); return z.out();
}

async function makeLetter(d, T, c) {
  const z = new Zip(T.letter), P = 'word/document.xml', f = d.f, v = (k, b) => String(f[k] || '').trim() || `[${b}]`;
  const an = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a '), end = s => s.trim().replace(/[.\s]+$/, '');
  const now = c.today, me = c.sa ? `I am currently assigned at ${v('school', 'Name of School')}, ${v('district', 'District')}, as ${c.cur}.` : `I am currently assigned at ${v('school', 'Name of School')}, ${v('district', 'District')}, where I teach ${v('subj', 'grade level / learning area')}.`;
  const deg = v('degree', 'degree/s');
  const txt = [longDate(now), v('sds', 'FULL NAME OF THE SCHOOLS DIVISION SUPERINTENDENT').toUpperCase(), null, `Schools Division Office of ${v('div', 'Division')}`, v('sdoAddr', 'SDO Address'),
    `Thru: ${v('head', 'Name of School Head')}, ${v('headPos', 'Position')}`, `Subject: Letter of Intent for Reclassification to ${c.tgt}`, `Dear ${v('sal', 'Sir/Madam')}:`,
    `I respectfully express my intent to apply for reclassification from ${c.cur}, SG ${c.curSG}, Item No. ${v('item', 'Plantilla Item Number')}, to ${c.tgt}, SG ${c.tgtSG}, under the Expanded Career Progression System pursuant to DepEd Order No. 024, s. 2025, as amended by DepEd Order No. 034, s. 2025.`,
    `${me} I have ${v('yrs', '__')} ${f.yrs === '1' ? 'year' : 'years'} of teaching experience, and I hold ${f.degree ? an(deg) : ''}${deg} and a valid professional teacher license (RA 1080). I have completed ${v('hrs', '__')} hours of relevant training within the last five years, and I obtained a rating of ${v('rating', 'Very Satisfactory/Outstanding')} in the latest performance rating period.`,
    `I am applying for this position because ${f.why?.trim() ? end(f.why.replace(/\s+/g, ' ')) : '[state your purpose]'}.`, null, null, null, (f.sur ? fullName(f) : '[YOUR FULL NAME]').toUpperCase(), c.cur, `${v('mobile', 'Contact Number')} | ${v('email', 'DepEd E-mail Address')}`];
  let i = 0;
  z.set(P, (await z.text(P)).replace(PARA, p => { if (!/<w:t[ >]/.test(p)) return p; const t = txt[i++]; return t == null ? p : paraText(p, t); }));
  return z.out();
}

async function makeC2(d, T, c) {
  const z = new Zip(T.c2), P = 'word/document.xml', f = d.f, box = v => `Yes ( ${v === 'y' ? '/' : ' '} )   No ( ${v === 'n' ? '/' : ' '} )`;
  const map = { 'Name of Applicant': fullName(f).trim(), 'Position Applied For': c.tgt, Office: [f.school, f.div && `Schools Division Office of ${f.div}`].filter(Boolean).join(', '), 'Contact Number': f.mobile, Religion: f.religion, Ethnicity: f.ethnic };
  z.set(P, (await z.text(P)).replace(PARA, p => {
    const t = p.replace(/<[^>]+>/g, '').trim();
    for (const k in map) if (t.startsWith(k + ':') && map[k]) return p.replace(/(<w:t[^>]*>)[^<]*(<\/w:t>)/, (_, a, b) => `<w:t xml:space="preserve">${xml(k + ': ' + map[k])}${b}`);
    if (t.startsWith('Person with Disability')) return paraText(p, `Person with Disability:   ${box(f.q40b)}`);
    if (t.startsWith('Solo Parent')) return paraText(p, `Solo Parent:   ${box(f.q40c)}`);
    return p;
  }));
  return z.out();
}
const MAKE = { pds: [makePDS, 'PDS', 'xlsx'], wes: [makeWES, 'Work-Experience-Sheet', 'docx'], letter: [makeLetter, 'Letter-of-Intent', 'docx'], c2: [makeC2, 'Annex-C-2', 'docx'] };
const MIME = { xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
if (typeof module !== 'undefined') module.exports = { FORM, Q, groupsOf, review, MAKE };
