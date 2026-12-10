// Dataset generator + grading utilities (credit-weighted GPA)
const SUBJECTS = [
  { code: 'MA201',  name: 'Mathematics',          credits: 4, mean: 68, fail: 0.06 },
  { code: 'CS202',  name: 'DBMS',                 credits: 4, mean: 70, fail: 0.07 },
  { code: 'CS203',  name: 'Operating Systems',    credits: 4, mean: 62, fail: 0.40 },
  { code: 'CS204',  name: 'Computer Networks',    credits: 3, mean: 66, fail: 0.10 },
  { code: 'CS205',  name: 'Software Engineering', credits: 3, mean: 72, fail: 0.05 },
  { code: 'CS206L', name: 'AI Lab',               credits: 2, mean: 78, fail: 0.03 },
];
const GP = { O: 10, 'A+': 9, A: 8, 'B+': 7, B: 6, C: 5, P: 4, F: 0 };
const BRANCHES = {
  CSE: 'Computer Science & Engineering', IT: 'Information Technology',
  ECE: 'Electronics & Communication Engg.', EEE: 'Electrical & Electronics Engg.',
};
const BATCHES = { // admission year -> students per branch, ability shift
  2022: { counts: { CSE: 40, IT: 30, ECE: 30, EEE: 20 }, shift: 0 },
  2021: { counts: { CSE: 25, IT: 15, ECE: 15, EEE: 15 }, shift: 3 },
  2020: { counts: { CSE: 25, IT: 15, ECE: 15, EEE: 15 }, shift: -3 },
};
const FIRST = ['Aarav','Vivaan','Aditya','Sai','Arjun','Rohan','Karthik','Ishaan','Rahul','Varun','Ananya','Diya','Sneha','Priya','Meera','Kavya','Nisha','Pooja','Riya','Sanjana','Harsha','Manoj','Teja','Nikhil','Lakshmi','Divya','Bhavana','Charan','Deepak','Farhan'];
const LAST = ['Reddy','Sharma','Kumar','Rao','Naidu','Patel','Singh','Khan','Verma','Gupta','Iyer','Nair','Das','Joshi','Mehta','Chowdary','Yadav','Pillai'];

const grade = (t, ext) => (t < 40 || ext < 28) ? 'F' : t >= 90 ? 'O' : t >= 80 ? 'A+' : t >= 70 ? 'A' : t >= 60 ? 'B+' : t >= 55 ? 'B' : t >= 50 ? 'C' : 'P';
const sgpaOf = marks => +(marks.reduce((a, m) => a + m.credits * m.gp, 0) / marks.reduce((a, m) => a + m.credits, 0)).toFixed(2);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function rng(seed) { let s = seed; return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296; }

function makeMarks(totals) {
  return SUBJECTS.map((sub, i) => {
    const t = clamp(Math.round(totals[i]), 0, 100);
    const internal = clamp(Math.round(t * 0.3), 0, 30), external = clamp(t - internal, 0, 70);
    const total = internal + external, g = grade(total, external);
    return { code: sub.code, name: sub.name, credits: sub.credits, internal, external, total, grade: g, gp: GP[g], pass: g !== 'F' };
  });
}

function generate() {
  const r = rng(2024), out = [];
  for (const [year, cfg] of Object.entries(BATCHES)) {
    const yy = String(year).slice(2);
    for (const [br, n] of Object.entries(cfg.counts)) {
      for (let i = 1; i <= n; i++) {
        const ability = (r() + r() + r()) / 3;                 // bell-shaped 0..1
        const off = (ability - 0.5) * 55 + cfg.shift;
        const totals = SUBJECTS.map(s => (r() < s.fail ? 18 + r() * 20 : s.mean + off + (r() - 0.5) * 20));
        const hallTicket = `${yy}${br}${100 + i}`;
        let history = [1, 2, 3, 4, 5].map(() => +clamp(5.6 + ability * 4.2 + (r() - 0.5) * 1.2, 5, 9.9).toFixed(2));
        if (hallTicket === '22CSE104') { totals.splice(0, 6, 86, 84, 75, 94, 83, 76); history = [8.1, 8.4, 8.6, 8.7, 8.9]; } // -> SGPA 8.85
        out.push({
          hallTicket, batch: +year, branch: br, branchName: BRANCHES[br], semester: 6,
          name: `${FIRST[Math.floor(r() * FIRST.length)]} ${LAST[Math.floor(r() * LAST.length)]}`,
          marks: makeMarks(totals), history,
        });
      }
    }
  }
  return out;
}
module.exports = { SUBJECTS, GP, BRANCHES, BATCHES, generate, sgpaOf };
