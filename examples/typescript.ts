import mini = require('..');

const app = mini();

app.use(mini.json());

app.get('/users/:id', (req, res) => {
  res.json({ id: req.params.id, q: req.query.q });
});

app.listen(3003, () => {
  console.log('TypeScript demo on http://localhost:3003');
});
