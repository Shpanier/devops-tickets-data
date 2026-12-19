'use strict';
// The ledger of sold tickets, in the process's memory: it is gone when the process ends.

function memoryLedger() {
  const tickets = [];
  let launches = 0;
  return {
    name: 'memory',
    sell({ buyer, kind, price }) {
      tickets.push({ n: tickets.length + 1, buyer, kind, price, at: new Date().toISOString() });
      return tickets.length;
    },
    stats() {
      return { sold: tickets.length, last: tickets.length, revenue: tickets.reduce((s, t) => s + t.price, 0) };
    },
    ticket(n) {
      const t = tickets[n - 1];
      return t ? { ticket: t.n, buyer: t.buyer, kind: t.kind, price: t.price } : null;
    },
    boot() { launches += 1; return launches; },
  };
}

module.exports = { memoryLedger };
