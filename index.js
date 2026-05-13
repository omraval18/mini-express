'use strict';

const Application = require('./src/application');
const Router = require('./src/router');
const json = require('./src/middleware/json');
const staticMiddleware = require('./src/middleware/static');

function createApp() {
  return new Application();
}

createApp.Router = function RouterFactory() {
  return new Router();
};

createApp.json = json;
createApp.static = staticMiddleware;

module.exports = createApp;
