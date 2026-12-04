// Shared pieces: name badges, the black bar, a document on its stationery, the list of ten.
const BAR = '<i class="bar"></i>';
function badge(i, o = {}) {
  const tag = o.do ? 'button' : 'div';
  return `<${tag} class="badge ${o.cls || ''}" ${o.do ? `data-do="${o.do}" data-v="${i}"` : ''}><span class="hello">HELLO</span><b>${esc(nm(i))}</b>${o.extra || ''}</${tag}>`;
}
const money = a => (a ? '$' + (+a).toLocaleString('en-AU') : '');
// upto: how many lines show; by: name the author; mine: the blank this player fills
function doc(d, o = {}) {
  const lines = d.lines.slice(0, o.upto == null ? d.lines.length : o.upto);
  const li = (l, k) => `<li class="${o.fresh && k === lines.length - 1 ? 'new' : ''}"><span class="t">${esc(l.text)}</span>${l.amt ? `<b class="amt num">${money(l.amt)}</b>` : ''}${o.by ? `<i class="by">${esc(nm(l.by))}</i>` : ''}</li>`;
  const mine = o.mine ? `<li class="mine"><input id="line" maxlength="${NK.T.len}" placeholder="${esc(d.ask)}" value="${esc(ui.draft)}" autocomplete="off" autocapitalize="sentences" enterkeyhint="send">${d.amount ? `<label class="amt num">$<input id="amt" inputmode="numeric" maxlength="7" placeholder="0" value="${esc(ui.amt)}"></label>` : ''}</li>` : '';
  return `<article class="doc k-${d.kind} ${o.cls || ''}"><div class="dtab">${esc(d.dept)}</div><h2>${esc(d.title)}</h2><ol>${lines.map(li).join('')}${mine}</ol></article>`;
}
// the group's ten companies: loyal staff see theirs highlighted, the Mole sees a list
function ten(o = {}) {
  return `<div class="ten ${o.pick ? 'pick' : ''}">${NK.COS.map(c => {
    const cls = (o.mine === c.id ? 'mine ' : '') + (o.pick && ui.pick === c.id ? 'on' : '');
    return o.pick ? `<button class="${cls}" data-do="co" data-v="${c.id}">${esc(c.name)}</button>` : `<span class="${cls}">${esc(c.name)}</span>`;
  }).join('')}</div>`;
}
