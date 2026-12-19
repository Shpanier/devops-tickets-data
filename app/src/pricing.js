'use strict';
// The prices of the two kinds of ticket.
const PRICES = { regular: 90, vip: 250 };

function price(kind, promo, event) {
  const base = PRICES[kind];
  // 20% off with the concert's promo code
  if (promo === event.promo) return Math.round(base * 0.8);
  return base;
}

module.exports = { PRICES, price };
