'use strict';
// The no-show forecast of tomorrow's show. The model is the file the pipeline writes, model/noshow.json: for each
// feature its mean and scale (to standardize it) and its coefficient, and an intercept. The box office computes the
// forecast itself, in Node, for each of tomorrow's ticket holders (app/tomorrow.csv): no Python on the server.
// The model file is read again on every request, so a new model shows on the next refresh.
const fs = require('node:fs');
const path = require('node:path');

const MODEL = path.join(__dirname, '..', '..', 'model', 'noshow.json');
const HOLDERS = readCsv(path.join(__dirname, '..', 'tomorrow.csv'));

function readCsv(file) {
  const [head, ...rows] = fs.readFileSync(file, 'utf8').trim().split('\n');
  const cols = head.split(',');
  return rows.map((r) => Object.fromEntries(r.split(',').map((v, i) => [cols[i], v])));
}

// The same features as src/prepare.py: app is 1 for a ticket bought in the app, the others are the columns.
function value(holder, feature) {
  return feature === 'app' ? (holder.channel === 'app' ? 1 : 0) : Number(holder[feature]);
}

function forecast() {
  const out = { seats: HOLDERS.length, model: null };
  let m;
  try {
    m = JSON.parse(fs.readFileSync(MODEL, 'utf8'));
  } catch (e) {
    if (e.code !== 'ENOENT') out.error = `model/noshow.json: ${e.message}`;
    return out;
  }
  let sum = 0;
  for (const h of HOLDERS) {
    let z = m.intercept;
    m.features.forEach((f, i) => { z += (m.coef[i] * (value(h, f) - m.mean[i])) / m.scale[i]; });
    sum += 1 / (1 + Math.exp(-z));
  }
  const rate = sum / HOLDERS.length;
  return { ...out, model: String(m.run_id).slice(0, 8), rate: Math.round(rate * 10000) / 10000,
    standby: Math.round(rate * HOLDERS.length) };
}

module.exports = { forecast, HOLDERS };
