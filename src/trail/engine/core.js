// Paper Trail rules and state. Pure: no DOM, no Math.random, no clock.
// apply(state, seat, action) -> { state, events } | { error }
const PT = (() => {
  const K = typeof PT_CARDS !== 'undefined' ? PT_CARDS : require('./cards.js');
  const B = typeof PT_BOTS !== 'undefined' ? PT_BOTS : require('./bots.js');
  const { WORDS, VALUES, NAMES, DEPTS, LEX } = K.C;
  // tuning: sim/trail/run.js
  const T = { quarters: 5, passes: 3, target: { 4: 30, 5: 39, 6: 43 }, clean: 0.2, claw: 5, wrong: 3, voteAt: 8 };
  const LEXKEY = ['a', 't', 'm'];

  // ---------- rng (s.rs) ----------
  function rand(s) {
    let t = (s.rs = (s.rs + 0x6D2B79F5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const ri = (s, n) => Math.floor(rand(s) * n);
  function shuffle(s, a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(s, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const range = n => [...Array(n).keys()];
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

  // ---------- cards ----------
  // words for one suit and value: company words surface early, the pool refills when dry
  function word(s, suit, v) {
    const key = suit + ':' + v;
    if (!s.bag[key] || !s.bag[key].length) {
      const own = (LEX[s.co] || LEX.op)[LEXKEY[suit]].filter(w => w[1] === v).map(w => w[0]);
      const pool = shuffle(s, (WORDS[suit][v] || []).filter(w => !own.includes(w)));
      for (const w of own) pool.splice(ri(s, Math.ceil(pool.length / 2) + 1), 0, w);
      s.bag[key] = pool;
    }
    return s.bag[key].shift();
  }
  // a quarter's cards for one suit; Modifier zeros are effect cards
  function suitCards(s, suit, count) {
    // one 24-card deck per suit runs across quarters, reshuffled when it runs dry
    const d = s.deck[suit];
    return range(count).map(() => { if (!d.length) d.push(...shuffle(s, VALUES)); return d.shift(); }).map(v => {
      if (suit === 2 && v === 0) { const f = K.FX[ri(s, K.FX.length)]; return { s: suit, w: f[0], v: f[2], fx: f[1] }; }
      return { s: suit, w: word(s, suit, v), v };
    });
  }

  // ---------- setup ----------
  function newGame(o = {}) {
    const n = clamp(o.players || 5, 4, 6);
    const s = { rs: (o.seed == null ? 1 : o.seed) | 0, n, co: K.COS.includes(o.co) ? o.co : null, spectate: !!o.spectate, T, quarters: T.quarters,
      q: 0, profit: 0, target: T.target[n], phase: 'desk', pass: 0, P: [], F: [], res: null, hist: [], bag: {}, deck: [[], [], []], end: null };
    if (!s.co) s.co = K.COS[ri(s, K.COS.length)];
    const names = shuffle(s, NAMES);
    for (const i of range(n)) s.P.push({ name: i === 0 && !s.spectate ? (o.name || 'You') : names[i], human: i === 0 && !s.spectate, mole: false, hand: [], stickers: [], net: 0, sus: range(n).map(() => 0) });
    // Headcount Memo: sometimes there is no Mole at all
    let moles = rand(s) < T.clean ? 0 : n >= 6 && rand(s) < 0.5 ? 2 : 1;
    if (o.role === 'loyal' && moles >= n - 1) moles = n - 2;
    let seats = shuffle(s, range(n));
    if (o.role === 'mole') { moles = Math.max(1, moles); seats = [0].concat(seats.filter(x => x)); }
    if (o.role === 'loyal') seats = seats.filter(x => x);
    for (const i of seats.slice(0, moles)) s.P[i].mole = true;
    s.ceo0 = ri(s, n);
    startQuarter(s);
    return s;
  }
  function startQuarter(s) {
    s.q++; s.pass = 0; s.res = null; s.pulled = null; s.phase = 'desk';
    s.ceo = (s.ceo0 + s.q - 1) % s.n;
    s.ring = shuffle(s, range(s.n));
    const deck = [0, 1, 2].map(suit => suitCards(s, suit, 2 * s.n));
    s.F = range(s.n).map(j => {
      const cards = deck.map(d => d[j]);
      return { j, dept: DEPTS[j], cards, draft: cards.slice(), route: range(T.passes).map(k => holder(s, j, k)), log: [] };
    });
    for (const i of range(s.n)) s.P[i].hand = deck.map(d => d[s.n + i]);
  }
  // folders move one seat round the ring each pass
  const holder = (s, j, k) => s.ring[(j + k) % s.n];
  const folderAt = (s, seat) => s.F[((s.ring.indexOf(seat) - s.pass) % s.n + s.n) % s.n];

  // ---------- a pass: everyone swaps one word at once ----------
  function doPass(s, humanSlot) {
    const picks = range(s.n).map(i => (s.P[i].human ? humanSlot : B.pick(s, i, folderAt(s, i), () => rand(s))));
    for (const i of range(s.n)) {
      const f = folderAt(s, i), p = s.P[i], slot = picks[i], before = K.ev(f.cards), out = f.cards[slot];
      f.cards[slot] = p.hand[slot]; p.hand[slot] = out;
      const d = K.ev(f.cards) - before;
      f.log.push({ seat: i, slot, out, in: f.cards[slot], d });
      p.net += d;
    }
    s.pass++;
    if (s.pass === T.passes) closeBooks(s);
  }
  function closeBooks(s) {
    s.res = s.F.map(f => {
      const luck = f.cards.map(c => (c.v === 'V' ? (rand(s) < 0.5 ? 2 : -2) : 0));
      const res = { j: f.j, dept: f.dept, cards: f.cards, draft: f.draft, route: f.route, log: f.log, evDraft: K.ev(f.draft), evFinal: K.ev(f.cards),
        value: K.score(f.cards, luck), gamble: f.cards.some(c => c.v === 'V'), pulled: false, note: null };
      res.note = B.note(s, res, () => rand(s));
      return res;
    });
    s.qprofit = s.res.reduce((a, r) => a + r.value, 0);
    s.profit += s.qprofit;
    s.phase = 'reveal';
  }
  function doPull(s, j) {
    const res = s.res[j];
    res.pulled = true; s.pulled = j;
    for (const l of res.log) s.P[l.seat].stickers.push(K.sticker(l.d));
    s.phase = 'pulled';
  }
  function closeQuarter(s) {
    B.learn(s);
    s.hist.push({ q: s.q, ceo: s.ceo, profit: s.qprofit, res: s.res });
    if (s.q === s.quarters) s.phase = 'vote'; else startQuarter(s);
  }
  // year end: name the Mole, or nobody
  function doVote(s, humanVote) {
    const votes = range(s.n).map(i => (s.P[i].human ? humanVote : B.vote(s, i, () => rand(s))));
    const tally = range(s.n).map(i => votes.filter(v => v === i).length);
    const top = Math.max(...tally), named = top >= Math.floor(s.n / 2) && tally.filter(x => x === top).length === 1 ? tally.indexOf(top) : -1;
    const moles = range(s.n).filter(i => s.P[i].mole), before = s.profit;
    let swing = 0;
    if (named >= 0) swing = s.P[named].mole ? T.claw : -T.wrong;
    s.profit += swing;
    const made = s.profit >= s.target;
    // best record on the winning side: Moles are paid for damage
    const side = range(s.n).filter(i => (made ? !s.P[i].mole : moles.length ? s.P[i].mole : true));
    const star = side.reduce((a, b) => ((made || !moles.length ? s.P[b].net > s.P[a].net : s.P[b].net < s.P[a].net) ? b : a));
    s.end = { votes, tally, named, right: named >= 0 && s.P[named].mole, swing, before, made, moles, star, winners: made ? 'loyal' : moles.length ? 'moles' : 'nobody' };
    s.phase = 'end';
  }

  // ---------- the one door ----------
  function needsHuman(s) {
    if (s.spectate || s.phase === 'end') return false;
    return s.phase === 'desk' || s.phase === 'vote' || (s.phase === 'pull' && s.P[s.ceo].human);
  }
  function apply(state, seat, a) {
    const s = JSON.parse(JSON.stringify(state)), E = [];
    s.T = T;
    const human = s.P[seat] && s.P[seat].human;
    if (s.phase === 'end') return { error: 'The year is over.' };
    if (a.type === 'swap') {
      if (s.phase !== 'desk' || !human) return { error: 'Nothing to swap.' };
      if (![0, 1, 2].includes(a.slot)) return { error: 'Pick a word.' };
      doPass(s, a.slot);
    } else if (a.type === 'pull') {
      if (s.phase !== 'pull' || seat !== s.ceo || !human) return { error: 'Only the CEO pulls a file.' };
      if (!s.res[a.folder]) return { error: 'No such file.' };
      doPull(s, a.folder);
    } else if (a.type === 'vote') {
      if (s.phase !== 'vote' || !human) return { error: 'Not yet.' };
      if (a.who !== -1 && (!s.P[a.who] || a.who === seat)) return { error: 'Name someone else, or nobody.' };
      doVote(s, a.who);
    } else if (a.type === 'advance') {
      if (needsHuman(s)) return { error: 'Waiting on you.' };
      if (s.phase === 'desk') doPass(s, null);
      else if (s.phase === 'reveal') s.phase = 'pull';
      else if (s.phase === 'pull') doPull(s, B.pull(s, s.ceo, () => rand(s)));
      else if (s.phase === 'pulled') closeQuarter(s);
      else if (s.phase === 'vote') doVote(s, null);
    } else return { error: 'Unknown action.' };
    E.push({ kind: s.phase });
    return { state: s, events: E };
  }
  // what a seat may see of a finished folder: each handler's delta, or null
  const trail = (res, seat) => B.knows(res, seat).map((k, i) => ({ seat: res.route[i], d: k.sure ? res.log[i].d : null }));

  return { T, newGame, apply, needsHuman, folderAt, trail, options: B.options, ev: K.ev, score: K.score, sentence: K.sentence, COS: K.COS };
})();
if (typeof module !== 'undefined') module.exports = PT;
