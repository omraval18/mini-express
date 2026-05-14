'use strict';

const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');

const mini = require('..');
const { buildFileRoutes } = require('../src/file-routes');
const { startServer, stopServer, request } = require('./helpers');

const apiDir = path.join(__dirname, 'fixtures/api');

test('buildFileRoutes compiles next-like files into HTTP routes', () => {
  const routes = buildFileRoutes(apiDir, { basePath: '/api' });
  const signature = routes.map((route) => `${route.method} ${route.path}`).sort();

  assert.deepEqual(signature, [
    'GET /api',
    'GET /api/docs/:slug*',
    'GET /api/users/:id',
    'PATCH /api/posts/:id'
  ]);
});

test('app.useFileRoutes serves file-based API handlers', async () => {
  const app = mini();
  app.useFileRoutes(apiDir, { basePath: '/api' });

  const server = await startServer(app);

  const root = await request(server, { path: '/api/' });
  const user = await request(server, { path: '/api/users/42' });
  const postPatch = await request(server, { method: 'PATCH', path: '/api/posts/15' });
  const docs = await request(server, { path: '/api/docs/guides/getting-started' });

  await stopServer(server);

  assert.equal(root.statusCode, 200);
  assert.deepEqual(root.json(), { route: 'root' });

  assert.equal(user.statusCode, 200);
  assert.deepEqual(user.json(), { id: '42' });

  assert.equal(postPatch.statusCode, 200);
  assert.deepEqual(postPatch.json(), { postId: '15', ok: true });

  assert.equal(docs.statusCode, 200);
  assert.deepEqual(docs.json(), { slug: 'guides/getting-started' });
});

test('mini.fileRoutes mounts as middleware router', async () => {
  const app = mini();
  app.use('/api', mini.fileRoutes(apiDir));

  const server = await startServer(app);
  const res = await request(server, { path: '/api/users/77' });
  await stopServer(server);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.json(), { id: '77' });
});
