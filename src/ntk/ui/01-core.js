// Need to Know UI: one phone handed round the table. State, the engine door, input wiring.
const app = document.getElementById('app');
const Q = new URLSearchParams(location.search);
const ui = { s: null, names: (Q.get('names') || ',,,').split(',').slice(0, NK.T.max), open: false, pick: null, shown: 0, all: false, ten: false, draft: '', amt: '', last: null, fresh: '' };
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nm = i => ui.s.P[i].name;
const staffed = () => ui.names.filter(x => x.trim()).length;
const NEUTRAL = ['#2B3A55', '#18233A'];

function start() {
  if (staffed() < NK.T.min) return;
  const seed = Q.has('seed') ? +Q.get('seed') : Math.floor(Math.random() * 2 ** 31);
  ui.s = NK.newGame({ names: ui.names, seed, avoid: ui.last });
  ui.last = ui.s.co;
  reset(); render();
}
function reset() { Object.assign(ui, { open: false, pick: null, ten: false, draft: '', amt: '', fresh: '' }); }
function act(a) {
  const r = NK.apply(ui.s, ui.s.seat, a);
  if (r.error) return false;
  const was = ui.s.phase;
  ui.s = r.state; reset();
  if (ui.s.phase === 'read' && was !== 'read') { ui.shown = 0; ui.all = false; }
  ui.fresh = ui.s.phase !== was ? ui.s.phase : '';
  render();
  return true;
}
// the company's colour stays hidden until the year is over
function paint() {
  const c = ui.s && ui.s.phase === 'end' ? [NK.co(ui.s.co).accent, '#00000055'] : NEUTRAL, r = document.documentElement;
  r.style.setProperty('--brand', c[0]); r.style.setProperty('--brand-lo', ui.s && ui.s.phase === 'end' ? `color-mix(in srgb, ${c[0]} 62%, #000)` : c[1]);
}
function render() {
  const s = ui.s, p = s && s.phase;
  document.body.dataset.screen = p || 'title';
  paint();
  app.innerHTML = !s ? vTitle() : p === 'read' ? vRead() : p === 'end' ? vEnd() : p === 'guess' ? (ui.open ? vGuess() : vCaught())
    : !ui.open ? vPass() : p === 'brief' ? vBrief() : p === 'write' ? vWrite() : vVote();
  const sc = app.querySelector('[data-scene]');
  if (sc && typeof OPS !== 'undefined') OPS.mount(sc, sc.dataset.scene, { time: 'dusk', cut: true });
  const line = app.querySelector('#line');
  if (line && ui.fresh === 'open') line.focus();
  const n = app.querySelector('.new');
  if (n) n.scrollIntoView({ block: 'center', behavior: 'smooth' });
  ui.fresh = '';
}
function readNext() {
  const total = ui.s.n * NK.T.lines;
  if (ui.shown < total) ui.shown++; else ui.all = true;
  ui.fresh = 'line'; render(); if (ui.all) scrollTo(0, 0);
}
app.addEventListener('click', e => {
  const b = e.target.closest('[data-do]');
  if (!b || b.disabled) return;
  const d = b.dataset, v = d.v == null ? null : d.v;
  if (d.do === 'start') start();
  else if (d.do === 'desk') { ui.names.push(''); render(); app.querySelector('.nm:last-of-type').focus(); }
  else if (d.do === 'open') { ui.open = true; ui.fresh = 'open'; render(); }
  else if (d.do === 'seen') act({ type: 'seen' });
  else if (d.do === 'ten') { ui.ten = !ui.ten; render(); }
  else if (d.do === 'hand') act({ type: 'line', text: ui.draft, amt: ui.amt });
  else if (d.do === 'read') readNext();
  else if (d.do === 'tovote') act({ type: 'next' });
  else if (d.do === 'name') { ui.pick = ui.pick === +v ? null : +v; render(); }
  else if (d.do === 'vote' && ui.pick != null) act({ type: 'vote', who: ui.pick });
  else if (d.do === 'co') { ui.pick = ui.pick === v ? null : v; render(); }
  else if (d.do === 'guess' && ui.pick != null) act({ type: 'guess', co: ui.pick });
  else if (d.do === 'again') start();
  else if (d.do === 'staff') { ui.s = null; render(); }
});
// typing never re-renders: the field keeps focus and the tray wakes up
app.addEventListener('input', e => {
  const t = e.target;
  if (t.classList.contains('nm')) { ui.names[+t.dataset.i] = t.value; app.querySelector('[data-do=start]').disabled = staffed() < NK.T.min; }
  else if (t.id === 'line') { ui.draft = t.value; app.querySelector('[data-do=hand]').disabled = !t.value.trim(); }
  else if (t.id === 'amt') { t.value = t.value.replace(/[^\d]/g, ''); ui.amt = t.value; }
});
app.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  if (e.target.id === 'line' || e.target.id === 'amt') { e.preventDefault(); if (ui.draft.trim()) act({ type: 'line', text: ui.draft, amt: ui.amt }); }
  else if (e.target.classList.contains('nm')) { e.preventDefault(); const n = app.querySelectorAll('.nm')[+e.target.dataset.i + 1]; if (n) n.focus(); else e.target.blur(); }
});
