'use strict';

function json() {
  return (req, res, next) => {
    const contentType = req.headers['content-type'] || '';
    if (!contentType.includes('application/json')) {
      next();
      return;
    }

    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });

    req.on('end', () => {
      if (!raw) {
        req.body = {};
        next();
        return;
      }

      try {
        req.body = JSON.parse(raw);
        next();
      } catch (error) {
        next(new Error('Invalid JSON body'));
      }
    });

    req.on('error', next);
  };
}

module.exports = json;
