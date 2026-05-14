'use strict';

const http = require('node:http');
const Router = require('./router');
const decorateRequest = require('./request');
const decorateResponse = require('./response');
const { registerFileRoutes } = require('./file-routes');

class Application extends Router {
  constructor() {
    super();
    this.settings = new Map();
  }

  set(key, value) {
    this.settings.set(key, value);
    return this;
  }

  getSetting(key) {
    return this.settings.get(key);
  }

  useFileRoutes(apiDir, options = {}) {
    registerFileRoutes(this, apiDir, options);
    return this;
  }

  listen(port, callback) {
    const server = http.createServer((req, res) => {
      decorateRequest(req);
      decorateResponse(res);

      this.handle(req, res, (err) => {
        if (res.writableEnded) return;

        if (err) {
          res.status(500).json({ error: err.message || 'Internal Server Error' });
          return;
        }

        res.status(404).json({ error: 'Not Found' });
      });
    });

    return server.listen(port, callback);
  }
}

module.exports = Application;
