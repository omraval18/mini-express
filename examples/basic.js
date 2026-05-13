'use strict';

const mini = require('..');

const app = mini();
app.set('env', 'development');

app.use(mini.json());

app.get('/', (req, res) => {
  res.send('Hello from Mini Express');
});

app.get('/users/:id', (req, res) => {
  res.json({ id: req.params.id, query: req.query });
});

app.post('/echo', (req, res) => {
  res.status(201).json({ body: req.body });
});

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});
