'use strict';
// Every setting comes from an environment variable; office.env (next to the repository's README) holds OFFICE_ID.
const env = process.env;
const num = (name, dflt) => (env[name] === undefined || env[name] === '' ? dflt : Number(env[name]));

module.exports = {
  host: env.HOST || '127.0.0.1',
  port: num('PORT', 3000),
  officeId: env.OFFICE_ID || 'T-0000',
  warmupMs: num('WARMUP_MS', 1000),
};
