'use strict';

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function compilePath(path) {
  if (!path || path === '/') {
    return { regex: /^\/?(?=\/|$)/, keys: [] };
  }

  const parts = path.split('/').filter(Boolean);
  const keys = [];

  const pattern = parts
    .map((part) => {
      if (!part.startsWith(':')) return escapeRegex(part);

      const key = part.slice(1);
      if (key.endsWith('*')) {
        keys.push(key.slice(0, -1));
        return '(.+)';
      }

      keys.push(key);
      return '([^/]+)';
    })
    .join('/');

  return {
    regex: new RegExp(`^/${pattern}(?=/|$)`),
    keys
  };
}

class Layer {
  constructor(path, handler, options = {}) {
    this.path = path || '/';
    this.handler = handler;
    this.method = options.method;
    this.isRoute = Boolean(options.isRoute);
    this.keys = [];

    const compiled = compilePath(this.path);
    this.regex = compiled.regex;
    this.keys = compiled.keys;
  }

  match(pathname) {
    const match = this.regex.exec(pathname);
    if (!match) return null;

    const params = {};
    for (let i = 0; i < this.keys.length; i += 1) {
      params[this.keys[i]] = decodeURIComponent(match[i + 1]);
    }

    return {
      params,
      matchedPath: match[0] || '/'
    };
  }

  handle(req, res, next, err) {
    try {
      if (err) {
        if (this.handler.length === 4) {
          const out = this.handler(err, req, res, next);
          if (out && typeof out.then === 'function') out.catch(next);
          return;
        }
        next(err);
        return;
      }

      if (this.handler.length === 4) {
        next();
        return;
      }

      const out = this.handler(req, res, next);
      if (out && typeof out.then === 'function') out.catch(next);
    } catch (caught) {
      next(caught);
    }
  }
}

module.exports = Layer;
