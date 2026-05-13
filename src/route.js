'use strict';

const Layer = require('./layer');

class Route {
  constructor(path) {
    this.path = path;
    this.stack = [];
  }

  _add(method, handlers) {
    handlers.forEach((handler) => {
      if (typeof handler !== 'function') {
        throw new TypeError('Route handler must be a function');
      }
      this.stack.push(new Layer(this.path, handler, { method, isRoute: true }));
    });
    return this;
  }

  get(...handlers) { return this._add('GET', handlers); }
  post(...handlers) { return this._add('POST', handlers); }
  put(...handlers) { return this._add('PUT', handlers); }
  patch(...handlers) { return this._add('PATCH', handlers); }
  delete(...handlers) { return this._add('DELETE', handlers); }
}

module.exports = Route;
