'use strict';

const mini = require('..');

const app = mini();
app.use(mini.json());

let todos = [
  { id: 1, title: 'Ship mini-express', done: false }
];

app.get('/todos', (req, res) => {
  res.json(todos);
});

app.get('/todos/:id', (req, res) => {
  const todo = todos.find((item) => item.id === Number(req.params.id));
  if (!todo) {
    res.status(404).json({ error: 'Todo not found' });
    return;
  }
  res.json(todo);
});

app.post('/todos', (req, res) => {
  const nextId = todos.length ? Math.max(...todos.map((t) => t.id)) + 1 : 1;
  const todo = { id: nextId, title: req.body.title || 'Untitled', done: false };
  todos.push(todo);
  res.status(201).json(todo);
});

app.put('/todos/:id', (req, res) => {
  const todo = todos.find((item) => item.id === Number(req.params.id));
  if (!todo) {
    res.status(404).json({ error: 'Todo not found' });
    return;
  }

  todo.title = req.body.title ?? todo.title;
  todo.done = req.body.done ?? todo.done;
  res.json(todo);
});

app.delete('/todos/:id', (req, res) => {
  const before = todos.length;
  todos = todos.filter((item) => item.id !== Number(req.params.id));
  if (todos.length === before) {
    res.status(404).json({ error: 'Todo not found' });
    return;
  }
  res.status(204).send('');
});

app.listen(3004, () => {
  console.log('Toy REST API running on http://localhost:3004');
});
