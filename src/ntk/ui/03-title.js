// Title card with the staff list, and the cover that hides the screen between people.
function vTitle() {
  const ins = ui.names.map((n, i) => `<input class="nm" data-i="${i}" value="${esc(n)}" placeholder="Name" maxlength="12" autocomplete="off" autocapitalize="words" enterkeyhint="next">`).join('');
  return `<main class="title"><div class="letterhead">
    <div class="lh-band">${BAR}<span><em>Pty Ltd</em></span></div>
    <p class="pre">An Only Profit game</p>
    <h1>Need<br>to Know</h1>
    <div class="staffin">${ins}${ui.names.length < NK.T.max ? '<button class="add" data-do="desk" aria-label="Add a desk">+</button>' : ''}</div>
    <button class="key" data-do="start" ${staffed() < NK.T.min ? 'disabled' : ''}>Clock in</button>
  </div></main>`;
}
function vPass() {
  const s = ui.s, step = s.phase === 'brief' ? 'Sealed briefing' : s.phase === 'vote' ? 'Ballot' : `Round ${s.round + 1} of ${NK.T.lines}`;
  return `<main class="title"><div class="envelope">
    <p class="pre">${step}</p>
    <p class="to">Hand the phone to</p>
    ${badge(s.seat, { cls: 'big' })}
    <button class="key" data-do="open">I'm ${esc(nm(s.seat))}</button>
  </div></main>`;
}
