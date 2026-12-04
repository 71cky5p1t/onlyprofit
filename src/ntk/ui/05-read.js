// The read-out: one document at a time, a line per tap, then every file on the table for the argument.
function vRead() {
  const s = ui.s, L = NK.T.lines;
  if (ui.all) return `<section class="files"><h2 class="cry">Who doesn't work here?</h2>${s.docs.map(d => doc(d, { by: true })).join('')}
    <div class="foot"><button class="key" data-do="tovote">Vote</button></div></section>`;
  const k = ui.shown ? Math.floor((ui.shown - 1) / L) : 0, upto = ui.shown - k * L;
  return `<section class="read">
    <div class="tabs">${s.docs.map((d, i) => `<i class="${i < k ? 'done' : i === k ? 'now' : ''}"></i>`).join('')}</div>
    ${doc(s.docs[k], { upto, by: true, fresh: ui.fresh === 'line', cls: 'big' })}
    <div class="foot"><button class="key" data-do="read">${ui.shown === s.n * L ? 'All files' : 'Next'}</button></div>
  </section>`;
}
