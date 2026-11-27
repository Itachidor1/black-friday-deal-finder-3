// GiftGauge savings board — every verified deal ranked by TRUE dollars saved,
// not by percentage off. A 10% cut on a $2,500 TV saves more real money than a
// 60% cut on a $16 gadget, and a shopper's wallet knows the difference.
// The board also builds the budget ladders: the single best-value deal under
// each spending cap, judged by money saved first, then by verdict.
import { DEALS, saving, pctOff } from './deals.js';

// All deals, best money-saver first. Inflated-list deals sink: their claimed
// saving is not trusted, so they rank on the saving they can prove.
export function rankedBySavings(deals = DEALS) {
  return [...deals].sort((a, b) => trustedSaving(b) - trustedSaving(a));
}

// A deal with an inflated "was" price ranks on half its claimed saving —
// the honest half. Every other deal ranks on its full saving.
export function trustedSaving(d) {
  return d.verdict === 'inflated' ? saving(d) / 2 : saving(d);
}

export const LADDERS = [
  { cap: 25, label: 'Best value under $25' },
  { cap: 50, label: 'Best value under $50' },
  { cap: 100, label: 'Best value under $100' },
  { cap: 250, label: 'Best value under $250' },
  { cap: 500, label: 'Best value under $500' },
  { cap: Infinity, label: 'Best value, any price' },
];

// The best deal under each cap: most trusted dollars saved wins; a new low
// breaks ties, then the bigger percentage.
export function ladderWinners() {
  return LADDERS.map((ladder) => {
    const under = DEALS.filter((d) => d.price <= ladder.cap);
    if (!under.length) return { ...ladder, deal: null };
    const best = [...under].sort((a, b) =>
      trustedSaving(b) - trustedSaving(a)
      || (b.verdict === 'new-low' ? 1 : 0) - (a.verdict === 'new-low' ? 1 : 0)
      || pctOff(b) - pctOff(a));
    return { ...ladder, deal: best[0] };
  });
}

export function boardTotals(deals = DEALS) {
  const totalSaved = deals.reduce((s, d) => s + saving(d), 0);
  const newLows = deals.filter((d) => d.verdict === 'new-low').length;
  const inflated = deals.filter((d) => d.verdict === 'inflated').length;
  return {
    count: deals.length,
    totalSaved: Math.round(totalSaved),
    newLows,
    inflated,
    biggest: rankedBySavings(deals)[0],
  };
}
