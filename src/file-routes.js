'use strict';

const fs = require('node:fs');
const path = require('node:path');

const METHOD_MAP = {
  get: 'GET',
  post: 'POST',
  put: 'PUT',
  patch: 'PATCH',
  delete: 'DELETE'
};

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];

  entries.forEach((entry) => {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(fullPath));
      return;
    }
    if (entry.isFile()) files.push(fullPath);
  });

  return files;
}

function fileToRoute(relativeFilePath) {
  const withoutExt = relativeFilePath.replace(/\.[^.]+$/, '');
  const segments = withoutExt.split(path.sep);

  const routeSegments = segments
    .map((segment) => {
      if (segment === 'index') return '';
      if (/^\[\.\.\..+\]$/.test(segment)) {
        return `:${segment.slice(4, -1)}*`;
      }
      if (/^\[.+\]$/.test(segment)) {
        return `:${segment.slice(1, -1)}`;
      }
      return segment;
    })
    .filter(Boolean);

  const routePath = `/${routeSegments.join('/')}`;
  return routePath === '' ? '/' : routePath;
}

function routeScore(routePath) {
  if (routePath === '/') return 0;

  const segments = routePath.split('/').filter(Boolean);
  return segments.reduce((score, segment) => {
    if (segment.startsWith(':') && segment.endsWith('*')) return score + 1;
    if (segment.startsWith(':')) return score + 2;
    return score + 4;
  }, 0);
}

function normalizePath(inputPath) {
  if (inputPath.length > 1 && inputPath.endsWith('/')) {
    return inputPath.slice(0, -1);
  }
  return inputPath;
}

function buildFileRoutes(apiDir, options = {}) {
  const basePath = options.basePath || '/';
  const absoluteDir = path.resolve(apiDir);

  if (!fs.existsSync(absoluteDir)) {
    throw new Error(`File routes directory not found: ${absoluteDir}`);
  }

  const routes = [];
  const files = walk(absoluteDir);

  files.forEach((filePath) => {
    const ext = path.extname(filePath);
    if (!['.js', '.cjs', '.mjs'].includes(ext)) return;

    const relative = path.relative(absoluteDir, filePath);
    const routePath = fileToRoute(relative);

    delete require.cache[require.resolve(filePath)];
    // eslint-disable-next-line global-require, import/no-dynamic-require
    const mod = require(filePath);

    const combinedPath = path.posix.join(basePath, routePath);
    const normalizedPath = normalizePath(combinedPath.startsWith('/') ? combinedPath : `/${combinedPath}`);

    Object.entries(METHOD_MAP).forEach(([key, method]) => {
      const handler = mod[key];
      if (typeof handler === 'function') {
        routes.push({ method, path: normalizedPath, handler });
      }
    });
  });

  routes.sort((a, b) => {
    const byScore = routeScore(b.path) - routeScore(a.path);
    if (byScore !== 0) return byScore;
    return b.path.length - a.path.length;
  });

  return routes;
}

function registerFileRoutes(router, apiDir, options = {}) {
  const routes = buildFileRoutes(apiDir, options);

  routes.forEach((route) => {
    const method = route.method.toLowerCase();
    router[method](route.path, route.handler);
  });

  return router;
}

function fileRoutesMiddleware(apiDir, options = {}) {
  const internalRouterFactory = options.routerFactory;
  if (typeof internalRouterFactory !== 'function') {
    throw new Error('fileRoutesMiddleware requires routerFactory option');
  }

  const router = internalRouterFactory();
  registerFileRoutes(router, apiDir, options);

  return router;
}

module.exports = {
  buildFileRoutes,
  registerFileRoutes,
  fileRoutesMiddleware
};
