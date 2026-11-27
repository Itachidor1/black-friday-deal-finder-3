// GiftGauge views — home (quiz + savings board), quiz results, and the per-deal page.
// Every view is plain HTML strings; main.js wires the events. A deal card always
// shows the same facts: product, store, sale price, usual price, discount, money
// saved, verdict, store link and the date the price was checked.
import { DEALS, CHECKED_ON, CHECKED_NOTE, VERDICT_LABEL, VERDICT_NOTE, saving, pctOff, money } from './deals.js';
import { rankedBySavings, ladderWinners, boardTotals, trustedSaving } from './board.js';

export const CATEGORIES = ['All', 'Tech', 'TV', 'Home', 'Gaming & Toys', 'Fashion & Beauty', 'Streaming'];
export const STORES = ['All', ...new Set(DEALS.map((d) => d.store))];

export function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function verdictBadge(d) {
  return `<span class="verdict verdict-${d.verdict}">${esc(VERDICT_LABEL[d.verdict])}</span>`;
}

export function dealCard(d, rank) {
  const save = saving(d);
  const pct = pctOff(d);
  const note = d.note ? `<p class="deal-note">${esc(d.note)}</p>` : '';
  return `<article class="deal-card" data-id="${d.id}">
    <div class="deal-rank">${rank ? '#' + rank : ''}</div>
    <div class="deal-body">
      <h3><a href="#/deal/${d.id}">${esc(d.name)}</a></h3>
      <p class="deal-store">${esc(d.store)} · ${esc(d.cat)}</p>
      <p class="deal-blurb">${esc(d.blurb)}</p>
      <p class="deal-evidence">${esc(d.evidence)}</p>
      ${note}
      <p class="deal-source">Source: ${esc(d.source)} · checked ${esc(CHECKED_ON)}</p>
    </div>
    <div class="deal-price">
      <div class="price-now">${money(d.price)}${d.cat === 'Streaming' ? '<span class="per-mo">/mo</span>' : ''}</div>
      <div class="price-was">was ${money(d.was)}</div>
      <div class="price-save">save ${money(save)} · ${pct}% off</div>
      ${verdictBadge(d)}
      <a class="store-link" href="${esc(d.url)}" target="_blank" rel="noopener">Shop at ${esc(d.store)} ↗</a>
    </div>
  </article>`;
}

export function filterDeals(list, f) {
  const q = (f.q || '').trim().toLowerCase();
  return list.filter((d) => {
    if (q && !(d.name + ' ' + d.store + ' ' + d.cat + ' ' + d.blurb).toLowerCase().includes(q)) return false;
    if (f.cat && f.cat !== 'All' && d.cat !== f.cat) return false;
    if (f.store && f.store !== 'All' && d.store !== f.store) return false;
    if (f.verdict && f.verdict !== 'All' && d.verdict !== f.verdict) return false;
    if (f.minPct && pctOff(d) < Number(f.minPct)) return false;
    return true;
  });
}

export function filtersBar(f) {
  const opt = (list, cur) => list.map((v) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(v)}</option>`).join('');
  return `<section class="filters" aria-label="Search and filters">
    <input id="f-q" type="search" placeholder="Search deals — try “AirPods”, “TV” or “LEGO”…" value="${esc(f.q || '')}" aria-label="Search deals">
    <select id="f-cat" aria-label="Filter by category">${opt(CATEGORIES, f.cat || 'All')}</select>
    <select id="f-store" aria-label="Filter by store">${opt(STORES, f.store || 'All')}</select>
    <select id="f-verdict" aria-label="Filter by verdict">
      <option value="All"${!f.verdict || f.verdict === 'All' ? ' selected' : ''}>Any verdict</option>
      <option value="new-low"${f.verdict === 'new-low' ? ' selected' : ''}>New low only</option>
      <option value="strong"${f.verdict === 'strong' ? ' selected' : ''}>Strong price only</option>
      <option value="routine"${f.verdict === 'routine' ? ' selected' : ''}>Routine sale only</option>
      <option value="inflated"${f.verdict === 'inflated' ? ' selected' : ''}>Inflated list only</option>
    </select>
    <select id="f-minpct" aria-label="Minimum discount">
      <option value="0"${!f.minPct || f.minPct === '0' ? ' selected' : ''}>Any discount</option>
      <option value="25"${f.minPct === '25' ? ' selected' : ''}>25% off or more</option>
      <option value="40"${f.minPct === '40' ? ' selected' : ''}>40% off or more</option>
      <option value="50"${f.minPct === '50' ? ' selected' : ''}>50% off or more</option>
    </select>
    <select id="f-sort" aria-label="Sort deals">
      <option value="saved"${f.sort === 'saved' ? ' selected' : ''}>Sort: most money saved</option>
      <option value="pct"${f.sort === 'pct' ? ' selected' : ''}>Sort: biggest % off</option>
      <option value="price"${f.sort === 'price' ? ' selected' : ''}>Sort: lowest price</option>
    </select>
  </section>`;
}

export function homeView(f) {
  const totals = boardTotals();
  const ladders = ladderWinners();
  const ranked = rankedBySavings();
  const shown = filterDeals(ranked, f);
  const sorted = [...shown].sort((a, b) =>
    f.sort === 'pct' ? pctOff(b) - pctOff(a)
    : f.sort === 'price' ? a.price - b.price
    : trustedSaving(b) - trustedSaving(a));
  const ladderHtml = ladders.map((l) => {
    if (!l.deal) return '';
    return `<a class="ladder" href="#/deal/${l.deal.id}">
      <span class="ladder-cap">${esc(l.label)}</span>
      <span class="ladder-deal">${esc(l.deal.name)}</span>
      <span class="ladder-price">${money(l.deal.price)} <s>${money(l.deal.was)}</s> · save ${money(saving(l.deal))}</span>
    </a>`;
  }).join('');
  return `
  <section class="hero">
    <p class="kicker">Black Friday 2026 · prices checked ${esc(CHECKED_ON)}</p>
    <h1>Find the gift they&rsquo;ll actually love — at a price that&rsquo;s actually real.</h1>
    <p class="hero-sub">44 deals checked today, ranked by the money they really save — not by the percentage on the banner. Answer three questions and get a shortlist picked for your person, or scroll the board and judge every deal yourself.</p>
    <div class="hero-stats">
      <div><strong>${totals.count}</strong><span>verified deals</span></div>
      <div><strong>${money(totals.totalSaved)}</strong><span>total real saving</span></div>
      <div><strong>${totals.newLows}</strong><span>new all-time lows</span></div>
      <div><strong>${totals.inflated}</strong><span>inflated lists flagged</span></div>
    </div>
    <div class="hero-cta">
      <a class="btn btn-primary" href="#/quiz">Take the 3-question gift quiz →</a>
      <a class="btn btn-ghost" href="#board">Skip to the savings board ↓</a>
    </div>
  </section>

  <section class="quiz-teaser" id="quiz-teaser">
    <h2>The gift quiz</h2>
    <p>Budget, who it&rsquo;s for, what they&rsquo;re into — three taps, and the board hands you a ranked shortlist with the honest saving on each gift.</p>
    <a class="btn btn-primary" href="#/quiz">Start the quiz →</a>
  </section>

  <section class="ladders" id="ladders">
    <h2>Best value at every budget</h2>
    <p class="section-sub">One winner per spending cap — the deal that saves the most real money under it.</p>
    <div class="ladder-grid">${ladderHtml}</div>
  </section>

  <section class="board" id="board">
    <h2>The savings board</h2>
    <p class="section-sub">Every deal ranked by true dollars saved. ${esc(CHECKED_NOTE)}</p>
    ${filtersBar(f)}
    <p class="result-count">${sorted.length} of ${DEALS.length} deals shown</p>
    <div class="deal-list">${sorted.map((d, i) => dealCard(d, ranked.indexOf(d) + 1)).join('') || '<p class="empty">No deals match those filters. Try clearing the search.</p>'}</div>
  </section>

  <section class="trust">
    <h2>How we check a deal</h2>
    <ol>
      <li><strong>Read the price at the store</strong> — or in a deals roundup that names the store — on ${esc(CHECKED_ON)}.</li>
      <li><strong>Compare it with the usual price</strong> the same source shows, and say when the price was seen.</li>
      <li><strong>Give an honest verdict:</strong> ${esc(VERDICT_NOTE['new-low'])} ${esc(VERDICT_NOTE.strong)} ${esc(VERDICT_NOTE.routine)} ${esc(VERDICT_NOTE.inflated)}</li>
      <li><strong>Rank by dollars saved, not percent off</strong> — and halve the claimed saving of any deal whose “was” price looks padded.</li>
    </ol>
    <p class="trust-note">Two deals on this board carry an “inflated list” flag. They stay up so you can see a weak deal next to a strong one — and so the board stays honest.</p>
  </section>`;
}

export function quizView(step, answers) {
  return `<section class="quiz" id="quiz"></section>`;
}

export function resultsView(picks, answers, summary) {
  const total = picks.reduce((s, d) => s + saving(d), 0);
  const cards = picks.map((d, i) => `
    <article class="pick-card">
      <div class="pick-rank">#${i + 1}</div>
      <div class="pick-body">
        <h3><a href="#/deal/${d.id}">${esc(d.name)}</a></h3>
        <p class="deal-store">${esc(d.store)} · ${esc(d.cat)}</p>
        <ul class="match-reasons">${d.matchReasons.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
        <p class="deal-evidence">${esc(d.evidence)}</p>
      </div>
      <div class="deal-price">
        <div class="price-now">${money(d.price)}</div>
        <div class="price-was">was ${money(d.was)}</div>
        <div class="price-save">save ${money(saving(d))} · ${pctOff(d)}% off</div>
        ${verdictBadge(d)}
        <a class="store-link" href="${esc(d.url)}" target="_blank" rel="noopener">Shop at ${esc(d.store)} ↗</a>
      </div>
    </article>`).join('');
  return `<section class="results">
    <p class="kicker">Your shortlist · ${esc(summary)}</p>
    <h1>6 gifts picked for your person</h1>
    <p class="hero-sub">Ranked by how well each one fits — budget, recipient and interest first, real money saved second. Buying the whole shortlist would save ${money(total)} in total.</p>
    <div class="pick-list">${cards}</div>
    <div class="results-actions">
      <a class="btn btn-primary" href="#/quiz">Retake the quiz</a>
      <a class="btn btn-ghost" href="#board">Browse the full board instead</a>
    </div>
  </section>`;
}

export function dealView(d) {
  const others = DEALS.filter((x) => x.cat === d.cat && x.id !== d.id).slice(0, 3);
  return `<section class="deal-page">
    <p class="crumbs"><a href="#/">← All ${DEALS.length} deals</a> · ${esc(d.cat)}</p>
    <h1>${esc(d.name)}</h1>
    <p class="deal-store big">${esc(d.store)} · checked ${esc(CHECKED_ON)}</p>
    <div class="deal-detail">
      <div class="deal-detail-main">
        <p class="deal-blurb big">${esc(d.blurb)}</p>
        <h2>Why it&rsquo;s ${esc(VERDICT_LABEL[d.verdict].toLowerCase())}</h2>
        <p>${esc(d.evidence)}</p>
        <p class="deal-source">Source: ${esc(d.source)}. ${esc(CHECKED_NOTE)}</p>
        ${d.note ? `<p class="deal-note">${esc(d.note)}</p>` : ''}
        <h2>What it&rsquo;s good for</h2>
        <p class="gift-tags">${d.tags.map((t) => `<span class="tag">${esc(t.replace(/-/g, ' '))}</span>`).join(' ')}</p>
      </div>
      <aside class="deal-detail-side">
        <div class="price-now big">${money(d.price)}${d.cat === 'Streaming' ? '<span class="per-mo">/mo</span>' : ''}</div>
        <div class="price-was">usual price ${money(d.was)}</div>
        <div class="price-save big">You save ${money(saving(d))} (${pctOff(d)}% off)</div>
        ${verdictBadge(d)}
        <p class="verdict-explain">${esc(VERDICT_NOTE[d.verdict])}</p>
        <a class="btn btn-primary block" href="${esc(d.url)}" target="_blank" rel="noopener">Shop at ${esc(d.store)} ↗</a>
        <p class="side-note">The link opens the product search at ${esc(d.store)} — always check the price at checkout before you buy.</p>
      </aside>
    </div>
    <h2>More ${esc(d.cat.toLowerCase())} deals</h2>
    <div class="deal-list">${others.map((o, i) => dealCard(o, rankedBySavings().indexOf(o) + 1)).join('')}</div>
  </section>`;
}

export function notFoundView() {
  return `<section class="empty-page"><h1>That page isn&rsquo;t on the board</h1><p>The deal may have sold out, or the link may be mistyped.</p><a class="btn btn-primary" href="#/">Back to all deals</a></section>`;
}
