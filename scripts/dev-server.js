const http = require('node:http');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const host = '127.0.0.1';
const port = 17680;
const authority = `${host}:${port}`;
const loaderPath = '/zjooc-dev.user.js';

function serveDevScripts(getBundle, onReady) {
  const loader = readFileSync(join(__dirname, 'zjooc-dev.user.js'));
  const server = http.createServer((request, response) => {
    response.setHeader('Cache-Control', 'no-store');

    if (request.headers.host !== authority) {
      response.writeHead(403).end();
      return;
    }
    if (request.method !== 'GET') {
      response.writeHead(405, { Allow: 'GET' }).end();
      return;
    }

    const path = request.url.split('?')[0];
    let script;
    if (path === loaderPath) script = loader;
    if (path === '/main.js') script = getBundle();
    if (!script) {
      response.writeHead(404).end();
      return;
    }

    response.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' }).end(script);
  });

  server.once('error', onReady);
  server.listen(port, host, () => {
    server.removeListener('error', onReady);
    console.log(`脚本猫开发加载器：http://${authority}${loaderPath}`);
    onReady();
  });
}

module.exports = { serveDevScripts };
