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
// attese della settimana: si attaccano all'uscita ufficiale, quello che manca si aggiunge
const W = A.ff([{ title: 'CPI m/m', country: 'USD', date: '2027-01-13T08:30:00-05:00', forecast: '0.2%', previous: '0.1%' }, { title: 'Core CPI m/m', country: 'USD', date: '2027-01-13T08:30:00-05:00', forecast: '0.3%', previous: '0.4%' }, { title: 'ISM Manufacturing PMI', country: 'USD', date: '2027-01-04T10:00:00-05:00', forecast: '49.1' }, { title: 'CPI m/m', country: 'CAD', date: '2027-01-13T08:30:00-05:00' }]);
assert.deepEqual(W.map(e => [e.s, e.a, e.p]), [['CPI', '0.3%', '0.4%'], ['ISM', '49.1', '']]);
const U = A.unisci([{ t: A.ny(2027, 1, 13, 8, 30), s: 'CPI', n: 'x' }], W);
assert.equal(U.length, 2); assert.equal(U[0].a, '0.3%');
// regole: primo e terzo giorno lavorativo, giovedì, mercoledì prima dell'occupazione. Capodanno non conta
const R = A.regole(Date.UTC(2026, 11, 26), Date.UTC(2027, 0, 9), [{ s: 'NFP', t: Date.UTC(2027, 0, 8, 13, 30) }]);
assert.deepEqual(R.map(e => [iso(e.t).slice(0, 16), e.s]), [['2026-12-31T13:30', 'Sussidi'], ['2027-01-04T15:00', 'ISM'], ['2027-01-06T15:00', 'ISM servizi'], ['2027-01-06T13:15', 'ADP'], ['2027-01-07T13:30', 'Sussidi']]);
assert.deepEqual(A.curva('<entry><d:NEW_DATE m:type="x">2026-12-23T00:00:00</d:NEW_DATE><d:BC_3MONTH m:type="y">4.46</d:BC_3MONTH><d:BC_6MONTH m:type="y">4.66</d:BC_6MONTH><d:BC_1YEAR m:type="y">4.75</d:BC_1YEAR><d:BC_10YEAR m:type="y">5.03</d:BC_10YEAR></entry>'), [['2026-12-23', 4.46, 4.66, 4.75, null, 5.03]]);
// le uscite passate: una sola volta anche se arrivano da due fonti, niente futuro
const V = A.passate([{ s: 'NFP', t: Date.UTC(2026, 11, 4, 13, 30) }, { s: 'NFP', t: Date.UTC(2026, 11, 4, 13, 30) }, { s: 'NFP', t: Date.UTC(2027, 0, 8, 13, 30) }, { s: 'Cantieri', t: Date.UTC(2026, 11, 1) }], Date.UTC(2026, 11, 24));
assert.deepEqual(V.NFP, [Date.UTC(2026, 11, 4, 13, 30) / 1000]); assert.equal(V.Cantieri, undefined); assert.equal(iso(V.Sussidi.at(-1) * 1000), '2026-12-23T13:30:00.000Z');
// la vigilia di Natale i sussidi escono il giorno prima; nella settimana in corso vale il calendario vero
assert.deepEqual(A.regole(Date.UTC(2026, 11, 20), Date.UTC(2026, 11, 26), []).map(e => iso(e.t).slice(0, 16)), ['2026-12-23T13:30']);
assert.equal(iso(A.passate([], Date.UTC(2026, 11, 24, 15), [{ s: 'Sussidi', t: Date.UTC(2026, 11, 22, 13, 30) }]).Sussidi.at(-1) * 1000), '2026-12-22T13:30:00.000Z');
console.log('attese ok');
const N = require('../api/notizie.js');
const F = N.rss('<rss><item><title><![CDATA[L&#39;oro sale &amp; il <b>dollaro</b>]]></title><pubDate>2026-12-24 09:10:00</pubDate><link>https://it.investing.com/news/x</link></item><item><title>Oro</title><link>javascript:alert(1)</link></item><item><title>Oro</title><link>https://investing.com.esempio.it/x</link></item></rss>', 'Investing.com', ['investing.com']);
assert.deepEqual(F, [{ t: Date.UTC(2026, 11, 24, 9, 10), n: "L'oro sale & il dollaro", u: 'https://it.investing.com/news/x', f: 'Investing.com' }]);
assert.equal(N.tema('Il gas europeo scivola ai minimi'), null); assert.equal(N.tema('La Fed lascia i tassi fermi'), 'Fed e tassi'); assert.equal(N.tema('Ricetta della domenica'), null); assert.equal(N.tema('Il grano Euronext sale mentre la Russia proroga i dazi'), null); assert.equal(N.tema('RBI vende un netto di 23 miliardi di dollari'), null);
console.log('notizie ok');
