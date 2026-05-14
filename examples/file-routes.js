'use strict';

const path = require('node:path');
const mini = require('..');

const app = mini();

app.useFileRoutes(path.join(__dirname, 'api'), { basePath: '/api' });

app.listen(3005, () => {
  console.log('File routes demo on http://localhost:3005/api');
});
