// The ballot, the caught Mole's one guess, and the reveal.
function vVote() {
  const s = ui.s;
  return `<section class="vote">
    <h2>Who's the Mole?</h2>
    <div class="names">${s.P.map((_, i) => (i === s.seat ? '' : badge(i, { do: 'name', cls: ui.pick === i ? 'on' : '' }))).join('')}</div>
    <button class="key" data-do="vote" ${ui.pick == null ? 'disabled' : ''}>Sign it</button>
  </section>`;
}
const strokes = n => `<span class="net tally">${'|'.repeat(n) || '–'}</span>`;
function roll() {
  const s = ui.s;
  return `<div class="roll">${s.P.map((p, i) => `<div class="row ${p.mole ? 'mole' : ''}">${badge(i, { extra: p.mole ? '<i class="rolestamp">MOLE</i>' : '' })}${strokes(s.end.tally[i])}</div>`).join('')}</div>`;
}
function vCaught() {
  const s = ui.s;
  return `<main class="report"><div class="sheet">
    <div class="lh-band">${BAR}<span><em>Pty Ltd</em></span></div>
    <div class="verdict dn">Caught</div>
    <p class="you">${esc(nm(s.mole))} was the Mole.</p>
    ${roll()}
    <p class="say">One guess at where we work, and it all comes undone.</p>
    <button class="key" data-do="open">${esc(nm(s.mole))}'s guess</button>
  </div></main>`;
}
function vGuess() {
  return `<section class="vote"><h2>Where do we work?</h2>${ten({ pick: true })}
    <button class="key" data-do="guess" ${ui.pick == null ? 'disabled' : ''}>Lock it in</button></section>`;
}
function vEnd() {
  const s = ui.s, e = s.end, c = NK.co(s.co), m = esc(nm(s.mole));
  const stamp = e.how === 'caught' ? 'Mole sacked' : e.how === 'guessed' ? 'Mole guessed it' : 'Mole got away';
  const say = e.how === 'caught' ? `${m} guessed ${esc(NK.co(e.guess).name)}.` : e.how === 'guessed' ? `${m} was caught, then named the company anyway.`
    : e.named < 0 ? `A split vote. ${m} keeps the job.` : `${esc(nm(e.named))} was stood down. ${m} keeps the job.`;
  return `<main class="report"><div class="sheet">
    <div class="lh-band"><span>${esc(c.name)}</span></div>
    <div class="scene" data-scene="${c.id}"></div>
    <div class="verdict ${e.winners === 'loyal' ? 'up' : 'dn'}">${stamp}</div>
    <p class="say">${say}</p>
    ${roll()}
    <button class="key" data-do="again">Go again</button>
    <button class="ghost dark" data-do="staff">Change staff</button>
  </div></main>`;
}
