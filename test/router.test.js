'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const mini = require('..');
const { startServer, stopServer, request } = require('./helpers');

test('matches route params and query', async () => {
  const app = mini();
  app.get('/users/:id', (req, res) => {
    res.json({ id: req.params.id, q: req.query.q });
  });

  const server = await startServer(app);
  const res = await request(server, { path: '/users/42?q=ok' });
  await stopServer(server);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.json(), { id: '42', q: 'ok' });
});

test('supports route middleware and next', async () => {
  const app = mini();

  function auth(req, res, next) {
    if (req.headers['x-token'] !== 'yes') {
      res.status(401).json({ error: 'nope' });
      return;
    }
    next();
  }

  app.get('/admin', auth, (req, res) => {
    res.send('ok');
  });

  const server = await startServer(app);
  const unauthorized = await request(server, { path: '/admin' });
  const authorized = await request(server, { path: '/admin', headers: { 'x-token': 'yes' } });
  await stopServer(server);

  assert.equal(unauthorized.statusCode, 401);
  assert.equal(authorized.statusCode, 200);
  assert.equal(authorized.text, 'ok');
});

test('supports nested router mounting', async () => {
  const app = mini();
  const router = mini.Router();

  router.get('/:id/books/:bookId', (req, res) => {
    res.json(req.params);
  });

  app.use('/users', router);

  const server = await startServer(app);
  const res = await request(server, { path: '/users/7/books/9' });
  await stopServer(server);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.json(), { id: '7', bookId: '9' });
});

test('returns 404 when no route matches', async () => {
  const app = mini();
  const server = await startServer(app);
  const res = await request(server, { path: '/missing' });
  await stopServer(server);

  assert.equal(res.statusCode, 404);
  assert.deepEqual(res.json(), { error: 'Not Found' });
});
