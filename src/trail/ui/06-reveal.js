// The read-out: each policy as a sentence, its paper trail, the CEO pulling one file.
function policy(res, k) {
  const s = ui.s, tr = PT.trail(res, 0), luck = res.value - res.evFinal;
  const n = res.note, canPull = s.phase === 'pull' && s.ceo === 0;
  const note = n ? `<div class="sticky">${n.self ? 'That one was me. It was all I had.' : `${esc(nm(n.about))} did that.`}<i>${esc(nm(n.by))}</i></div>` : '';
  return `<article class="pol ${ui.fresh === 'pol' && k === ui.shown - 1 ? 'new' : ''} ${res.pulled ? 'pulled' : ''} ${ui.fresh === 'pulled' && res.pulled ? 'lift' : ''}">
    <div class="ptab">${esc(res.dept)}</div>
    <p class="line">${line(res.cards)}</p>
    <div class="stamp ${res.value > 0 ? 'up' : res.value < 0 ? 'dn' : 'nil'} num">${fmt(res.value)}</div>
    <div class="trail"><span class="chip start"><span class="who">Draft</span><b>${fmt(res.evDraft)}</b></span>${tr.map(chip).join('')}${luck ? `<span class="chip luck ${luck > 0 ? 'up' : 'dn'}"><span class="who">Gamble</span><b>${fmt(luck)}</b></span>` : ''}</div>
    ${note}${res.pulled ? '<div class="pulledtag">File pulled</div>' : ''}
    ${canPull ? `<button class="pulltab" data-do="pull" data-v="${res.j}">Pull this file</button>` : ''}
  </article>`;
}
function vReveal() {
  const s = ui.s, shown = s.phase === 'reveal' ? ui.shown : s.n;
  let foot = '';
  if (s.phase === 'reveal') foot = `<button class="ghost" data-do="skip">Skip</button>`;
  else if (s.phase === 'pull') foot = `<p class="plate">${s.ceo === 0 ? 'You are CEO. Pull one file.' : `${esc(nm(s.ceo))} is pulling a file`}</p>`;
  else if (s.phase === 'pulled') foot = `<button class="key" data-do="next">${s.q === s.quarters ? 'Year end' : `Start Q${s.q + 1}`}</button>`;
  return `<section class="readout">
    <div class="qsum ${shown === s.n ? 'on' : ''}"><span class="label">This quarter</span>${total(s.res.slice(0, shown).reduce((a, r) => a + r.value, 0), 'num')}</div>
    ${s.res.slice(0, shown).map(policy).join('')}
    <div class="foot">${foot}</div>
  </section>`;
}
