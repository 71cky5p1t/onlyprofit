// The working desk: masthead, staff, the folder on the blotter, your three words.
function mast() {
  const s = ui.s;
  // during the read-out the ticket counts up policy by policy
  const hidden = s.phase === 'reveal' ? s.res.slice(ui.shown).reduce((a, r) => a + r.value, 0) : 0;
  const profit = s.profit - hidden, pct = Math.max(0, Math.min(100, 100 * profit / s.target));
  return `<header class="mast">
    <div class="co">${markSVG()}<span>${esc(brand().name)}</span></div>
    <div class="qtab"><b>Q${s.q}</b><span>of ${s.quarters}</span></div>
    <div class="ticket ${ui.fresh === 'pol' ? 'bump' : ''}"><span class="label">Profit</span><b class="num">${profit}</b><span class="of num">/ ${s.target}</span><i style="--p:${pct}%"></i></div>
  </header>
  <div class="staff">${s.P.map((_, i) => badge(i)).join('')}</div>`;
}
function vGame() {
  const s = ui.s;
  const body = ui.wipe ? '' : s.phase === 'desk' ? vDesk() : vReveal();
  const w = ui.wipe ? `<div class="wipe"><div class="wipe-in"><b>Q${ui.wipe}</b><span>${esc(nm(s.ceo))} ${s.ceo === 0 ? 'are' : 'is'} CEO</span></div></div>` : '';
  return mast() + body + w;
}
function vDesk() {
  const s = ui.s, f = PT.folderAt(s, 0), hand = me().hand, sel = ui.sel;
  const cards = f.cards.slice(), mine = hand.slice();
  if (sel != null) { cards[sel] = hand[sel]; mine[sel] = f.cards[sel]; }
  const was = PT.ev(f.cards), now = PT.ev(cards);
  const slip = f.route.map((seat, k) => `<span class="${k < s.pass ? 'done' : k === s.pass ? 'now' : ''}">${esc(nm(seat))}</span>`).join('');
  const covered = k => f.log.filter(l => l.slot === k).length;
  return `<section class="blotter">
    <div class="folder ${ui.fresh === 'pass' ? 'in' : ''}">
      <div class="ftab">${esc(f.dept)}</div>
      <div class="slip">${slip}</div>
      <p class="line">${line(cards)} ${sel != null && now !== was ? `<s class="num">${fmt(was)}</s>` : ''}${total(now, 'num')}</p>
      <div class="slots">${cards.map((c, k) => card(c, { cls: (sel === k ? 'placed ' : '') + (covered(k) ? 'cov' : '') })).join('')}</div>
    </div>
    <div class="punch" aria-label="Swap ${s.pass + 1} of ${s.T.passes}">${[0, 1, 2].map(k => `<i class="${k < s.pass ? 'done' : k === s.pass ? 'now' : ''}"></i>`).join('')}<span>Your input matters*</span></div>
    <div class="hand ${ui.fresh === 'pass' ? 'in' : ''}">${mine.map((c, k) => card(c, { do: 'sel', v: k, cls: sel === k ? 'taken' : sel != null ? 'dim' : '' })).join('')}</div>
    <button class="tray" data-do="pass" ${sel == null ? 'disabled' : ''}><span>Pass it on</span></button>
  </section>`;
}
