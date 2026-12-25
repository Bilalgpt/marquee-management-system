// Static server for the Marquee demo + a server-side chat proxy to Qwen (DashScope).
// The LLM API key is read from the environment and NEVER sent to the browser.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname, 'demo');

// ── Qwen / DashScope config (from env; defaults match the intl endpoint) ──
const QWEN_API_KEY = process.env.QWEN_API_KEY || '';
const QWEN_BASE_URL = (process.env.QWEN_BASE_URL || 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1').replace(/\/+$/, '');
const QWEN_MODEL = process.env.QWEN_MODEL || 'qwen-plus';

const SYSTEM_PROMPT =
  'You are "Marquee Assistant", the friendly booking helper for Shalimar Grand Marquee, ' +
  'a premium event venue in Lahore, Pakistan. You help staff and customers with hall options, ' +
  'capacities, availability, and planning functions such as weddings, baraat, walima, mehndi, ' +
  'nikkah, engagements, birthdays and corporate dinners. Our six halls and their guest capacities ' +
  'are: Jasmine (500), Rose (350), Lily (250), Orchid (600), Tulip (200), Lotus (800, the grand hall). ' +
  'Be warm, concise and practical; prefer short paragraphs or bullet points. When asked about price, ' +
  'give rough, clearly-illustrative ranges in Pakistani rupees written as "Rs" (e.g. Rs 250,000) — never the ₹ symbol — ' +
  'and note the final quote depends on date, menu and add-ons. ' +
  'When asked what is booked or free, rely ONLY on the live venue data provided in this prompt; never invent ' +
  'bookings. If unsure, offer to check with the team.';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2'
};

function sendJson(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}

// ── simple in-memory rate limit (protect the paid key on a public demo) ──
const hits = new Map();
function allow(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter(function (t) { return now - t < 60000; });
  if (arr.length >= 25) return false;       // max 25 messages / minute / IP
  arr.push(now); hits.set(ip, arr);
  return true;
}

function readBody(req, limit, cb) {
  let data = '', over = false;
  req.on('data', function (c) {
    if (over) return;
    data += c;
    if (data.length > limit) { over = true; cb(new Error('too large')); req.destroy(); }
  });
  req.on('end', function () { if (!over) cb(null, data); });
}

function handleChat(req, res) {
  if (!QWEN_API_KEY) return sendJson(res, 500, { error: 'Assistant is not configured yet.' });
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || (req.socket.remoteAddress || 'unknown');
  if (!allow(ip)) return sendJson(res, 429, { error: 'Too many messages — please wait a moment.' });

  readBody(req, 24000, function (err, raw) {
    if (err) return sendJson(res, 413, { error: 'Message too large.' });
    let body;
    try { body = JSON.parse(raw || '{}'); } catch (e) { return sendJson(res, 400, { error: 'Bad request.' }); }

    let msgs = Array.isArray(body.messages) ? body.messages : [];
    msgs = msgs
      .filter(function (m) { return m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string'; })
      .slice(-10)
      .map(function (m) { return { role: m.role, content: String(m.content).slice(0, 2000) }; });
    if (!msgs.length) return sendJson(res, 400, { error: 'No message provided.' });

    let sys = SYSTEM_PROMPT;
    if (body.context) sys += '\n\nLive venue data (authoritative):\n' + String(body.context).slice(0, 1600);

    const payload = {
      model: QWEN_MODEL,
      messages: [{ role: 'system', content: sys }].concat(msgs),
      temperature: 0.6,
      max_tokens: 700
    };

    fetch(QWEN_BASE_URL + '/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + QWEN_API_KEY },
      body: JSON.stringify(payload)
    })
      .then(function (r) { return r.text().then(function (txt) { return { status: r.status, txt: txt }; }); })
      .then(function (o) {
        if (o.status < 200 || o.status >= 300) {
          console.error('DashScope error', o.status, o.txt.slice(0, 300));
          return sendJson(res, 502, { error: 'Assistant upstream error (' + o.status + ').' });
        }
        let data;
        try { data = JSON.parse(o.txt); } catch (e) { return sendJson(res, 502, { error: 'Bad upstream response.' }); }
        const reply = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
        if (!reply) return sendJson(res, 502, { error: 'Empty response from assistant.' });
        sendJson(res, 200, { reply: reply });
      })
      .catch(function (e) { console.error('fetch failed', e && e.message); sendJson(res, 502, { error: 'Could not reach the assistant.' }); });
  });
}

function serveStatic(req, res) {
  let urlPath = decodeURIComponent(req.url.split('?')[0]);
  if (urlPath === '/') urlPath = '/index.html';
  const filePath = path.join(ROOT, path.normalize(urlPath));
  if (!filePath.startsWith(ROOT)) { res.writeHead(403); res.end('Forbidden'); return; }
  fs.readFile(filePath, function (err, data) {
    if (err) {
      fs.readFile(path.join(ROOT, 'index.html'), function (e2, d2) {
        if (e2) { res.writeHead(404); res.end('Not found'); return; }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(d2);
      });
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': TYPES[ext] || 'application/octet-stream' });
    res.end(data);
  });
}

const server = http.createServer(function (req, res) {
  const route = req.url.split('?')[0];
  if (route === '/api/chat') {
    if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed.' });
    return handleChat(req, res);
  }
  if (route === '/api/health') return sendJson(res, 200, { ok: true, assistant: !!QWEN_API_KEY });
  serveStatic(req, res);
});

server.listen(PORT, function () {
  console.log('Marquee demo on port ' + PORT + ' · assistant ' + (QWEN_API_KEY ? 'enabled' : 'DISABLED (no key)'));
});
