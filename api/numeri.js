// I numeri USA appena usciti, letti dal testo ufficiale del BLS, più la stima dell'inflazione della Fed di Cleveland.
// Il BLS pubblica il testo all'ora esatta dell'uscita. ?s=NFP&t=<istante atteso>: finché quel testo non c'è la risposta vale pochi secondi.
const UA = 'footprint-oro/1.0 (+https://footprint-oro.vercel.app)';
const get = async (u, body) => {
  const r = await fetch(u, { method: body ? 'POST' : 'GET', headers: { 'user-agent': UA, ...(body ? { 'content-type': 'application/json' } : {}) }, body, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw Error('HTTP ' + r.status);
  return body ? r.json() : r.text();
};
const MESI = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
function ny(y, m, d, hh, mm) {
  const g = Date.UTC(y, m - 1, d, hh, mm), p = {};
  for (const x of new Intl.DateTimeFormat('en-GB', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(g)) p[x.type] = +x.value;
  return 2 * g - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
}
const testo = h => h.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&#8722;|&minus;|\u2212|\u2013/g, '-').replace(/&#8217;|&rsquo;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ');
// l'istante scritto in testa al comunicato
function uscita(x) {
  const m = x.match(/(?:embargoed until|for release)[^:]{0,60}?\b(\d{1,2}):(\d\d) ?([ap])\.?m\.?,? ?\(?E[SD]?T\)?,?\s+(?:[A-Z][a-z]+,? )?([A-Z][a-z]+) (\d{1,2}), (\d{4})/i), i = m ? MESI.indexOf(m[4].toLowerCase()) : -1;
  return i < 0 ? null : ny(+m[6], i + 1, +m[5], +m[1] % 12 + (/p/i.test(m[3]) ? 12 : 0), +m[2]);
}
const SU = 'increased|rose|grew|advanced|climbed|edged up|moved up|inched up', GIU = 'decreased|declined|fell|dropped|edged down|moved down|inched down';
const MESE = '(January|February|March|April|May|June|July|August|September|October|November|December)';
// "rose 0.2 percent ... in November": variazione sul mese, null se il testo parla di un altro periodo
function mese(x, chi) {
  const m = x.match(new RegExp(`${chi}[^.]{0,60}? (?:(${SU})|(${GIU})) (\\d+\\.\\d) percent(?: on a seasonally adjusted basis)?,?(?: seasonally adjusted,?)? in ${MESE}`, 'i'));
  if (m) return { v: (m[2] ? -1 : 1) * +m[3], m: m[4] };
  const z = x.match(new RegExp(`${chi}[^.]{0,60}? (?:was|were|remained) unchanged(?: on a seasonally adjusted basis)?,?(?: seasonally adjusted,?)? in ${MESE}`, 'i'));
  return z ? { v: 0, m: z[1] } : null;
}
const anno12 = (x, chi) => { const m = x.match(new RegExp(`${chi}[^.]{0,60}? (?:(${SU})|(${GIU})) (\\d+\\.\\d) percent (?:for the 12 months ending|over the last 12 months|over the year)`, 'i')); return m ? (m[2] ? -1 : 1) * +m[3] : null; };
function posti(x) {
  const i = x.search(/payroll employment/i); if (i < 0) return null;
  const f = x.slice(i, i + 320), P = [];
  let m = f.match(/\(([+-]) ?([\d,]+)\)/); if (m) P.push([m.index, (m[1] === '-' ? -1 : 1) * +m[2].replace(/,/g, '') / 1000]);
  m = f.match(new RegExp(`(?:(${SU})|(${GIU}))[^.()]{0,30}? by ([\\d.]+ million|[\\d,]+)`, 'i')); if (m) P.push([m.index, (m[2] ? -1 : 1) * (/million/.test(m[3]) ? parseFloat(m[3]) * 1000 : +m[3].replace(/,/g, '') / 1000)]);
  return P.length ? P.sort((a, b) => a[0] - b[0])[0][1] : null;
}
const CORE = 'index for all items less food and energy';
// v: la misura che si confronta con le attese; altri: quello che si legge accanto
const LEGGI = {
  NFP(x) { const v = posti(x), u = x.match(/unemployment rate(?:[^.]|\.\d){0,90}?(\d{1,2}\.\d) percent(?!age)/i); return v === null ? null : { v, u: 'K', altri: u ? [['disoccupazione', +u[1], '%']] : [] }; },
  CPI(x) { const c = mese(x, CORE), t = mese(x, 'Consumer Price Index for All Urban Consumers \\(CPI-U\\)'), a = anno12(x, 'all items index'); return c ? { v: c.v, u: '%', m: c.m, altri: [...(t ? [['totale', t.v, '%']] : []), ...(a !== null ? [['in un anno', a, '%']] : [])] } : null; },
  PPI(x) { const t = mese(x, 'Producer Price Index for final demand'); return t ? { v: t.v, u: '%', m: t.m, altri: [] } : null; },
  JOLTS(x) { const m = x.match(/job openings[^.]{0,80}? (?:at|to) (\d+\.\d) million/i); return m ? { v: +m[1], u: 'M', altri: [] } : null; }
};
const PAG = { NFP: 'empsit', CPI: 'cpi', PPI: 'ppi', JOLTS: 'jolts' };
async function uno(s) {
  const x = testo(await get(`https://www.bls.gov/news.release/${PAG[s]}.nr0.htm`)), t = uscita(x), q = LEGGI[s](x);
  if (!t) throw Error('data non trovata');
  return { t, ...(q || { v: null }) };
}
// tabelle della Fed di Cleveland: mese, CPI, CPI core, PCE, PCE core, giorno dell'aggiornamento
function cleveland(h) {
  const O = [];
  for (const T of h.split(/<table/i).slice(1, 3)) for (const r of T.split('</table')[0].split(/<tr[\s>]/i).slice(1)) {
    const c = [...r.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(x => testo(x[1]).trim()), m = c[0]?.match(/^([A-Z][a-z]+) (\d{4})$/), i = m ? MESI.indexOf(m[1].toLowerCase()) : -1;
    if (i < 0 || c.length < 6) continue;
    const k = m[2] + '-' + String(i + 1).padStart(2, '0'), n = c.slice(1, 5).map(v => v === '' || isNaN(+v) ? null : +v), e = O.find(o => o.k === k);
    e ? e.anno = n : O.push({ k, mese: n, agg: c[5] });
  }
  return O;
}
async function handler(req, res) {
  const err = {}, now = Date.now(), q = req.query || Object.fromEntries(new URL(req.url, 'http://x').searchParams), s = PAG[q.s] ? q.s : null, atteso = +q.t || 0;
  const safe = (id, p) => p.catch(e => { err[id] = String(e.message || e).slice(0, 80); return null; });
  const K = s ? [s] : Object.keys(PAG), R = await Promise.all(K.map(k => safe(k, uno(k)))), out = {};
  K.forEach((k, i) => { if (R[i]) out[k] = R[i]; });
  const cl = s ? undefined : await safe('Cleveland', get('https://www.clevelandfed.org/indicators-and-data/inflation-nowcasting').then(cleveland));
  // atteso: l'uscita che interessa. Se il testo è ancora quello di prima la risposta scade subito
  const manca = s && atteso && now > atteso - 6e4 && now < atteso + 36e5 && !(out[s]?.t >= atteso - 6e4 && out[s].v !== null);
  res.setHeader('cache-control', 'public, max-age=0, s-maxage=' + (manca ? 8 : Object.keys(err).length ? 300 : 1800) + (manca ? '' : ', stale-while-revalidate=600'));
  res.status(200).json({ t: now, dati: out, ...(cl ? { cleveland: cl } : {}), err });
}
module.exports = handler;
Object.assign(module.exports, { testo, uscita, posti, mese, cleveland, LEGGI });
