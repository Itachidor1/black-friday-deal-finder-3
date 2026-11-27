// GiftGauge quiz — three questions, one ranked shortlist.
// The quiz never invents a deal: it only ranks the verified deals in deals.js.
// Scoring: a deal earns points for matching the budget, the recipient and the
// interests, then a bonus for how much real money it saves. The shortlist is
// sorted by that score, so the best match — not the biggest discount — comes first.
import { DEALS, saving, pctOff } from './deals.js';

export const QUIZ_STEPS = [
  {
    key: 'budget', question: 'What is your budget per gift?',
    options: [
      { value: 'under25', label: 'Under $25', hint: 'Stocking stuffers' },
      { value: 'under50', label: 'Under $50', hint: 'Small gifts' },
      { value: 'under100', label: 'Under $100', hint: 'A proper present' },
      { value: 'under250', label: 'Under $250', hint: 'A big gift' },
      { value: 'any', label: 'No limit', hint: 'The best, whatever it costs' },
    ],
  },
  {
    key: 'who', question: 'Who is it for?',
    options: [
      { value: 'kids', label: 'A kid', hint: 'Under 12' },
      { value: 'family', label: 'The family', hint: 'Something shared' },
      { value: 'partner', label: 'A partner', hint: 'Someone close' },
      { value: 'friend', label: 'A friend', hint: 'Or a colleague' },
      { value: 'self', label: 'Me, honestly', hint: 'Treat yourself' },
    ],
  },
  {
    key: 'interests', question: 'What are they into?',
    options: [
      { value: 'tech-lover', label: 'Gadgets & tech', hint: 'Phones, laptops, audio' },
      { value: 'gamer', label: 'Gaming', hint: 'Consoles, controllers, VR' },
      { value: 'music', label: 'Music', hint: 'Headphones, vinyl, speakers' },
      { value: 'movie-lover', label: 'Films & TV', hint: 'Big screens, streaming' },
      { value: 'cook', label: 'Cooking', hint: 'Kitchen gear' },
      { value: 'home', label: 'The home', hint: 'Cleaning, comfort, smart home' },
      { value: 'fitness', label: 'Fitness', hint: 'Watches, workouts' },
      { value: 'reader', label: 'Reading', hint: 'Books, e-readers' },
      { value: 'fashion', label: 'Fashion & beauty', hint: 'Style, fragrance' },
      { value: 'traveller', label: 'Travel', hint: 'On the go' },
      { value: 'pet-owner', label: 'Pets', hint: 'For the furry ones' },
      { value: 'creative', label: 'Making things', hint: 'Art, design, building' },
    ],
  },
];

const BUDGET_MAX = { under25: 25, under50: 50, under100: 100, under250: 250, any: Infinity };

// Rank the verified deals for one set of quiz answers. Returns deals with a
// `match` object explaining why each one made the shortlist.
export function rankGifts(answers) {
  const max = BUDGET_MAX[answers.budget] ?? Infinity;
  const inBudget = DEALS.filter((d) => d.price <= max);
  const pool = inBudget.length >= 3 ? inBudget : DEALS;
  const scored = pool.map((d) => {
    let score = 0;
    const reasons = [];
    if (d.price <= max) { score += 3; reasons.push('Inside your budget'); }
    if (answers.who === 'kids' && d.tags.includes('kids')) { score += 3; reasons.push('Made for kids'); }
    if (answers.who === 'family' && d.tags.includes('family')) { score += 3; reasons.push('The whole family can enjoy it'); }
    if (answers.who === 'partner' && (d.tags.includes('fashion') || d.tags.includes('music') || d.tags.includes('movie-lover'))) { score += 2; reasons.push('A thoughtful pick for someone close'); }
    if (answers.who === 'friend' && d.tags.includes('stocking')) { score += 2; reasons.push('Easy to gift, no sizing to guess'); }
    if (answers.who === 'self' && (d.tags.includes('tech-lover') || d.tags.includes('gamer'))) { score += 2; reasons.push('The treat-yourself pick'); }
    if (d.tags.includes(answers.interests)) { score += 4; reasons.push('Matches their interest'); }
    if (d.verdict === 'new-low') { score += 2; reasons.push('Lowest price ever recorded'); }
    if (d.verdict === 'strong') { score += 1; reasons.push('A genuinely strong price'); }
    if (d.verdict === 'inflated') { score -= 2; reasons.push('Note: its “was” price looks padded'); }
    // A small bonus for real money saved, so a $300 saving beats a $3 one
    // when two gifts match equally well.
    score += Math.min(2, saving(d) / 150);
    return { deal: d, score, reasons: reasons.slice(0, 3) };
  });
  scored.sort((a, b) => b.score - a.score || saving(b.deal) - saving(a.deal));
  return scored.slice(0, 6).map((s) => ({ ...s.deal, matchScore: Math.round(s.score * 10) / 10, matchReasons: s.reasons }));
}

export function budgetLabel(value) {
  const step = QUIZ_STEPS[0];
  const opt = step.options.find((o) => o.value === value);
  return opt ? opt.label : value;
}

export function quizSummary(answers) {
  const who = QUIZ_STEPS[1].options.find((o) => o.value === answers.who);
  const interest = QUIZ_STEPS[2].options.find((o) => o.value === answers.interests);
  return `${budgetLabel(answers.budget)} · for ${who ? who.label.toLowerCase() : ''} · into ${interest ? interest.label.toLowerCase() : ''}`;
}

// How much the whole shortlist saves, in real dollars.
export function shortlistSavings(picks) {
  return picks.reduce((sum, d) => sum + saving(d), 0);
}

export { pctOff };
