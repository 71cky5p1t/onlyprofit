// Need to Know: scripted games reach every ending at every table size; bad input is refused.
const assert = require('assert');
const NK = require('../src/ntk/engine/core.js');
const names = n => ['Keith', 'Denise', 'Trevor', 'Moira', 'Shazza', 'Gav', 'Bev', 'Daz'].slice(0, n);

function play(n, seed, plan) {
  let s = NK.newGame({ names: names(n), seed });
  const go = a => { const r = NK.apply(s, s.seat, a); assert(!r.error, `${s.phase}: ${r.error}`); s = r.state; };
  assert.strictEqual(s.P.filter(p => p.mole).length, 1);
  assert.strictEqual(s.docs.length, n);
  for (let i = 0; i < n; i++) go({ type: 'seen' });
  assert.strictEqual(s.phase, 'write');
  for (let r = 0; r < NK.T.lines; r++) for (let i = 0; i < n; i++) {
    assert(!NK.desk(s).lines.some(l => l.by === s.seat), 'a desk saw the same document twice');
    go({ type: 'line', text: ` line ${r}.${i} `, amt: '$4,200' });
  }
  assert.strictEqual(s.phase, 'read');
  for (const d of s.docs) {
    assert.strictEqual(d.lines.length, NK.T.lines);
    assert.strictEqual(new Set(d.lines.map(l => l.by)).size, NK.T.lines);
    assert(d.lines.every(l => l.text === l.text.trim() && (d.amount ? l.amt === '4200' : l.amt === '')));
  }
  go({ type: 'next' });
  for (let i = 0; i < n; i++) go({ type: 'vote', who: plan.catch ? (i === s.mole ? (i + 1) % n : s.mole) : (i + 1) % n });
  if (plan.catch) {
    assert.strictEqual(s.phase, 'guess');
    go({ type: 'guess', co: plan.right ? s.co : NK.COS.find(c => c.id !== s.co).id });
  }
  assert.strictEqual(s.phase, 'end');
  return s;
}
for (let n = NK.T.min; n <= NK.T.max; n++) for (let seed = 1; seed <= 20; seed++) {
  assert.strictEqual(play(n, seed, { catch: true, right: false }).end.winners, 'loyal');
  assert.strictEqual(play(n, seed, { catch: true, right: true }).end.how, 'guessed');
  const e = play(n, seed, { catch: false }).end;
  assert(e.winners === 'mole' && e.how === 'escaped' && e.named === -1);
}
// the same company never comes up twice running, and every seat can be the Mole
const moles = new Set();
for (let seed = 1; seed <= 200; seed++) {
  const s = NK.newGame({ names: names(5), seed, avoid: 'mine' });
  assert.notStrictEqual(s.co, 'mine'); moles.add(s.mole);
}
assert.strictEqual(moles.size, 5);
// refusals leave the state alone
const g = NK.newGame({ names: names(4), seed: 3 }), snap = JSON.stringify(g);
assert(NK.apply(g, 1, { type: 'seen' }).error);
assert(NK.apply(g, 0, { type: 'line', text: 'early' }).error);
assert(NK.apply(g, 0, { type: 'vote', who: 1 }).error);
assert.strictEqual(JSON.stringify(g), snap);
assert.strictEqual(NK.newGame({ names: ['Solo'] }).n, NK.T.min);
console.log('ntk ok');
