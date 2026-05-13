'use strict';

const fs = require('node:fs');
const path = require('node:path');

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8'
};

function staticMiddleware(rootDir) {
  const absoluteRoot = path.resolve(rootDir);

  return (req, res, next) => {
    const relativePath = req.path === '/' ? '/index.html' : req.path;
    const filePath = path.join(absoluteRoot, relativePath);

    if (!filePath.startsWith(absoluteRoot)) {
      next();
      return;
    }

    fs.stat(filePath, (statErr, stats) => {
      if (statErr || !stats.isFile()) {
        next();
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      const type = CONTENT_TYPES[ext] || 'application/octet-stream';
      res.setHeader('Content-Type', type);

      const stream = fs.createReadStream(filePath);
      stream.on('error', next);
      stream.pipe(res);
    });
  };
}

module.exports = staticMiddleware;
