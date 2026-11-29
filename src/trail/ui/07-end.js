// Year end: name the Mole, then the annual report with everything un-redacted.
function vVote() {
  const s = ui.s;
  return mast().replace(/<div class="staff">[\s\S]*$/, '') + `<section class="vote">
    <h2>Who's the Mole?</h2>
    <div class="names">${s.P.map((_, i) => (i === 0 ? '' : badge(i, { do: 'name', cls: ui.pick === i ? 'on' : '', plain: true }))).join('')}
      <button class="badge nobody ${ui.pick === -1 ? 'on' : ''}" data-do="name" data-v="-1"><span class="hello">HELLO</span><b>Nobody</b></button></div>
    <p class="odds num">Right ${fmt(s.T.claw)} &nbsp; Wrong ${fmt(-s.T.wrong)}</p>
    <button class="key" data-do="vote" ${ui.pick == null ? 'disabled' : ''}>Sign it</button>
  </section>`;
}
function vEnd() {
  const s = ui.s, e = s.end, mole = me().mole;
  const won = e.winners === 'loyal' ? !mole : e.winners === 'moles' ? mole : false;
  const all = s.hist.flatMap(h => h.res.map(r => ({ r, q: h.q })));
  const best = all.reduce((a, b) => (b.r.value > a.r.value ? b : a));
  const hits = all.flatMap(x => x.r.log.map(l => ({ l, q: x.q }))), worst = hits.reduce((a, b) => (b.l.d < a.l.d ? b : a));
  const who = e.named === 0 ? 'You were' : e.named >= 0 ? esc(nm(e.named)) + ' was' : '';
  const verdict = e.named < 0 ? 'Nobody was named.' : e.right ? `${who} named. Correctly.` : `${who} named, and did nothing wrong. Unfair dismissal.`;
  const moral = e.winners === 'nobody' ? 'There was no Mole. We were just bad at our jobs.' : !e.moles.length ? 'There was no Mole.' : '';
  return `<main class="report">
    <div class="sheet">
      <div class="lh-band">${markSVG()}<span>${esc(brand().name)} <em>Annual Report</em></span></div>
      <div class="verdict ${e.made ? 'up' : 'dn'}">${e.made ? 'Target met' : 'Target missed'}</div>
      <p class="you">${won ? 'You win.' : e.winners === 'nobody' ? 'Everybody loses.' : 'You lose.'}</p>
      <div class="sum num"><span>${e.before}</span>${e.swing ? `<span class="${e.swing > 0 ? 'up' : 'dn'}">${fmt(e.swing)}</span>` : ''}<span class="eq">${s.profit}</span><span class="of">/ ${s.target}</span></div>
      <p class="say">${verdict} ${moral}</p>
      <div class="roll">${s.P.map((p, i) => `<div class="row ${p.mole ? 'mole' : ''}">${badge(i, { plain: true, extra: p.mole ? '<i class="rolestamp">MOLE</i>' : '' })}
        <span class="net num ${p.net > 0 ? 'up' : p.net < 0 ? 'dn' : 'nil'}">${fmt(p.net)}</span>${e.star === i ? '<span class="rosette">Employee of the Year</span>' : ''}</div>`).join('')}</div>
      <div class="exhibit"><span class="label">Policy of the year</span><p class="line">${line(best.r.cards)} ${total(best.r.value, 'num')}</p></div>
      <div class="exhibit"><span class="label">Worst day's work</span><p class="line"><b>${esc(nm(worst.l.seat))}</b> swapped <span class="hl h-${SUIT[worst.l.out.s]}">${esc(worst.l.out.w)}</span> for <span class="hl h-${SUIT[worst.l.in.s]}">${esc(worst.l.in.w)}</span> ${total(worst.l.d, 'num')}</p></div>
      <button class="key" data-do="again">Go again</button>
    </div></main>`;
}
