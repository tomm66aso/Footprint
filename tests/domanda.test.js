// node tests/domanda.test.js : le frasi si leggono come le direbbe una persona, i casi si contano giusti su prezzi finti
const assert = require('assert'), fs = require('fs'), p = require('path').join(__dirname, '../src/');
const [Core, Do] = new Function(fs.readFileSync(p + 'core.js', 'utf8') + ';' + fs.readFileSync(p + 'domanda.js', 'utf8') + ';return[Core,Do]')();
const q = t => Do.leggi(t).q, no = t => Do.leggi(t).no;
assert.deepEqual(q("lunedì, notte stretta, rompe il massimo dell'Asia"), { notte: 'stretta', ev: { mod: 'rottura', liv: 'asia', lato: 1 }, g: [1] });
assert.deepEqual(q("l'Asia è stretta e Londra rompe il massimo"), { ses: 'londra', notte: 'stretta', ev: { mod: 'rottura', liv: 'asia', lato: 1 } });
assert.deepEqual(q('falsa rottura del minimo di ieri tra le 9 e le 12'), { da: 540, a: 720, ev: { mod: 'falsa', liv: 'ieri', lato: -1 } });
assert.equal(q('rompe il massimo di ieri, poi rientra').ev.mod, 'falsa'); assert.equal(q("rompe il massimo dell'Asia e lo ritesta").ev.mod, 'ritest');
assert.deepEqual(q("alle 14:45 sopra il massimo dell'Asia, ieri in ribasso").pos, [{ liv: 'asia', r: 'sopra', e: 1 }]);
assert.deepEqual(q("dopo l'NFP sotto le attese").dato, { s: 'NFP', e: -1, q: 'dopo' }); assert.deepEqual(q('venerdì di NFP').dato.s, 'NFP');
assert.deepEqual(q("è sceso dell'1,5%").mov, { u: -1, pc: 1.5 }); assert.deepEqual(q('sale di 20$ dalle 23'), { mov: { u: 1, usd: 20 } });
assert.deepEqual(q('dopo tre giorni di fila in rialzo').serie, { n: 3, u: 1 }); assert.equal(q('quante volte sale il lunedì?').mov, undefined);
assert.equal(q("tocca il massimo di ieri, 2 ore dopo").dur, 120); assert.equal(q('lunedì fino alle 17:30').fine, 1050);
// quello che non si capisce va detto, e una frase negata non diventa il suo contrario
assert.deepEqual(no('RSI ipervenduto il martedì'), ['RSI ipervenduto']); assert.deepEqual(Do.leggi("non rompe il massimo dell'Asia").q, {}); assert.equal(no("non rompe il massimo dell'Asia").length, 1);
for (const t of ['notte stretta, Londra rompe il massimo', "falsa rottura del minimo dell'Asia", 'giorno di NFP', 'dopo tre giorni di fila in rialzo', 'lunedì, dalle 9 alle 17:30', 'sale di 40 $ prima delle 15']) assert.deepEqual(no(t), [], t);
// ogni pezzo riconosciuto sa dove sta nella frase: serve a toglierlo
{ const t = "lunedì, notte stretta, rompe il massimo dell'Asia"; assert.deepEqual(Do.leggi(t).C.map(c => t.slice(c.a, c.z)), ['lunedì', 'notte stretta', "rompe il massimo dell'Asia"]); }
console.log('frasi ok');
// 80 giorni finti: di notte tra 100 e 110, alle 10:00 rompe in alto nei giorni pari e poi sale di 4, nei dispari resta fermo
const da = Date.UTC(2026, 0, 4), D = Core.anno(da, da + 120 * 864e5, 9e5), cfg = { aS: 60, aE: 540, lE: 780, sTf: 15, thr: .05 }, G = Core.feriali(D, 0, da + 110 * 864e5);
G.forEach((d, n) => { for (let j = 0; j < 96; j++) { const t = Core.at(d, -60) + j * 9e5, i = (t - D.da) / 9e5, m = j * 15 - 60; if (i < 0 || i >= D.n) continue; let o = 1050, c = 1050, h = 1055, l = 1045; if (m >= 60 && m < 540) { h = 1100; l = 1000; } else if (n % 2 === 0 && m >= 600) { o = m === 600 ? 1050 : 1110 + (m >= 615 ? 40 : 0); c = m === 600 ? 1110 : 1150; h = Math.max(o, c) + 1; l = Math.min(o, c) - 1; } D.o[i] = o * 100 / 10; D.c[i] = c * 100 / 10; D.h[i] = h * 100 / 10; D.l[i] = l * 100 / 10; } });
const K = Core.contesto(D, cfg, G.at(-1)), J = Do.giorni(D, cfg, K, G.at(-1)), L = Do.cerca(q("rompe il massimo dell'Asia"), J, null, 10), c = Do.conto(L, q("rompe il massimo dell'Asia"));
const attesi = G.filter((d, n) => n % 2 === 0 && K.get(d).mg).length;
assert.equal(L.length, attesi); assert.ok(L.every(x => x.s === 45 && Math.abs(x.r * x.mg / 100 - 4) < 1e-6)); assert.equal(c.T.su, 1); assert.ok(c.T.bs > .4 && c.T.bs < .6);
assert.equal(Do.cerca(q("rompe il minimo dell'Asia"), J, null, 10).length, 0);
// le date scritte come differenze tornano giuste
{ const M = Do.uscite10([15492, 186, 35, 188]); assert.deepEqual([...M].map(([d, u]) => [new Date(d).toISOString().slice(0, 10), u.s, u.e]), [['2012-06-01', 62, -1], ['2012-07-06', 62, 1]]); }
console.log('casi ok');
