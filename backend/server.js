const http = require('http');
const url = require('url');

const PORT = process.env.PORT || 4000;

const passwords = [
  { id: 1, title: 'Example', username: 'demo@example.com', password: 's3cr3t' },
];

const server = http.createServer((req, res) => {
  const parsed = url.parse(req.url, true);

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    });
    return res.end();
  }

  if (parsed.pathname === '/api/ping') {
    res.end(JSON.stringify({ ok: true, time: Date.now() }));
    return;
  }

  if (parsed.pathname === '/api/passwords') {
    res.end(JSON.stringify(passwords));
    return;
  }

  res.writeHead(404);
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, () => console.log(`Backend listening on http://localhost:${PORT}`));
