// node tests/api.test.js
const assert = require('assert'), A = require('../api/oggi.js');
const iso = t => new Date(t).toISOString();
assert.equal(iso(A.ny(2026, 12, 10, 8, 30)), '2026-12-10T13:30:00.000Z');       // ora solare
assert.equal(iso(A.ny(2027, 6, 9, 14, 0)), '2027-06-09T18:00:00.000Z');         // ora legale
const b = A.bls('BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nDTSTART;TZID=US-Eastern:20261210T083000\r\nSUMMARY:Consumer Price Index\r\nEND:VEVENT\r\nBEGIN:VEVENT\r\nDTSTART;TZID=US-Eastern:20261210T083000\r\nSUMMARY:Real Earnings\r\nEND:VEVENT');
assert.deepEqual(b.map(e => [iso(e.t), e.k]), [['2026-12-10T13:30:00.000Z', 2]]);
const g = A.bea({ 'Gross Domestic Product': { release_dates: ['2026-12-23T13:30:00+00:00'] }, altro: { release_dates: ['2026-12-23T13:30:00+00:00'] }, file_last_updated: 'x' });
assert.deepEqual(g.map(e => [iso(e.t), e.n]), [['2026-12-23T13:30:00.000Z', 'PIL USA']]);
const c = A.census('<table><tr><th>Indicator</th></tr><tr><td><a href="x">Advance Monthly Sales for Retail and Food Services</a></td><td>January 15, 2027</td><td>8:30 AM</td><td>December 2026</td></tr><tr><td>Construction Spending</td><td>January 4, 2027</td><td>10:00 AM</td></tr></table>');
assert.deepEqual(c.map(e => [iso(e.t), e.n]), [['2027-01-15T13:30:00.000Z', 'Vendite al dettaglio']]);
assert.deepEqual(A.rates('<entry><d:NEW_DATE m:type="Edm.DateTime">2026-12-21T00:00:00</d:NEW_DATE><d:TC_10YEAR m:type="Edm.Double">2.87</d:TC_10YEAR></entry>'), [['2026-12-21', 2.87]]);
console.log('api ok');
const h = A.blsPage('<table><tr><th>Reference Month</th></tr><tr><td>December 2026</td><td>Jan. 08, 2027</td><td>08:30 AM</td></tr><tr><td>June 2027</td><td>Jul. 02, 2027</td><td>08:30 AM</td></tr></table>', 0);
assert.deepEqual(h.map(e => [iso(e.t), e.s]), [['2027-01-08T13:30:00.000Z', 'NFP'], ['2027-07-02T12:30:00.000Z', 'NFP']]);
console.log('date BLS ok');
