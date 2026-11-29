// Companies: name, colour and logo mark. Brand colours stay off the suit hues and profit red/green.
const BRANDS = {
  op: { name: 'Only Profit', suffix: 'Inc.', color: '#D9261C', lo: '#8E160F', mark: '<path class="s" d="M5 39 17 26l8 8L39 16" style="stroke-width:5"/><path d="M30 11h14v14z"/>' },
  granny: { name: 'Family Granny Dating', suffix: 'Pty Ltd', color: '#C9577A', lo: '#82304B', mark: '<circle class="s" cx="13" cy="27" r="8"/><circle class="s" cx="35" cy="27" r="8"/><path class="s" d="M21 26c2-3 4-3 6 0M5 25 2 18M43 25l3-7"/>' },
  clown: { name: 'Ultra Clown Childcare', suffix: '& Co.', color: '#E8641E', lo: '#9A3C0B', mark: '<circle cx="9" cy="22" r="6"/><circle cx="39" cy="22" r="6"/><path fill-rule="evenodd" d="M11 25a13 13 0 1 0 26 0a13 13 0 1 0-26 0zM21 26a3 3 0 1 0 6 0a3 3 0 1 0-6 0z"/><path d="M18 13 24 1l6 12z"/>' },
  widow: { name: 'Eternal Widow', suffix: 'Holdings', color: '#5E1A2B', lo: '#330B16', mark: '<path fill-rule="evenodd" d="M24 3c7 0 10 6 10 12v14H14V15c0-6 3-12 10-12zM20 15a4 4 0 1 0 8 0a4 4 0 1 0-8 0z"/><path d="M8 45v-9a10 10 0 0 1 10-10h12a10 10 0 0 1 10 10v9z"/>' },
  kidney: { name: 'Executive Kidney Destruction', suffix: 'Group', color: '#13807A', lo: '#08504C', mark: '<path d="M27 5c9 0 15 8 15 19s-6 19-15 19c-8 0-11-4-11-8 0-5 5-6 5-11s-5-6-5-11c0-4 3-8 11-8z"/><path d="M14 20c-4 1-8 4-8 9" class="s" style="stroke-width:3"/>' },
  stepdad: { name: 'Compassionate Stepdad Childcare', suffix: 'Ltd', color: '#7A5232', lo: '#4A2F19', mark: '<circle cx="15" cy="10" r="5.5"/><path d="M6 38V26a9 9 0 0 1 18 0v12z"/><path d="M26 45v-8h7v-8h7v-8h6v24z"/>' },
};
const brand = () => BRANDS[ui.s ? ui.s.co : ui.co] || BRANDS.op;
const markSVG = () => `<svg class="mk" viewBox="0 0 48 48" aria-hidden="true">${brand().mark}</svg>`;
function applyBrand() {
  const b = brand(), r = document.documentElement;
  r.style.setProperty('--brand', b.color); r.style.setProperty('--brand-lo', b.lo);
}
