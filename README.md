# mini-express

A lightweight Express-compatible framework built from scratch with Node.js core modules.

## Features

- `app.listen(port, cb)` over Node `http`
- Routing: `get`, `post`, `put`, `patch`, `delete`
- Middleware system with `app.use(...)` and `next()`
- Route-specific middleware (`app.get('/admin', auth, handler)`)
- Dynamic route params (`/users/:id/books/:bookId`)
- Request helpers: `req.params`, `req.query`, `req.body`
- Response helpers: `res.status`, `res.send`, `res.json`, `res.redirect`
- Async handler support with automatic promise rejection forwarding
- Centralized error middleware
- Nested routers (`mini.Router()` + `app.use('/prefix', router)`)
- Static file middleware (`mini.static(dir)`)
- JSON body parser (`mini.json()`)
- Built-in 404 JSON response
- TypeScript declarations (`index.d.ts`)

## Install

```bash
npm install
```

## Quick start

```js
const mini = require('./index');

const app = mini();

app.use(mini.json());

app.get('/', (req, res) => {
  res.send('Hello from Mini Express');
});

app.get('/users/:id', (req, res) => {
  res.json({ id: req.params.id });
});

app.listen(3000, () => {
  console.log('http://localhost:3000');
});
```

## Router example

```js
const mini = require('./index');
const app = mini();
const router = mini.Router();

router.get('/:id', (req, res) => {
  res.json({ id: req.params.id });
});

app.use('/users', router);
```

## Settings

```js
app.set('env', 'development');
console.log(app.getSetting('env'));
```

## Scripts

- `npm test` - run unit tests
- `npm run typecheck` - verify TypeScript usage
- `npm start` - run `examples/basic.js`

## Examples

- `examples/basic.js`
- `examples/router.js`
- `examples/auth.js`
- `examples/typescript.ts`

## Notes

This project intentionally keeps implementation simple and readable while following good structure and naming conventions.
