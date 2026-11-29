// Paper Trail bots: which word to swap, what they believe, who they blame. Pure; randomness comes in as r().
const PT_BOTS = (() => {
  const K = typeof PT_CARDS !== 'undefined' ? PT_CARDS : require('./cards.js');
  // profit change for swapping each slot
  function options(f, hand) {
    const base = K.ev(f.cards);
    return [0, 1, 2].map(i => { const cs = f.cards.slice(); cs[i] = hand[i]; return K.ev(cs) - base; });
  }
  const among = (r, a) => a[Math.floor(r() * a.length)];
  function pick(s, seat, f, r) {
    const p = s.P[seat], d = options(f, p.hand), lo = Math.min(...d), hi = Math.max(...d);
    if (p.mole) {
      // lie low once a sticker lands, go loud in the last quarter
      const heat = p.stickers.filter(x => x === 'PLEASE EXPLAIN').length;
      const nerve = s.q === s.quarters ? 0.85 : heat ? 0.3 : 0.6;
      if (lo <= -2 && r() < nerve) return d.indexOf(lo);
    }
    const slack = r() < 0.12 ? 1 : 0;
    return among(r, [0, 1, 2].filter(i => d[i] >= hi - slack));
  }
  // what seat i can know about a finished folder: a handler sees the totals before and after their own turn
  function knows(res, i) {
    const pos = res.route.indexOf(i), d = res.log.map(l => l.d), all = d.map((_, k) => k);
    if (res.pulled) return d.map(x => ({ d: x, sure: true }));
    const groups = pos < 0 ? [all] : [all.filter(k => k < pos), [pos], all.filter(k => k > pos)];
    const out = [];
    for (const g of groups) { const sum = g.reduce((a, k) => a + d[k], 0); for (const k of g) out[k] = { d: sum / g.length, sure: g.length === 1 }; }
    return out;
  }
  // end of quarter: every bot updates its suspicions
  function learn(s) {
    for (let i = 0; i < s.n; i++) {
      const p = s.P[i];
      if (p.human) continue;
      for (const res of s.res) {
        const kn = knows(res, i);
        res.route.forEach((seat, k) => {
          if (seat === i) return;
          const { d, sure } = kn[k];
          p.sus[seat] += d < 0 ? -d * (sure ? (d <= -3 ? 1.3 : 1) : 0.8) : -d * (sure ? 0.3 : 0.15);
        });
        const n = res.note;
        if (n && n.by !== i && !n.self) {
          const truth = kn.every(x => x.sure);
          if (truth) { if (res.log[res.route.indexOf(n.about)].d > -2) p.sus[n.by] += 3; }
          else if (n.about !== i) p.sus[n.about] += p.sus[n.by] < 3 ? 1 : 0.3;
          else p.sus[n.by] += 2;
        }
      }
    }
  }
  // the middle handler saw everything; they may leave a note on a policy that tanked
  function note(s, res, r) {
    const w = res.route[res.route.length - 1 >> 1 || res.route.length - 1], p = s.P[w];
    if (p.human) return null;
    const worst = res.log.reduce((a, l) => (l.d < a.d ? l : a));
    if (worst.d > -2) return null;
    if (!p.mole) return worst.seat === w ? { by: w, about: w, self: true } : { by: w, about: worst.seat };
    if (!s.P[worst.seat].mole) return { by: w, about: worst.seat };
    const fall = res.route.filter(x => !s.P[x].mole);
    return fall.length && r() < 0.7 ? { by: w, about: among(r, fall) } : null;
  }
  // which file the CEO pulls
  function pull(s, seat, r) {
    const p = s.P[seat];
    const drop = res => res.evDraft - res.evFinal;
    const open = s.res.filter(res => !knows(res, seat).every(k => k.sure));
    const pool = open.length ? open : s.res;
    if (p.mole) {
      const safe = pool.filter(res => !res.log.some(l => s.P[l.seat].mole && l.d < 0));
      const frame = safe.filter(res => res.log.some(l => l.d < 0));
      return among(r, frame.length ? frame : safe.length ? safe : pool).j;
    }
    return pool.reduce((a, b) => (drop(b) > drop(a) ? b : a)).j;
  }
  function vote(s, seat, r) {
    const p = s.P[seat];
    const rank = [...Array(s.n).keys()].filter(x => x !== seat && !(p.mole && s.P[x].mole)).sort((a, b) => p.sus[b] - p.sus[a]);
    const top = rank[0], gap = p.sus[top] - (rank[1] == null ? 0 : p.sus[rank[1]]);
    if (p.mole) return p.sus[top] >= 2 || r() < 0.5 ? top : -1;
    return p.sus[top] >= s.T.voteAt && gap >= 1 ? top : -1;
  }
  return { options, pick, knows, learn, note, pull, vote };
})();
if (typeof module !== 'undefined') module.exports = PT_BOTS;
