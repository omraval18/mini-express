'use strict';

function decorateRequest(req) {
  const parsed = new URL(req.url, 'http://localhost');
  req.path = parsed.pathname || '/';
  req.query = Object.fromEntries(parsed.searchParams.entries());
  req.params = {};
  req.body = undefined;
  return req;
}

module.exports = decorateRequest;
