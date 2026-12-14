const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { app } = require('../server');

test('GET /health returns 200 ok', async () => {
  const server = app.listen(0);
  try {
    const port = server.address().port;
    const body = await new Promise((resolve, reject) => {
      http.get(`http://127.0.0.1:${port}/health`, (res) => {
        assert.equal(res.statusCode, 200);
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => resolve(data));
      }).on('error', reject);
    });
    const json = JSON.parse(body);
    assert.equal(json.status, 'ok');
    assert.equal(json.version, '1.2.0');
  } finally {
    server.close();
  }
});

test('GET /api/info returns feature metadata', async () => {
  const server = app.listen(0);
  try {
    const port = server.address().port;
    const body = await new Promise((resolve, reject) => {
      http.get(`http://127.0.0.1:${port}/api/info`, (res) => {
        assert.equal(res.statusCode, 200);
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => resolve(data));
      }).on('error', reject);
    });
    const json = JSON.parse(body);
    assert.equal(json.app, 'node-mongo-compose-app');
    assert.equal(json.version, '1.2.0');
  } finally {
    server.close();
  }
});
