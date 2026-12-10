const express = require('express'), path = require('path');
const L = require('./logic');
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/meta', (_, res) => res.json({ batches: Object.keys(L.BATCHES).map(Number).sort((a, b) => b - a), branches: L.BRANCHES, subjects: L.SUBJECTS }));
app.get('/api/search', (req, res) => {
  const q = String(req.query.q || '').trim().toUpperCase();
  res.json(q.length < 2 ? [] : L.students.filter(s => s.hallTicket.includes(q)).slice(0, 8).map(s => ({ hallTicket: s.hallTicket, name: s.name, branch: s.branch })));
});
app.get('/api/student/:ht', (req, res) => {
  const s = L.students.find(x => x.hallTicket === req.params.ht.trim().toUpperCase());
  s ? res.json(s) : res.status(404).json({ error: `No result found for hall ticket "${req.params.ht}". Check the number and try again.` });
});
app.get('/api/analytics', (req, res) => res.json(L.analytics(req.query.batch || 2022, req.query.branch || 'ALL')));
app.get('/api/toppers', (req, res) => res.json(L.toppers(req.query.batch || 2022, req.query.branch || 'ALL', +req.query.n || 10)));
app.get('/api/compare', (_, res) => res.json(L.compare()));
app.post('/api/reeval', (req, res) => {
  const { hallTicket, subjects } = req.body || {};
  const out = Array.isArray(subjects) && L.reeval(String(hallTicket).toUpperCase(), subjects);
  out ? res.json(out) : res.status(400).json({ error: 'Invalid hall ticket or subjects.' });
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`MarkMirror running → http://localhost:${PORT}`));
