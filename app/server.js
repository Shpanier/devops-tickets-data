'use strict';
// The box office: sells tickets to one concert, and shows the no-show forecast of tomorrow's show.
const major = Number(process.versions.node.split('.')[0]);
if (major < 24) {
  console.error(`tickets needs Node 24 or newer, this is v${process.versions.node}`);
  process.exit(1);
}

const http = require('node:http');
const os = require('node:os');
const { version } = require('./package.json');
const config = require('./src/config');
const { memoryLedger } = require('./src/ledger');
const { eventFor } = require('./src/event');
const { checkout, BadRequest } = require('./src/checkout');
const { forecast } = require('./src/forecast');
const { page } = require('./src/page');

const host = os.hostname();
const event = eventFor(config.officeId);
const ledger = memoryLedger();
const started = Date.now();
const bootNo = ledger.boot();

const opened = () => Date.now() - started >= config.warmupMs;

function send(res, code, body) {
  const html = typeof body === 'string';
  res.writeHead(code, { 'Content-Type': html ? 'text/html; charset=utf-8' : 'application/json', Connection: 'close' });
  res.end(html ? body : JSON.stringify(body) + '\n');
}

function stats() {
  return {
    event: event.name, ...ledger.stats(), open: true, version, host, boot: bootNo, store: ledger.name,
    id: config.officeId, uptime_s: Math.round((Date.now() - started) / 1000), forecast: forecast(),
  };
}

function handle(req, res) {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  const q = Object.fromEntries(url.searchParams);
  if (p === '/health') return send(res, 200, { status: 'ok' });
  if (p === '/ready') return opened() ? send(res, 200, { status: 'ready' }) : send(res, 503, { status: 'opening' });
  if (!opened()) return send(res, 503, { error: 'opening' });
  if (p === '/') return send(res, 200, page(event, version));
  if (p === '/stats') return send(res, 200, stats());
  if (p === '/forecast') return send(res, 200, { id: config.officeId, event: event.name, ...forecast() });
  if (p.startsWith('/ticket/')) {
    const t = ledger.ticket(Number(p.slice(8)));
    return t ? send(res, 200, t) : send(res, 404, { error: 'no such ticket' });
  }
  if (p === '/buy') {
    let sale;
    try { sale = checkout(q, event); } catch (e) {
      if (e instanceof BadRequest) return send(res, 400, { error: e.message });
      throw e;
    }
    const buyer = q.name || 'anonymous';
    const n = ledger.sell({ buyer, kind: sale.kind, price: sale.price });
    return send(res, 200, { ticket: n, buyer, kind: sale.kind, price: sale.price, version, host, id: config.officeId });
  }
  return send(res, 404, { error: 'not found' });
}

const server = http.createServer((req, res) => {
  try { handle(req, res); } catch (e) { send(res, 500, { error: String(e.message || e) }); }
});

process.on('SIGINT', () => { console.log('SIGINT: the box office closes'); server.close(() => process.exit(0)); });
process.on('SIGTERM', () => server.close(() => process.exit(0)));

server.listen(config.port, config.host, () => {
  const f = forecast();
  console.log(`box office ${version} on host ${host}: listening on http://${config.host}:${config.port}, office ${config.officeId}`);
  console.log(f.model ? `no-show model: run ${f.model}, forecast ${(f.rate * 100).toFixed(1)}%` : 'no-show model: none yet');
  console.log('leave this terminal open; Ctrl+C stops the box office');
});
