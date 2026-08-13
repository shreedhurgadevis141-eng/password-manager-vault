const http = require('http');
const url = require('url');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 4000;
const DATA_FILE = path.join(__dirname, 'data.json');

// Simple persistent store in a JSON file.
function loadData() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return { passwords: [ { id: 1, site: 'Example', url: 'example.com', username: 'demo@example.com', password: 's3cr3t', tags: [], favorite: false, createdAt: new Date().toISOString().slice(0,10), updatedAt: new Date().toISOString().slice(0,10) } ], settings: {} };
  }
}

function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

let store = loadData();
let nextId = store.passwords.reduce((m, p) => Math.max(m, Number(p.id || 0)), 0) + 1;

const server = http.createServer((req, res) => {
  const parsed = url.parse(req.url, true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    });
    return res.end();
  }

  // Helpers to read body
  const readBody = (cb) => {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      try {
        cb(null, body ? JSON.parse(body) : {});
      } catch (err) {
        cb(err);
      }
    });
  };

  // Routes
  if (parsed.pathname === '/api/ping' && req.method === 'GET') {
    res.end(JSON.stringify({ ok: true, time: Date.now() }));
    return;
  }

  if (parsed.pathname === '/api/passwords' && req.method === 'GET') {
    res.end(JSON.stringify(store.passwords));
    return;
  }

  if (parsed.pathname === '/api/passwords' && req.method === 'POST') {
    readBody((err, body) => {
      if (err) { res.writeHead(400); return res.end(JSON.stringify({ error: 'Invalid JSON' })); }
      const now = new Date().toISOString().slice(0,10);
      const entry = Object.assign({}, body, { id: String(nextId++), createdAt: now, updatedAt: now });
      store.passwords.unshift(entry);
      saveData(store);
      res.end(JSON.stringify(entry));
    });
    return;
  }

  // Update or delete a specific password
  const pwMatch = parsed.pathname.match(/^\/api\/passwords\/(.+)$/);
  if (pwMatch) {
    const id = pwMatch[1];
    if (req.method === 'PUT' || req.method === 'PATCH') {
      readBody((err, body) => {
        if (err) { res.writeHead(400); return res.end(JSON.stringify({ error: 'Invalid JSON' })); }
        const idx = store.passwords.findIndex((p) => String(p.id) === String(id));
        if (idx === -1) { res.writeHead(404); return res.end(JSON.stringify({ error: 'Not found' })); }
        const updated = Object.assign({}, store.passwords[idx], body, { updatedAt: new Date().toISOString().slice(0,10) });
        store.passwords[idx] = updated;
        saveData(store);
        res.end(JSON.stringify(updated));
      });
      return;
    }

    if (req.method === 'DELETE') {
      const idx = store.passwords.findIndex((p) => String(p.id) === String(id));
      if (idx === -1) { res.writeHead(404); return res.end(JSON.stringify({ error: 'Not found' })); }
      const removed = store.passwords.splice(idx, 1)[0];
      saveData(store);
      res.end(JSON.stringify({ ok: true, removed }));
      return;
    }
  }

  // Settings
  if (parsed.pathname === '/api/settings' && req.method === 'GET') {
    res.end(JSON.stringify(store.settings || {}));
    return;
  }

  if (parsed.pathname === '/api/settings' && (req.method === 'POST' || req.method === 'PUT')) {
    readBody((err, body) => {
      if (err) { res.writeHead(400); return res.end(JSON.stringify({ error: 'Invalid JSON' })); }
      store.settings = body || {};
      saveData(store);
      res.end(JSON.stringify(store.settings));
    });
    return;
  }

  // Simple export/import
  if (parsed.pathname === '/api/export' && req.method === 'GET') {
    res.end(JSON.stringify(store));
    return;
  }

  if (parsed.pathname === '/api/import' && req.method === 'POST') {
    readBody((err, body) => {
      if (err) { res.writeHead(400); return res.end(JSON.stringify({ error: 'Invalid JSON' })); }
      if (body && body.passwords) store.passwords = body.passwords;
      if (body && body.settings) store.settings = body.settings;
      saveData(store);
      res.end(JSON.stringify({ ok: true }));
    });
    return;
  }

  res.writeHead(404);
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, () => console.log(`Backend listening on http://localhost:${PORT}`));
