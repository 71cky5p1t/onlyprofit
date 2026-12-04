// Private screens: the briefing and the document on your desk.
function vBrief() {
  const s = ui.s, mole = s.P[s.seat].mole, c = NK.co(s.co);
  return `<main class="title"><div class="memo brief">
    <div class="memo-h"><b>${mole ? BAR : esc(c.name)}</b><span>${mole ? 'You were never told where you work.' : esc(c.does)}</span></div>
    ${ten({ mine: mole ? null : s.co })}
    <div class="role ${mole ? 'mole' : ''}">${mole ? 'MOLE' : 'LOYAL'}</div>
    <p class="you">${mole ? 'Blend in. Work out which one it is.' : 'Prove you work here. Do not give it away.'}</p>
    <button class="key" data-do="seen">Got it</button>
  </div></main>`;
}
// who you are and where you work, or the bar
function strip() {
  const s = ui.s, mole = s.P[s.seat].mole;
  return `<header class="who">${badge(s.seat, { cls: 'me' })}<button class="cob" data-do="ten">${mole ? BAR : esc(NK.co(s.co).name)}</button></header>
    ${ui.ten ? `<div class="tenwrap">${ten({ mine: mole ? null : s.co })}</div>` : ''}`;
}
function vWrite() {
  const s = ui.s, d = NK.desk(s);
  return strip() + `<section class="blotter">
    ${doc(d, { mine: true })}
    <div class="punch" aria-label="Round ${s.round + 1} of ${NK.T.lines}">${[0, 1, 2].map(k => `<i class="${k < s.round ? 'done' : k === s.round ? 'now' : ''}"></i>`).join('')}<span>Your input matters*</span></div>
    <button class="tray" data-do="hand" ${ui.draft.trim() ? '' : 'disabled'}><span>Hand it on</span></button>
  </section>`;
}
