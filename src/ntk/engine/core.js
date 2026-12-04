// Need to Know rules and state. Pure: no DOM, no Math.random, no clock.
// Everyone knows the company except the Mole. apply(state, seat, action) -> { state } | { error }
const NK = (() => {
  const K = typeof NK_CONTENT !== 'undefined' ? NK_CONTENT : require('./content.js');
  const T = { lines: 3, min: 3, max: 8, len: 90 };

  function rand(s) {
    let t = (s.rs = (s.rs + 0x6D2B79F5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const ri = (s, n) => Math.floor(rand(s) * n);
  function shuffle(s, a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(s, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  function newGame(o = {}) {
    const names = (o.names || []).map(x => String(x).trim().slice(0, 12)).filter(Boolean).slice(0, T.max);
    while (names.length < T.min) names.push('Desk ' + (names.length + 1));
    const s = { rs: (o.seed == null ? 1 : o.seed) | 0, n: names.length, phase: 'brief', seat: 0, round: 0, votes: [], end: null };
    const pool = K.COS.filter(c => c.id !== o.avoid);
    s.co = pool[ri(s, pool.length)].id;
    s.mole = ri(s, s.n);
    s.P = names.map((name, i) => ({ name, mole: i === s.mole }));
    s.docs = shuffle(s, K.DOCS).slice(0, s.n).map(d => ({ ...d, lines: [] }));
    return s;
  }
  // documents move one desk along each round
  const desk = (s, seat = s.seat) => s.docs[((seat - s.round) % s.n + s.n) % s.n];
  const co = id => K.COS.find(c => c.id === id);

  function closeVote(s) {
    const tally = s.P.map((_, i) => s.votes.filter(v => v === i).length);
    const top = Math.max(...tally), named = tally.filter(x => x === top).length === 1 ? tally.indexOf(top) : -1;
    s.end = { tally, named, caught: named === s.mole, guess: null, right: false, winners: 'mole', how: 'escaped' };
    // a caught Mole gets one guess at the company
    s.phase = s.end.caught ? 'guess' : 'end';
  }
  function apply(state, seat, a) {
    const s = JSON.parse(JSON.stringify(state));
    if (s.phase === 'end') return { error: 'The game is over.' };
    if (a.type === 'next' && s.phase === 'read') { s.phase = 'vote'; s.seat = 0; return { state: s }; }
    if (a.type === 'guess' && s.phase === 'guess') {
      if (!co(a.co)) return { error: 'Pick a company.' };
      const right = a.co === s.co;
      Object.assign(s.end, { guess: a.co, right, winners: right ? 'mole' : 'loyal', how: right ? 'guessed' : 'caught' });
      s.phase = 'end';
      return { state: s };
    }
    if (seat !== s.seat) return { error: 'Not your turn.' };
    if (a.type === 'seen' && s.phase === 'brief') {
      if (++s.seat === s.n) { s.phase = 'write'; s.seat = 0; }
    } else if (a.type === 'line' && s.phase === 'write') {
      const text = String(a.text || '').trim().slice(0, T.len), d = desk(s);
      if (!text) return { error: 'Type something.' };
      const amt = d.amount ? String(a.amt || '').replace(/[^\d]/g, '').slice(0, 7) : '';
      d.lines.push({ by: seat, text, amt });
      if (++s.seat === s.n) { s.seat = 0; if (++s.round === T.lines) s.phase = 'read'; }
    } else if (a.type === 'vote' && s.phase === 'vote') {
      if (!s.P[a.who] || a.who === seat) return { error: 'Name someone else.' };
      s.votes.push(a.who);
      if (++s.seat === s.n) closeVote(s);
    } else return { error: 'Not now.' };
    return { state: s };
  }
  return { T, COS: K.COS, newGame, apply, desk, co };
})();
if (typeof module !== 'undefined') module.exports = NK;
