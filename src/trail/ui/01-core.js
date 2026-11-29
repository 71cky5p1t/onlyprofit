// Paper Trail UI: state, the engine door, the bot clock. Screens live in the files after this one.
const app = document.getElementById('app');
const Q = new URLSearchParams(location.search);
const SPEED = Q.has('fast') ? 0.3 : 1;
const ui = { screen: 'title', s: null, seats: +Q.get('seats') || 5, co: PT.COS[Math.floor(Math.random() * PT.COS.length)], sel: null, shown: 0, wipe: null, pick: null, fresh: '' };
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
const me = () => ui.s.P[0];
const nm = i => ui.s.P[i].name;

function start() {
  const seed = Q.has('seed') ? +Q.get('seed') : Math.floor(Math.random() * 2 ** 31);
  ui.s = PT.newGame({ players: ui.seats, seed, co: ui.co, role: Q.has('mole') ? 'mole' : Q.has('loyal') ? 'loyal' : null });
  ui.sel = null; ui.shown = 0; ui.pick = null;
  ui.screen = 'memo';
  applyBrand(); render();
}
function act(a) {
  const before = ui.s, r = PT.apply(ui.s, 0, a);
  if (r.error) return false;
  ui.s = r.state; ui.sel = null;
  after(before);
  return true;
}
// what just changed decides the animation and the next timer
function after(before) {
  const s = ui.s;
  ui.fresh = s.phase !== before.phase ? s.phase : s.pass !== before.pass ? 'pass' : '';
  if (s.phase === 'end') ui.screen = 'end';
  else if (s.phase === 'vote') ui.screen = 'vote';
  else if (s.phase === 'reveal' && before.phase === 'desk') { ui.shown = 0; tick(900); }
  else if (s.phase === 'desk' && s.q !== before.q) wipe();
  render();
  if (s.phase === 'pull' && !PT.needsHuman(s)) later(() => act({ type: 'advance' }), 1500);
}
let timer = null;
const later = (f, ms) => { clearTimeout(timer); timer = setTimeout(f, ms * SPEED); };
// policies are read out one at a time
function tick(ms) {
  later(() => {
    ui.shown++; ui.fresh = 'pol'; render();
    if (ui.shown < ui.s.n) tick(1700); else later(() => act({ type: 'advance' }), 1300);
  }, ms);
}
function skipReveal() {
  if (ui.s.phase !== 'reveal') return;
  ui.shown = ui.s.n; clearTimeout(timer); act({ type: 'advance' });
}
// stripes sweep the desk between quarters
function wipe() {
  ui.wipe = ui.s.q;
  setTimeout(() => { ui.wipe = null; ui.fresh = 'pass'; render(); }, 1500 * SPEED);
}

function render() {
  document.body.dataset.screen = ui.screen;
  app.innerHTML = ui.screen === 'title' ? vTitle() : ui.screen === 'memo' ? vMemo() : ui.screen === 'vote' ? vVote() : ui.screen === 'end' ? vEnd() : vGame();
  const n = app.querySelector('.pol.new, .pol.lift');
  if (n) n.scrollIntoView({ block: 'center', behavior: 'smooth' });
}
app.addEventListener('click', e => {
  const b = e.target.closest('[data-do]');
  if (!b || b.disabled) return;
  const d = b.dataset, v = d.v == null ? null : +d.v;
  if (d.do === 'seats') { ui.seats = v; render(); }
  else if (d.do === 'start') start();
  else if (d.do === 'clockin') { ui.screen = 'game'; ui.fresh = 'pass'; wipe(); render(); }
  else if (d.do === 'sel') { ui.sel = ui.sel === v ? null : v; ui.fresh = ''; render(); }
  else if (d.do === 'pass' && ui.sel != null) act({ type: 'swap', slot: ui.sel });
  else if (d.do === 'skip') skipReveal();
  else if (d.do === 'pull') act({ type: 'pull', folder: v });
  else if (d.do === 'next') act({ type: 'advance' });
  else if (d.do === 'name') { ui.pick = ui.pick === v ? null : v; render(); }
  else if (d.do === 'vote' && ui.pick != null) act({ type: 'vote', who: ui.pick });
  else if (d.do === 'again') { ui.co = PT.COS[Math.floor(Math.random() * PT.COS.length)]; ui.screen = 'title'; ui.s = null; applyBrand(); render(); }
});
