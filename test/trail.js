// Paper Trail: bot games finish at every table size, and a scripted human can reach every action.
const assert = require('assert');
const PT = require('../src/trail/engine/core.js');

function play(o, human) {
  let s = PT.newGame(o), steps = 0;
  while (s.phase !== 'end') {
    assert(++steps < 500, 'game did not finish');
    const a = PT.needsHuman(s) ? human(s) : { type: 'advance' };
    const r = PT.apply(s, 0, a);
    assert(!r.error, `${s.phase}: ${r.error}`);
    s = r.state;
  }
  return s;
}

for (const players of [4, 5, 6]) for (let seed = 1; seed <= 40; seed++) {
  const s = play({ players, seed, spectate: true });
  assert.strictEqual(s.hist.length, s.quarters);
  assert.strictEqual(s.hist.reduce((a, h) => a + h.profit, 0) + s.end.swing, s.profit);
  for (const h of s.hist) {
    assert.strictEqual(h.res.length, players);
    for (const r of h.res) {
      assert.strictEqual(r.log.length, PT.T.passes);
      assert.deepStrictEqual(r.cards.map(c => c.s), [0, 1, 2]);
      assert.strictEqual(r.evDraft + r.log.reduce((a, l) => a + l.d, 0), r.evFinal);
      // a handler always knows their own swap
      for (const seat of r.route) assert(PT.trail(r, seat).find(t => t.seat === seat).d != null);
    }
    assert.strictEqual(h.res.filter(r => r.pulled).length, 1);
  }
  assert(s.end.moles.length <= 2 && ['loyal', 'moles', 'nobody'].includes(s.end.winners));
}

// a human at seat 0: swaps, pulls as CEO, votes
let pulls = 0;
for (let seed = 1; seed <= 12; seed++) for (const role of ['mole', 'loyal']) {
  const s = play({ players: 5, seed, role }, st => {
    if (st.phase === 'desk') return { type: 'swap', slot: (seed + st.pass) % 3 };
    if (st.phase === 'pull') { pulls++; return { type: 'pull', folder: seed % 5 }; }
    return { type: 'vote', who: seed % 3 ? 1 + seed % 4 : -1 };
  });
  assert.strictEqual(s.P[0].mole, role === 'mole');
}
assert(pulls > 0, 'the human never sat as CEO');

// bad input is refused and leaves the state alone
const g = PT.newGame({ players: 4, seed: 3 }), snap = JSON.stringify(g);
assert(PT.apply(g, 0, { type: 'swap', slot: 5 }).error);
assert(PT.apply(g, 0, { type: 'advance' }).error);
assert(PT.apply(g, 1, { type: 'swap', slot: 0 }).error);
assert.strictEqual(JSON.stringify(g), snap);
// same seed, same year
assert.deepStrictEqual(play({ players: 5, seed: 9, spectate: true }), play({ players: 5, seed: 9, spectate: true }));
console.log('trail ok');
