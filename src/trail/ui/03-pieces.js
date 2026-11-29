// Shared pieces: cards, the policy sentence, name badges, delta chips.
const SUIT = ['a', 't', 'm'];
const MARK = { 2: '++', 1: '+', 0: '·', '-1': '−', '-2': '−−' };
const FXTAG = { null: 'cancels it', x2: 'doubles it', shield: 'no losses', flip: 'flips it' };
const tone = v => (v === 'V' ? 'q' : v > 0 ? 'up' : v < 0 ? 'dn' : 'nil');
// a card is laid out once; long words squeeze
function card(c, o = {}) {
  const len = Math.max(...c.w.split(' ').map(w => w.length));
  const tag = o.do ? 'button' : 'div';
  return `<${tag} class="card s-${SUIT[c.s]} ${c.fx ? 'fx' : ''} ${o.cls || ''}" style="--len:${len}" ${o.do ? `data-do="${o.do}" data-v="${o.v}"` : ''}>
    <span class="w">${esc(c.w)}</span>
    ${c.fx ? `<span class="tape">${FXTAG[c.fx]}</span>` : ''}
    <span class="v ${tone(c.v)}">${c.v === 'V' ? '?' : MARK[c.v]}</span></${tag}>`;
}
// the policy as one sentence, highlighted by suit
const line = cs => cs.map(c => `<span class="hl h-${SUIT[c.s]}">${esc(c.w)}</span>`).join(' ');
const total = (v, cls = '') => `<b class="tot ${v > 0 ? 'up' : v < 0 ? 'dn' : 'nil'} ${cls}">${fmt(v)}</b>`;
function badge(i, o = {}) {
  const s = ui.s, p = s.P[i];
  const st = p.stickers.slice(-3).map((t, k) => `<i class="stk ${t === 'PLEASE EXPLAIN' ? 'bad' : ''}" style="--r:${(k * 37 + i * 13) % 9 - 4}deg">${t}</i>`).join('');
  const tag = o.do ? 'button' : 'div';
  return `<${tag} class="badge ${i === 0 ? 'me' : ''} ${o.cls || ''}" ${o.do ? `data-do="${o.do}" data-v="${i}"` : ''}>
    ${s.ceo === i && !o.plain ? '<i class="ceo">CEO</i>' : ''}<span class="hello">HELLO</span><b>${esc(p.name)}</b>${o.extra || ''}<span class="stks">${st}</span></${tag}>`;
}
// one handler on a finished policy: their change, or a black bar
function chip(t) {
  const who = `<span class="who">${esc(nm(t.seat))}</span>`;
  return t.d == null ? `<span class="chip ink">${who}<i class="bar"></i></span>` : `<span class="chip ${t.d > 0 ? 'up' : t.d < 0 ? 'dn' : 'nil'}">${who}<b>${fmt(t.d)}</b></span>`;
}
