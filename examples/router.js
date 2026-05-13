'use strict';

const mini = require('..');

const app = mini();
const users = mini.Router();

users.get('/:id', (req, res) => {
  res.json({ userId: req.params.id });
});

users.get('/:id/books/:bookId', (req, res) => {
  res.json({ userId: req.params.id, bookId: req.params.bookId });
});

app.use('/users', users);

app.listen(3001, () => {
  console.log('Router demo on http://localhost:3001');
});
