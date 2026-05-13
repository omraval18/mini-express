'use strict';

const mini = require('..');

const app = mini();

function auth(req, res, next) {
  if (req.headers['x-api-key'] !== 'secret') {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  next();
}

app.get('/admin', auth, (req, res) => {
  res.json({ ok: true });
});

app.listen(3002, () => {
  console.log('Auth demo on http://localhost:3002');
});
