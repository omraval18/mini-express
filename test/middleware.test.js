'use strict';

const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');

const mini = require('..');
const { startServer, stopServer, request } = require('./helpers');

test('parses json body with mini.json middleware', async () => {
  const app = mini();
  app.use(mini.json());

  app.post('/echo', (req, res) => {
    res.status(201).json(req.body);
  });

  const server = await startServer(app);
  const res = await request(server, {
    method: 'POST',
    path: '/echo',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ok: true })
  });
  await stopServer(server);

  assert.equal(res.statusCode, 201);
  assert.deepEqual(res.json(), { ok: true });
});

test('handles async errors with error middleware', async () => {
  const app = mini();

  app.get('/boom', async () => {
    throw new Error('broken');
  });

  app.use((err, req, res, next) => {
    res.status(500).json({ message: err.message });
  });

  const server = await startServer(app);
  const res = await request(server, { path: '/boom' });
  await stopServer(server);

  assert.equal(res.statusCode, 500);
  assert.deepEqual(res.json(), { message: 'broken' });
});

test('serves static files', async () => {
  const app = mini();
  app.use('/public', mini.static(path.join(__dirname, 'fixtures/public')));

  const server = await startServer(app);
  const res = await request(server, { path: '/public/hello.txt' });
  await stopServer(server);

  assert.equal(res.statusCode, 200);
  assert.equal(res.text.trim(), 'hello static');
});

test('supports response redirect helper', async () => {
  const app = mini();
  app.get('/old', (req, res) => res.redirect('/new'));

  const server = await startServer(app);
  const res = await request(server, { path: '/old' });
  await stopServer(server);

  assert.equal(res.statusCode, 302);
  assert.equal(res.headers.location, '/new');
});
