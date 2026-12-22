/* Lahat ng rules at standards ng app. Kapag may bagong DepEd Order, dito lang mag-e-edit.
   Pinagkunan: DO 019 s.2025 (QS), DO 024 s.2025 (ECP guidelines), DO 034 s.2025 (amendments),
   DepEd ECP FAQs, at CSC Guide to Filling Out the PDS (Revised 2026). */

const POS = {
  T1: { n: 'Teacher I', sg: 11, line: 'CT', stage: 1 },
  T2: { n: 'Teacher II', sg: 12, line: 'CT', stage: 1 },
  T3: { n: 'Teacher III', sg: 13, line: 'CT', stage: 1 },
  T4: { n: 'Teacher IV', sg: 14, line: 'CT', stage: 2 },
  T5: { n: 'Teacher V', sg: 15, line: 'CT', stage: 2 },
  T6: { n: 'Teacher VI', sg: 16, line: 'CT', stage: 2 },
  T7: { n: 'Teacher VII', sg: 17, line: 'CT', stage: 2 },
  M1: { n: 'Master Teacher I', sg: 18, line: 'CT', stage: 3 },
  M2: { n: 'Master Teacher II', sg: 19, line: 'CT', stage: 3 },
  M3: { n: 'Master Teacher III', sg: 20, line: 'CT', stage: 4 },
  M4: { n: 'Master Teacher IV', sg: 21, line: 'CT', stage: 4 },
  M5: { n: 'Master Teacher V', sg: 22, line: 'CT', stage: 4 },
  P1: { n: 'School Principal I', sg: 19, line: 'SA', stage: 2 },
  P2: { n: 'School Principal II', sg: 20, line: 'SA', stage: 2 },
  P3: { n: 'School Principal III', sg: 21, line: 'SA', stage: 3 },
  P4: { n: 'School Principal IV', sg: 22, line: 'SA', stage: 4 },
  /* Mga lumang titulo: puwedeng "current position" lang */
  H1: { n: 'Head Teacher I', sg: 14, line: 'OLD', eq: 'Teacher IV' },
  H2: { n: 'Head Teacher II', sg: 15, line: 'OLD', eq: 'Teacher V' },
  H3: { n: 'Head Teacher III', sg: 16, line: 'OLD', eq: 'Teacher VI' },
  H4: { n: 'Head Teacher IV', sg: 17, line: 'OLD', eq: 'Teacher VII' },
  H5: { n: 'Head Teacher V', sg: 18, line: 'OLD', eq: 'Master Teacher I' },
  H6: { n: 'Head Teacher VI', sg: 19, line: 'OLD', eq: 'School Principal I or Master Teacher II' },
  A1: { n: 'Assistant School Principal I', sg: 18, line: 'OLD', eq: 'Master Teacher I' },
  A2: { n: 'Assistant School Principal II', sg: 19, line: 'OLD', eq: 'School Principal I or Master Teacher II' },
  A3: { n: 'Assistant School Principal III', sg: 20, line: 'OLD', eq: 'School Principal II or Master Teacher III' }
};

const STAGES = {
  1: 'Beginning towards Proficient',
  2: 'Proficient',
  3: 'Highly Proficient',
  4: 'Distinguished'
};

const EDU = {
  bach: "Bachelor's degree in Education; or Bachelor's degree in a relevant subject or learning area with at least 18 professional units in Education",
  mast: "Master's degree in Education, Educational Leadership, or Educational Management; or in a relevant subject or learning area",
  prin: u => `Master's degree in Education, Educational Management, or Educational Leadership; or Master's degree in a relevant learning area with at least ${u} units in Management`,
  shsBach: u => `Bachelor's degree with a major in the relevant strand/subject and 18 professional units in Education; or any Bachelor's degree with at least ${u} and 18 professional units in Education`,
  shsMast: "Master's degree in the relevant strand/subject and 18 professional units in Education"
};
const FOCUS = 'Curriculum, Pedagogy, or Subject Specialization';
const FOCUS_IS = 'Curriculum, Pedagogy, Subject Specialization, or Instructional Supervision';
const FOCUS_SH = 'Curriculum, Pedagogy, School Management and Operations, or Instructional Leadership';

/* yrs = taon ng pagtuturo; sup = dagdag na taon; hrs = training; is = Instructional Supervision hours; neap = career stage ng NEAP alternative */
const QS = {
  T1: { edu: 'bach', yrs: 0, sup: 0, hrs: 0, is: 0, shs: '15 units of specialization in the relevant strand/subject' },
  T2: { edu: 'bach', yrs: 1, sup: 0, hrs: 8, is: 0, focus: FOCUS, shs: "6 units towards a Master's degree in the relevant strand/subject" },
  T3: { edu: 'bach', yrs: 2, sup: 0, hrs: 16, is: 0, focus: FOCUS, shs: "12 units towards a Master's degree in the relevant strand/subject" },
  T4: { edu: 'bach', yrs: 3, sup: 0, hrs: 16, is: 0, focus: FOCUS, neap: 'II (Proficient)', shs: "18 units towards a Master's degree in the relevant strand/subject" },
  T5: { edu: 'bach', yrs: 3, sup: 0, hrs: 24, is: 0, focus: FOCUS, neap: 'II (Proficient)', shs: "24 units towards a Master's degree in the relevant strand/subject" },
  T6: { edu: 'bach', yrs: 4, sup: 0, hrs: 24, is: 0, focus: FOCUS_IS, neap: 'II (Proficient)', shs: "30 units towards a Master's degree in the relevant strand/subject" },
  T7: { edu: 'bach', yrs: 4, sup: 0, hrs: 32, is: 0, focus: FOCUS_IS, neap: 'II (Proficient)', shs: "36 units towards a Master's degree in the relevant strand/subject" },
  M1: { edu: 'mast', yrs: 5, sup: 0, hrs: 24, is: 8, focus: FOCUS, neap: 'III (Highly Proficient)' },
  M2: { edu: 'mast', yrs: 5, sup: 1, hrs: 24, is: 8, focus: FOCUS, neap: 'III (Highly Proficient)' },
  M3: { edu: 'mast', yrs: 5, sup: 2, hrs: 24, is: 8, focus: FOCUS, neap: 'IV (Distinguished)' },
  M4: { edu: 'mast', yrs: 5, sup: 3, hrs: 24, is: 16, focus: FOCUS, neap: 'IV (Distinguished)' },
  M5: { edu: 'mast', yrs: 5, sup: 4, hrs: 24, is: 16, focus: FOCUS, neap: 'IV (Distinguished)' },
  P1: { edu: 'prin', mgmt: 9, yrs: 5, sup: 1, hrs: 32, is: 0, focus: FOCUS_SH },
  P2: { edu: 'prin', mgmt: 12, yrs: 5, sup: 2, hrs: 32, is: 0, focus: FOCUS_SH },
  P3: { edu: 'prin', mgmt: 15, yrs: 5, sup: 3, hrs: 40, is: 0, focus: FOCUS_SH },
  P4: { edu: 'prin', mgmt: 18, yrs: 5, sup: 4, hrs: 40, is: 0, focus: FOCUS_SH }
};

/* DO 024 s.2025, Enclosure 2, Section 14(a) */
const PERF = {
  T2: ['At least 6 Proficient COI, Very Satisfactory', 'At least 4 Proficient NCOI, Very Satisfactory'],
  T3: ['At least 12 Proficient COI, Very Satisfactory', 'At least 8 Proficient NCOI, Very Satisfactory'],
  T4: ['21 Proficient COI, Very Satisfactory', '16 Proficient NCOI, Very Satisfactory'],
  T5: ['At least 6 Proficient COI, Outstanding', 'At least 4 Proficient NCOI, Outstanding'],
  T6: ['At least 12 Proficient COI, Outstanding', 'At least 4 Proficient NCOI, Very Satisfactory, and 4 Outstanding'],
  T7: ['At least 18 Proficient COI, Outstanding', 'At least 6 Proficient NCOI, Very Satisfactory, and 6 Outstanding'],
  M1: ['21 Proficient COI, Outstanding', '8 Proficient NCOI, Very Satisfactory, and 8 Outstanding'],
  M2: ['At least 10 Highly Proficient COI, Outstanding', 'At least 5 Highly Proficient NCOI, Very Satisfactory, and 5 Outstanding'],
  M3: ['21 Highly Proficient COI, Outstanding', '8 Highly Proficient NCOI, Very Satisfactory, and 8 Outstanding'],
  M4: ['At least 10 Distinguished COI, Outstanding', 'At least 5 Distinguished NCOI, Very Satisfactory, and 5 Outstanding'],
  M5: ['21 Distinguished COI, Outstanding', '8 Distinguished NCOI, Very Satisfactory, and 8 Outstanding']
};
const ENTRY = { 2: 'T4', 3: 'M1', 4: 'M3' };

const POINTS = {
  CT: [['Education', 10], ['Training', 10], ['Experience', 10], ['Performance', 30], ['Classroom observation (COI)', 25], ['Portfolio and interview (NCOI)', 15]],
  SA: [['Education', 10], ['Training', 10], ['Experience', 10], ['Performance', 25], ['Outstanding accomplishments', 10], ['Application of education', 10], ['Application of L&D', 10], ['Written exam and interview', 15]]
};

/* who: CT, SA, o both; opt = kung applicable lang */
const DOCS = [
  { id: 'form', t: 'Reclassification Form', who: 'both', how: 'RFTP for teaching positions, RFSPP for School Principal. The HRMO fills in the QS part.', form: true },
  { id: 'loi', t: 'Letter of intent', who: 'both', how: 'Addressed to the Schools Division Superintendent. State your purpose and the position you are applying for.', f: ['Letter-of-Intent-TEMPLATE.docx'] },
  { id: 'pds', t: 'Personal Data Sheet (CS Form 212)', who: 'both', how: 'Use the official CSC Excel file. Write N/A where there is no answer, then sign and date every page.', f: ['PDS-CS-Form-212-Revised-2026-BLANK.xlsx', 'PDS-CS-Form-212-Revised-2026-SAMPLE.xlsx'] },
  { id: 'wes', t: 'Work Experience Sheet', who: 'both', how: 'Attached to the PDS. List only work relevant to the position, most recent first.', f: ['Work-Experience-Sheet-CSC-Annex-H-2.docx'] },
  { id: 'prc', t: 'PRC license or ID', who: 'both', how: 'Photocopy. Make sure it stays valid until the process ends.' },
  { id: 'tor', t: 'TOR and diploma', who: 'both', how: 'Photocopy of the Special Order, TOR, and diploma, including graduate units or degrees if any.' },
  { id: 'sr', t: 'Service record', who: 'both', how: 'Signed photocopy. Ask HR or Records for an updated copy.' },
  { id: 'appt', t: 'Latest appointment', who: 'both', how: 'Photocopy of your most recent appointment.' },
  { id: 'trn', t: 'Training certificates', who: 'both', how: 'NEAP-accredited or relevant training from the last 5 years. Arrange by date and write the total hours.' },
  { id: 'ipcrf', t: 'IPCRF or performance ratings', who: 'CT', how: 'Up to 3 rating periods, Very Satisfactory or higher. The latest must cover one full year in your current position.' },
  { id: 'opcrf', t: 'Performance rating (OPCRF or IPCRF)', who: 'SA', how: 'Very Satisfactory or higher in the last rating period, covering one full year in your current position.' },
  { id: 'cor', t: 'Certificate of Rating in the school head assessment', who: 'SA', how: "NQESH, Principal's Test, or equivalent. Not needed if you are already a School Principal." },
  { id: 'c2', t: 'Checklist of Requirements and Omnibus Sworn Statement', who: 'both', how: 'Annex C-2, including the Data Privacy Consent. Must be sworn before an authorized officer.', f: ['Annex-C-2-Checklist-Omnibus-Sworn-Statement-EDITABLE.docx', 'Annex-C-2-Checklist-OFFICIAL.pdf'] },
  { id: 'port', t: 'PPST portfolio for NCOI', who: 'CT', extra: true, how: 'Use MOVs from the RPMS-PPST or PMES of the last 3 rating periods, such as lesson plans, assessments, and LAC documents. An indicator without an MOV scores zero.' },
  { id: 'mov', t: 'MOVs for School Principal', who: 'SA', extra: true, how: 'Proof of outstanding accomplishments, application of education, and application of L&D since your last appointment.' },
  { id: 'tesda', t: 'TESDA NC II or TMC', who: 'CT', opt: true, how: 'Only for SHS applicants in the TVL track.' },
  { id: 'comp', t: 'Certificate of Competency Level', who: 'both', opt: true, how: 'Once the Teacher Education Council has a recognition system in place.' }
];

const STEPS = [
  { id: 'call', t: 'Call for Applications released', d: 'The SDO issues a memorandum no later than June 30.' },
  { id: 'submit', t: 'Complete documents submitted', d: 'To the HRMO, through the Records Unit. Nothing can be added after the deadline.' },
  { id: 'ier', t: 'Initial evaluation', d: 'The HRMO checks your QS and performance. Wait for the notice and application code.' },
  { id: 'assess', t: 'Comparative assessment', d: 'Teaching: classroom observation, portfolio, and interview. Principal: MOVs, written exam, and interview.' },
  { id: 'career', t: 'CAReER posted', d: 'Ranking results, posted for at least 10 days. Teaching needs 50 points; principals have no cut-off.' },
  { id: 'dbm', t: 'Submitted to DBM', d: 'The Regional Office submits it no later than November 30.' },
  { id: 'appoint', t: 'Appointment issued', d: 'After the NOSCA, no later than March 30 of the following year.' }
];

const FILES = [
  { g: 'Forms you fill in', items: [
    ['PDS-CS-Form-212-Revised-2026-BLANK.xlsx', 'Personal Data Sheet, blank', 'Official CSC Excel file, Revised 2026. Unmodified.', 'Excel'],
    ['PDS-CS-Form-212-Revised-2026-SAMPLE.xlsx', 'Personal Data Sheet, with sample answers', 'Made-up name and details. For reference only, do not submit.', 'Excel'],
    ['Work-Experience-Sheet-CSC-Annex-H-2.docx', 'Work Experience Sheet', 'Official CSC Word file. Replace the example text.', 'Word'],
    ['Letter-of-Intent-TEMPLATE.docx', 'Letter of intent', 'Replace everything in [brackets]. Arial 11, A4, 1-inch margins.', 'Word'],
    ['Annex-C-2-Checklist-Omnibus-Sworn-Statement-EDITABLE.docx', 'Checklist and Omnibus Sworn Statement', 'Retyped from Annex C-2 of DO 024 so you can edit it.', 'Word']
  ]},
  { g: 'Official DepEd forms to print', items: [
    ['RFTP-Teacher-II-to-VII-OFFICIAL.pdf', 'RFTP for Teacher II to VII', '4 pages from DO 024 s. 2025', 'PDF'],
    ['RFTP-Master-Teacher-I-to-III-OFFICIAL.pdf', 'RFTP for Master Teacher I to III', '4 pages from DO 024 s. 2025', 'PDF'],
    ['RFTP-Master-Teacher-IV-to-V-OFFICIAL.pdf', 'RFTP for Master Teacher IV and V', '4 pages from DO 024 s. 2025', 'PDF'],
    ['RFSPP-School-Principal-OFFICIAL.pdf', 'RFSPP for School Principal', '2 pages from DO 024 s. 2025', 'PDF'],
    ['Annex-C-2-Checklist-OFFICIAL.pdf', 'Annex C-2, original layout', 'For comparison with the editable version', 'PDF']
  ]}
];
function formFor(t) {
  if (t[0] === 'P') return 'RFSPP-School-Principal-OFFICIAL.pdf';
  if (t === 'M4' || t === 'M5') return 'RFTP-Master-Teacher-IV-to-V-OFFICIAL.pdf';
  if (t[0] === 'M') return 'RFTP-Master-Teacher-I-to-III-OFFICIAL.pdf';
  return 'RFTP-Teacher-II-to-VII-OFFICIAL.pdf';
}

/* ---------- Eligibility rules ---------- */
const TRANSITION_END = new Date(2028, 1, 24, 23, 59, 59);

/* Ibinabalik: { s: 'yes' | 'cond' | 'no', why: [..] } */
function checkMove(from, to, today = new Date()) {
  const a = POS[from], b = POS[to], up = b.sg - a.sg, why = [];
  const inTransition = today <= TRANSITION_END;
  if (from === to) return { s: 'no', why: ['This is already your current position.'] };

  if (a.line === 'OLD') {
    if (up < 0) return { s: 'no', why: [`SG ${b.sg} is lower than your SG ${a.sg}, so this is not a promotion.`] };
    if (up === 0) return { s: 'cond', why: [`This is the same salary grade. The process is retitling, not promotion. ${a.n} is equivalent to ${a.eq}.`, 'You still have to meet the QS of the position.'] };
    if (up > 3) {
      if (to === 'P1' && inTransition) return { s: 'cond', why: [`The jump is over 3 salary grades (${up}). Head Teachers have priority for School Principal I until February 24, 2028, but this needs an exemption and justification. Confirm with your HRMO first.`] };
      return { s: 'no', why: [`The jump is over 3 salary grades (${up}). You can go up to SG ${a.sg + 3} only.`] };
    }
    if (b.line === 'SA') {
      if (to === 'P1' && inTransition) return { s: 'yes', why: ['Until February 24, 2028, you can go straight to School Principal I without passing through Master Teacher I.', "You must have passed the NQESH, Principal's Test, or equivalent."] };
      return { s: 'cond', why: ['Within the salary grade limit, but DO 024 is unclear on whether School Principal I can be skipped. Confirm with your HRMO.', 'A first appointment as principal requires the school head assessment.'] };
    }
    return { s: 'cond', why: ['Within the salary grade limit.', 'You will go through COI and NCOI assessment because your IPCRF is not PPST-based. Teacher IV and up needs a Very Satisfactory rating in the last 3 years.'] };
  }

  if (a.line !== b.line) {
    if (up < 0) return { s: 'no', why: [`SG ${b.sg} is lower than your SG ${a.sg}, so this is not a promotion.`] };
    if (up > 3) why.push(`The jump is over 3 salary grades (${up}).`);
    if (a.line === 'CT' && a.sg < 18) why.push('You can choose the School Administration line only once you reach Master Teacher I.');
    if (why.length) return { s: 'no', why };
    why.push('You will switch career lines. This is allowed only once.');
    if (a.line === 'CT') {
      why.push("A first appointment as principal requires passing the NQESH, Principal's Test, or equivalent.");
      if (b.stage > 2) { why.push('This skips PPSSH Career Stage II (School Principal I and II), which DO 024 does not allow. The rule was reportedly suspended for principals in FY 2026, so ask your HRMO.'); return { s: 'cond', why }; }
    } else {
      why.push('You will go through COI and NCOI assessment, and need a Very Satisfactory rating in the last 3 years.');
      return { s: 'cond', why };
    }
    if (up === 0) { why.push('This is the same salary grade, so it is a transfer and not a promotion.'); return { s: 'cond', why }; }
    return { s: 'yes', why };
  }

  if (up < 0) return { s: 'no', why: [`${b.n} is lower than your current position.`] };
  if (up > 3) why.push(`The jump is over 3 salary grades (${up}). You can go up to SG ${a.sg + 3} only.`);
  const skip = b.stage - a.stage > 1;
  if (skip && a.line === 'CT') why.push(`This skips a career stage. Go through ${STAGES[a.stage + 1]} (${a.stage === 1 ? 'Teacher IV to VII' : 'Master Teacher I or II'}) first.`);
  if (why.length) return { s: 'no', why };
  if (skip) return { s: 'cond', why: ['Within 3 salary grades, but it skips a career stage, which DO 024 does not allow. The rule was reportedly suspended for principals in FY 2026, so ask your HRMO.'] };
  why.push(`${up} salary grade${up === 1 ? '' : 's'} up, within the limit of 3.`);
  if (b.stage > a.stage) why.push(`You move up to the next career stage: ${STAGES[b.stage]}.`);
  else why.push('You stay in the same career stage.');
  if (a.line === 'SA') why[why.length - 1] = b.stage > a.stage ? 'You move up to the next PPSSH career stage.' : 'You stay in the same PPSSH career stage.';
  if (to === 'M4' || to === 'M5') why.push('Your IPCRF must cover Distinguished indicators. These came into use only in SY 2025-2026.');
  return { s: 'yes', why };
}

/* Pinakamaikling daan gamit ang mga lipat na "yes" */
function findPath(from, to) {
  const q = [[from]], seen = new Set([from]);
  while (q.length) {
    const p = q.shift(), last = p[p.length - 1];
    if (last === to) return p;
    for (const k of Object.keys(POS)) {
      if (POS[k].line === 'OLD' || seen.has(k)) continue;
      if (checkMove(last, k).s === 'yes') { seen.add(k); q.push([...p, k]); }
    }
  }
  return null;
}

/* Paghahambing ng sariling detalye sa QS. Bawat resulta: ok = true | false | null (wala pang sagot) */
const yr = n => `${n} more year${n === 1 ? '' : 's'}`; function checkQS(to, p, from) {
  const q = QS[to], out = [], num = v => (v === '' || v == null ? null : Number(v));
  const add = (k, ok, gap) => out.push({ k, ok, gap });
  if (!p.edu) add('Education', null);
  else if (q.edu === 'bach') add('Education', true);
  else if (q.edu === 'mast') add('Education', p.edu !== 'bach', "You need a Master's degree.");
  else if (p.edu === 'bach') add('Education', false, "You need a Master's degree.");
  else if (p.edu === 'mastEd') add('Education', true);
  else { const m = num(p.mgmt); add('Education', m === null ? null : m >= q.mgmt, `You need ${q.mgmt - m} more units in Management.`); }

  const y = num(p.yrs), s = num(p.sup);
  const supName = to[0] === 'P' ? 'school management' : 'instructional supervision';
  if (y === null || (q.sup && s === null)) add('Experience', y !== null && y < q.yrs ? false : null, `You need ${yr(q.yrs - y)} of teaching.`);
  else { const g = []; if (y < q.yrs) g.push(`${yr(q.yrs - y)} of teaching`); if (s < q.sup) g.push(`${yr(q.sup - s)} of ${supName}`); add('Experience', !g.length, `You need ${g.join(' and ')}.`); }

  const h = num(p.hrs), i = num(p.ish);
  if (!q.hrs || (q.neap && p.neap)) add('Training', true);
  else if (h === null || (q.is && i === null)) add('Training', h !== null && h < q.hrs ? false : null, `You need ${q.hrs - h} more hours of training.`);
  else { const g = []; if (h < q.hrs) g.push(`${q.hrs - h} more hours of training`); if (i < q.is) g.push(`${q.is - i} more hours in Instructional Supervision`); add('Training', !g.length, `You need ${g.join(' and ')}.`); }

  add('Eligibility', p.let ? p.let === 'y' : null, 'You need a valid RA 1080 (Teacher).');
  add('Performance', p.vs ? p.vs === 'y' : null, 'You need Very Satisfactory or higher for one full year in your current position.');
  if (to[0] === 'P' && POS[from].line !== 'SA') add('School head assessment', p.nq ? p.nq === 'y' : null, "You must pass the NQESH, Principal's Test, or equivalent.");
  return out;
}

if (typeof module !== 'undefined') module.exports = { POS, QS, PERF, POINTS, DOCS, FILES, checkMove, findPath, checkQS, formFor };
