// Data loading, SGPA/CGPA enrichment, ranking and pre-computed analytics
const fs = require('fs'), path = require('path');
const { SUBJECTS, BATCHES, BRANCHES, generate, sgpaOf } = require('./data');
const FILE = path.join(__dirname, 'data', 'students.json');

function reseed() { fs.mkdirSync(path.dirname(FILE), { recursive: true }); fs.writeFileSync(FILE, JSON.stringify(generate())); console.log('Seeded', FILE); }
if (!fs.existsSync(FILE)) reseed();
const students = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const r2 = n => +n.toFixed(2);
const classOf = s => s.backlogs ? 'Result Withheld (Backlogs)' : s.sgpa >= 8.5 ? 'First Class with Distinction' : s.sgpa >= 7 ? 'First Class' : s.sgpa >= 6 ? 'Second Class' : 'Pass Class';

for (const s of students) {
  s.sgpa = sgpaOf(s.marks);
  s.cgpa = r2((s.history.reduce((a, b) => a + b, 0) + s.sgpa) / (s.history.length + 1));
  s.backlogs = s.marks.filter(m => !m.pass).length;
  s.creditsEarned = s.marks.filter(m => m.pass).reduce((a, m) => a + m.credits, 0);
  s.result = s.backlogs ? 'FAIL' : 'PASS';
  s.class = classOf(s);
}
const cmp = (a, b) => b.sgpa - a.sgpa || b.creditsEarned - a.creditsEarned || b.cgpa - a.cgpa;
for (const b of Object.keys(BATCHES)) for (const br of Object.keys(BRANCHES)) {
  const g = students.filter(s => s.batch == b && s.branch === br).sort(cmp);
  g.forEach((s, i) => { s.branchRank = i + 1; s.branchSize = g.length; });
}

const cache = new Map();
const BINS = ['9-10', '8-9', '7-8', '6-7', '5-6', '<5'];
const binOf = c => c >= 9 ? 0 : c >= 8 ? 1 : c >= 7 ? 2 : c >= 6 ? 3 : c >= 5 ? 4 : 5;
const label = d => d < 20 ? 'Easy' : d < 30 ? 'Moderate' : d < 40 ? 'Hard' : 'Very Hard';

function analytics(batch, branch = 'ALL') {
  const key = batch + '|' + branch;
  if (cache.has(key)) return cache.get(key);
  const list = students.filter(s => s.batch == batch && (branch === 'ALL' || s.branch === branch));
  const n = list.length || 1;
  const subjects = SUBJECTS.map((sub, i) => {
    const ms = list.map(s => s.marks[i]), passed = ms.filter(m => m.pass).length;
    const avg = ms.reduce((a, m) => a + m.total, 0) / n, failRate = 1 - passed / n;
    const difficulty = r2(100 * (0.6 * failRate + 0.4 * (1 - avg / 100)));
    return { code: sub.code, name: sub.name, credits: sub.credits, passed, failed: list.length - passed, passRate: r2(100 * passed / n), avg: r2(avg), difficulty, level: label(difficulty) };
  });
  const gradeDist = {}; ['O', 'A+', 'A', 'B+', 'B', 'C', 'P', 'F'].forEach(g => gradeDist[g] = 0);
  list.forEach(s => s.marks.forEach(m => gradeDist[m.grade]++));
  const cgpaBins = BINS.map(b => ({ range: b, count: 0 })); list.forEach(s => cgpaBins[binOf(s.cgpa)].count++);
  const cleared = list.filter(s => !s.backlogs).length;
  const summary = {
    students: list.length, passPercent: r2(100 * cleared / n),
    avgSgpa: r2(list.reduce((a, s) => a + s.sgpa, 0) / n), avgCgpa: r2(list.reduce((a, s) => a + s.cgpa, 0) / n),
    distinctions: list.filter(s => s.class.includes('Distinction')).length,
    toughest: [...subjects].sort((a, b) => a.passRate - b.passRate)[0],
  };
  const res = { batch: +batch, branch, summary, subjects, gradeDist, cgpaBins };
  cache.set(key, res); return res;
}
const toppers = (batch, branch = 'ALL', n = 10) => students
  .filter(s => s.batch == batch && !s.backlogs && (branch === 'ALL' || s.branch === branch))
  .sort(cmp).slice(0, n)
  .map(s => ({ hallTicket: s.hallTicket, name: s.name, branch: s.branch, sgpa: s.sgpa, cgpa: s.cgpa, credits: s.creditsEarned }));
const compare = () => Object.keys(BATCHES).sort().map(b => { const a = analytics(b); return { batch: +b, ...a.summary, toughest: a.summary.toughest.name }; });
const FEE = 1000;
function reeval(ht, codes) {
  const s = students.find(x => x.hallTicket === ht); if (!s) return null;
  const picked = s.marks.filter(m => codes.includes(m.code));
  return { hallTicket: ht, papers: picked.map(m => ({ code: m.code, name: m.name, fee: FEE })), perPaper: FEE, total: picked.length * FEE, currency: 'INR' };
}
module.exports = { students, analytics, toppers, compare, reeval, reseed, SUBJECTS, BATCHES, BRANCHES };
