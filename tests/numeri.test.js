// numeri USA dal testo dei comunicati: frasi come le scrive il BLS
const assert = require('assert'), N = require('../api/numeri.js');
const L = (s, x) => N.LEGGI[s](N.testo(x));
// istante dell'uscita, con l'ora legale e senza
assert.equal(N.uscita('Transmission of material in this news release is embargoed until 8:30 a.m. (ET) Friday, December 4, 2026 USDL-26-1747'), Date.UTC(2026, 11, 4, 13, 30));
assert.equal(N.uscita('is embargoed until USDL-26-1747 8:30 a.m. (ET) Friday, December 4, 2026'), Date.UTC(2026, 11, 4, 13, 30));   // il numero del comunicato può stare in mezzo
assert.equal(N.uscita('For release 10:00 a.m. (ET) Tuesday, July 7, 2026'), Date.UTC(2026, 6, 7, 14, 0));
assert.equal(N.uscita('senza data'), null);
// occupazione
const E = [['Nonfarm payroll employment was essentially unchanged in November (-6,000), and the unemployment rate changed little at 4.0 percent.', -6, 4.0],
  ['Total nonfarm payroll employment rose by 64,000 in one month, and the unemployment rate, at 4.6 percent, was little changed.', 64, 4.6],
  ['Total nonfarm payroll employment increased by 119,000, and the unemployment rate held at 4.4 percent.', 119, 4.4],
  ['Both total nonfarm payroll employment (+50,000) and the unemployment rate (4.4 percent) changed little in December.', 50, 4.4],
  ['Total nonfarm payroll employment edged down by 12,000, and the unemployment rate was 4.1 percent.', -12, 4.1],
  ['Total nonfarm payroll employment fell by 20.5 million, and the unemployment rate rose to 14.7 percent.', -20500, null]];
for (const [x, v, u] of E) { const q = L('NFP', x); assert.equal(q.v, v, x); if (u !== null) assert.deepEqual(q.altri, [['disoccupazione', u, '%']], x); }
assert.equal(L('NFP', 'niente numeri'), null);
// inflazione: la core del mese, non quella dell'anno
const C = '<pre>The Consumer Price Index for All Urban Consumers (CPI-U) decreased 0.1 percent on a seasonally\nadjusted basis in November, after rising. The all items index rose 3.7 percent for the 12 months ending\nNovember. The index for all items less food and energy rose 0.2 percent in November. The index for all items less food and energy rose 2.9 percent over the last 12 months.</pre>';
{ const q = L('CPI', C); assert.equal(q.v, .2); assert.equal(q.m, 'November'); assert.deepEqual(q.altri, [['totale', -.1, '%'], ['in un anno', 3.7, '%']]); }
assert.equal(L('CPI', C.replace('less food and energy rose 0.2 percent in November', 'less food and energy was unchanged in November')).v, 0);
assert.equal(L('CPI', 'The index for all items less food and energy rose 0.2 percent over the 2 months ending in November.'), null);
assert.equal(L('PPI', 'The Producer Price Index for final demand fell 0.1 percent in November, seasonally adjusted, the BLS reported.').v, -.1);
assert.equal(L('PPI', 'The Producer Price Index for final demand was unchanged in May, seasonally adjusted.').v, 0);
assert.equal(L('JOLTS', 'The number of job openings was little changed at 7.7 million in October.').v, 7.7);
assert.equal(L('JOLTS', 'The number of job openings decreased to 7.1 million on the last business day of May.').v, 7.1);
// Fed di Cleveland: prima tabella sul mese, seconda sull'anno, celle vuote quando il dato è già uscito
{ const T = r => `<table><tr><th>Month</th><th>CPI</th></tr>${r.map(x => '<tr>' + x.map(c => `<td> ${c}</td>`).join('') + '</tr>').join('')}</table>`;
  const O = N.cleveland(T([['December 2026', '0.02', '0.24', '0.15', '0.28', '12/24'], ['November 2026', '', '', '0.10', '0.20', '12/17']]) + T([['December 2026', '3.40', '2.93', '3.57', '3.38', '12/24']]) + T([['2026:Q4', '3.5', '3.4', '3.6', '3.6', '12/24']]));
  assert.deepEqual(O, [{ k: '2026-12', mese: [.02, .24, .15, .28], agg: '12/24', anno: [3.4, 2.93, 3.57, 3.38] }, { k: '2026-11', mese: [null, null, .1, .2], agg: '12/17' }]); }
console.log('numeri ok');
