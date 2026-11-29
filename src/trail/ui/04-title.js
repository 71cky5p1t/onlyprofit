// Title card and the induction memo.
function vTitle() {
  const b = brand();
  return `<main class="title">
    <div class="letterhead">
      <div class="lh-band">${markSVG()}<span>${esc(b.name)} <em>${esc(b.suffix)}</em></span></div>
      <p class="pre">An Only Profit game</p>
      <h1>Paper<br>Trail</h1>
      <div class="seats">${[4, 5, 6].map(n => `<button class="seat ${ui.seats === n ? 'on' : ''}" data-do="seats" data-v="${n}"><b>${n}</b>desks</button>`).join('')}</div>
      <button class="key" data-do="start">Clock in</button>
    </div></main>`;
}
function vMemo() {
  const s = ui.s, mole = me().mole;
  return `<main class="title">
    <div class="memo">
      <div class="memo-h"><b>MEMO</b><span>To: all staff</span><span>Re: this year's target, ${s.target}</span></div>
      <ol>
        <li>A folder lands on your desk. Swap one of its words for one of yours. You have to. <em>Your input matters.</em></li>
        <li>Pass it on. Three desks touch every policy before it goes out.</li>
        <li>The worse it sounds, the more it pays.</li>
      </ol>
      <p class="memo-f">Some of you may be evil, manipulative little Moles, here to sink the company. Maybe it's nobody, and we're just bad at our jobs.</p>
      <div class="role ${mole ? 'mole' : ''}">${mole ? 'MOLE' : 'LOYAL'}</div>
      <p class="you">${mole ? 'Make us miss the target. Do not get named.' : 'Hit the target. Work out who is tanking it.'}</p>
      <button class="key" data-do="clockin">Start Q1</button>
    </div></main>`;
}
