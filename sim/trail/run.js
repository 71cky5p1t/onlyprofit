// Paper Trail balance: node sim/trail/run.js [games]
const PT = require('../../src/trail/engine/core.js');
const G = +process.argv[2] || 3000, pct = (a, b) => (b ? (100 * a / b).toFixed(0) + '%' : '-');
for (const n of [4, 5, 6]) {
  const t = { g: 0, win: 0, mg: 0, mwin: 0, cg: 0, cwin: 0, right: 0, wrong: 0, none: 0, cwrong: 0, pre: 0, lneg: 0, lsw: 0, mneg: 0, msw: 0, flip: 0, profit: [] };
  for (let seed = 1; seed <= G; seed++) {
    let s = PT.newGame({ players: n, seed, spectate: true });
    while (s.phase !== 'end') s = PT.apply(s, 0, { type: 'advance' }).state;
    const e = s.end, m = e.moles.length > 0;
    t.g++; t.win += e.made; t.profit.push(e.before);
    if (m) { t.mg++; t.mwin += e.made; t.right += e.right; t.wrong += e.named >= 0 && !e.right; t.none += e.named < 0; t.flip += (e.before >= s.target) !== e.made; }
    else { t.cg++; t.cwin += e.made; t.cwrong += e.named >= 0; }
    for (const h of s.hist) for (const r of h.res) for (const l of r.log) {
      if (s.P[l.seat].mole) { t.msw++; t.mneg += l.d < 0; } else { t.lsw++; t.lneg += l.d < 0; }
    }
  }
  t.profit.sort((a, b) => a - b);
  const q = p => t.profit[Math.floor(p * t.profit.length)];
  console.log(`${n}p target ${PT.T.target[n]}: company ${pct(t.win, t.g)} | with Mole ${pct(t.mwin, t.mg)}, clean ${pct(t.cwin, t.cg)} | Mole named ${pct(t.right, t.mg)}, wrong ${pct(t.wrong, t.mg)}, nobody ${pct(t.none, t.mg)} | clean games wrongly naming ${pct(t.cwrong, t.cg)} | vote flips result ${pct(t.flip, t.mg)} | harmful swaps: loyal ${pct(t.lneg, t.lsw)}, Mole ${pct(t.mneg, t.msw)} | profit p10/50/90 ${q(.1)}/${q(.5)}/${q(.9)}`);
}
