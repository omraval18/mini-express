'use strict';

const Layer = require('./layer');
const Route = require('./route');

const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

class Router {
  constructor() {
    this.stack = [];
  }

  use(path, ...handlers) {
    let mountPath = '/';
    let fns = handlers;

    if (typeof path === 'function' || (path && typeof path.handle === 'function')) {
      mountPath = '/';
      fns = [path, ...handlers];
    } else {
      mountPath = path || '/';
    }

    fns.forEach((handler) => {
      if (!handler) return;
      if (typeof handler === 'function') {
        this.stack.push(new Layer(mountPath, handler));
        return;
      }
      if (typeof handler.handle === 'function') {
        this.stack.push(new Layer(mountPath, handler.handle.bind(handler)));
        return;
      }
      throw new TypeError('Middleware must be a function or router');
    });

    return this;
  }

  route(path) {
    const route = new Route(path);
    route.stack.forEach(() => {});
    this.stack.push({ route, path, isRouteContainer: true });
    return route;
  }

  _register(method, path, handlers) {
    const route = this.route(path);
    route[method.toLowerCase()](...handlers);
    return this;
  }

  handle(req, res, done) {
    let idx = 0;
    const stack = this._expandStack();

    const dispatch = (err) => {
      if (idx >= stack.length) {
        done(err);
        return;
      }

      const layer = stack[idx];
      idx += 1;

      const match = layer.match(req.path);
      if (!match) {
        dispatch(err);
        return;
      }

      if (layer.method && layer.method !== req.method) {
        dispatch(err);
        return;
      }

      const originalParams = req.params;
      const originalPath = req.path;

      req.params = Object.assign({}, originalParams, match.params);

      if (!layer.isRoute && match.matchedPath !== '/') {
        req.path = req.path.slice(match.matchedPath.length) || '/';
      }

      const next = (nextErr) => {
        req.params = originalParams;
        req.path = originalPath;
        dispatch(nextErr);
      };

      layer.handle(req, res, next, err);
    };

    dispatch();
  }

  _expandStack() {
    const layers = [];
    this.stack.forEach((item) => {
      if (item.isRouteContainer) {
        item.route.stack.forEach((routeLayer) => layers.push(routeLayer));
      } else {
        layers.push(item);
      }
    });
    return layers;
  }
}

HTTP_METHODS.forEach((method) => {
  Router.prototype[method.toLowerCase()] = function register(path, ...handlers) {
    return this._register(method, path, handlers);
  };
});

module.exports = Router;
