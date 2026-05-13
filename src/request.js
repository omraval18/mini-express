'use strict';

const { parse } = require('node:url');

function decorateRequest(req) {
  const parsed = parse(req.url, true);
  req.path = parsed.pathname || '/';
  req.query = parsed.query || {};
  req.params = {};
  req.body = undefined;
  return req;
}

module.exports = decorateRequest;
