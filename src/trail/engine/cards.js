// Paper Trail cards: scoring and the words shared with the main deck. Data and pure helpers only.
const PT_CARDS = (() => {
  const C = typeof OP_CONTENT !== 'undefined' ? OP_CONTENT : require('../../engine/content.js');
  // effect Modifiers: [word, effect, own value]
  const FX = [['With Thoughts and Prayers', 'null', -1], ['Retroactively', 'x2', -2], ["Per Legal's Advice", 'shield', -1], ['Ironically', 'flip', 0]];
  const COS = ['op', 'granny', 'clown', 'widow', 'kidney', 'stepdad'];
  const val = c => (c.v === 'V' ? 0 : c.v);
  // luck[i] replaces a gamble card's value at the reveal
  function score(cs, luck) {
    const v = cs.map((c, i) => (c.v === 'V' && luck ? luck[i] : val(c)));
    const [a, b, own] = v, fx = cs[2].fx;
    if (fx === 'null') return own;
    if (fx === 'x2') return own + 2 * (a + b);
    if (fx === 'shield') return own + Math.max(0, a) + Math.max(0, b);
    if (fx === 'flip') return own - (a + b);
    return a + b + own;
  }
  const ev = cs => score(cs);
  const sentence = cs => cs.map(c => c.w).join(' ');
  // what an audited swap earns on the name badge
  const sticker = d => (d >= 2 ? 'GREAT WORK' : d === 1 ? 'TEAM PLAYER' : d >= -1 ? 'ACCEPTABLE!' : 'PLEASE EXPLAIN');
  return { C, FX, COS, val, score, ev, sentence, sticker };
})();
if (typeof module !== 'undefined') module.exports = PT_CARDS;
