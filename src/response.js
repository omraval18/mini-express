'use strict';

function decorateResponse(res) {
  res.status = function status(code) {
    res.statusCode = code;
    return res;
  };

  res.send = function send(payload) {
    if (Buffer.isBuffer(payload)) {
      if (!res.getHeader('Content-Type')) {
        res.setHeader('Content-Type', 'application/octet-stream');
      }
      res.end(payload);
      return res;
    }

    if (typeof payload === 'object' && payload !== null) {
      return res.json(payload);
    }

    if (!res.getHeader('Content-Type')) {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    }
    res.end(payload == null ? '' : String(payload));
    return res;
  };

  res.json = function json(data) {
    if (!res.getHeader('Content-Type')) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
    }
    res.end(JSON.stringify(data));
    return res;
  };

  res.redirect = function redirect(url, code = 302) {
    res.statusCode = code;
    res.setHeader('Location', url);
    res.end();
    return res;
  };

  return res;
}

module.exports = decorateResponse;
