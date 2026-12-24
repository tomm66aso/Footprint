// Dati pubblici USA che il browser non può leggere da solo: tassi del Tesoro, tasso della Fed e calendario delle uscite con le attese.
// Una risposta vale un'ora per tutti: le fonti ricevono al massimo qualche richiesta al giorno.
const UA = 'footprint-oro/1.0 (+https://footprint-oro.vercel.app)';
const get = async (u, kind) => {
  const r = await fetch(u, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw Error('HTTP ' + r.status);
  return kind === 'json' ? r.json() : r.text();
};

// istante UTC di un orario di New York
function ny(y, m, d, hh, mm) {
  const g = Date.UTC(y, m - 1, d, hh, mm);
  const p = {};
  for (const x of new Intl.DateTimeFormat('en-GB', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(g)) p[x.type] = +x.value;
  return 2 * g - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
}

// k: 2 = muove spesso l'oro, 1 = da conoscere
const BLS = [[/^Employment Situation$/, 'Occupazione USA (NFP)', 2, 'NFP'], [/^Consumer Price Index$/, 'Inflazione USA (CPI)', 2, 'CPI'], [/^Producer Price Index$/, 'Prezzi alla produzione (PPI)', 2, 'PPI'], [/^Job Openings/, 'Posti di lavoro vacanti (JOLTS)', 1, 'JOLTS'], [/^Employment Cost Index$/, 'Costo del lavoro (ECI)', 1, 'ECI'], [/Import and Export Price/, 'Prezzi import ed export', 1, 'Import'], [/^Productivity and Costs$/, 'Produttività', 1, 'Produttività']];
function bls(txt) {
  const out = [];
  for (const b of txt.split('BEGIN:VEVENT').slice(1)) {
    const d = b.match(/DTSTART[^:]*:(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)/), s = b.match(/SUMMARY[^:]*:(.+)/);
    const e = d && s && BLS.find(x => x[0].test(s[1].trim()));
    if (e) out.push({ t: ny(+d[1], +d[2], +d[3], +d[4], +d[5]), n: e[1], k: e[2], s: e[3], f: 'BLS' });
  }
  return out;
}
// il calendario BLS arriva solo a fine anno: le date dopo stanno nelle pagine delle singole uscite
const PAGES = [['empsit', 0], ['cpi', 1], ['ppi', 2], ['jolts', 3]];
const cells = row => [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(x => x[1].replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim());
function when(s) {
  const d = s.match(/([A-Z][a-z]+)\.? (\d{1,2}), (\d{4})/), h = s.match(/(\d{1,2}):(\d\d) ?([AP])/i);
  const m = d ? MON.findIndex(x => x.startsWith(d[1].toLowerCase())) : -1;
  return h && m >= 0 ? ny(+d[3], m + 1, +d[2], +h[1] % 12 + (/p/i.test(h[3]) ? 12 : 0), +h[2]) : null;
}
function blsPage(html, i) {
  const out = [];
  for (const row of html.split(/<tr[\s>]/i).slice(1)) { const t = when(cells(row).slice(1).join(' ')); if (t) out.push({ t, n: BLS[i][1], k: BLS[i][2], s: BLS[i][3], f: 'BLS' }); }
  return out;
}
const BEA = { 'Personal Income and Outlays': ['Inflazione PCE, redditi e spese', 2, 'PCE'], 'Gross Domestic Product': ['PIL USA', 2, 'PIL'] };
const bea = j => Object.entries(BEA).flatMap(([n, [t, k, s]]) => (j[n]?.release_dates || []).map(d => ({ t: Date.parse(d), n: t, k, s, f: 'BEA' })));

const CEN = [[/^Advance Monthly Sales for Retail/i, 'Vendite al dettaglio', 2, 'Vendite'], [/^Advance Report on Durable Goods/i, 'Ordini di beni durevoli', 1, 'Durevoli'], [/^New Residential Construction/i, 'Nuovi cantieri', 1, 'Cantieri']];
const MON = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
function census(html) {
  const out = [];
  for (const row of html.split(/<tr[\s>]/i).slice(1)) {
    const c = cells(row), e = c.length && CEN.find(x => x[0].test(c[0])), t = e && when(c.slice(1).join(' '));
    if (t) out.push({ t, n: e[1], k: e[2], s: e[3], f: 'Census' });
  }
  return out;
}

// riunioni della Fed: secondo giorno, comunicato alle 14:00 di New York. Date 2027 dal sito della Fed, provvisorie finché non confermate
const FED = ['2025-12-10', '2026-01-28', '2026-03-18', '2026-04-29', '2026-06-17', '2026-07-29', '2026-09-16', '2026-10-28', '2026-12-09', '2027-01-27', '2027-03-17', '2027-04-28', '2027-06-09', '2027-07-28', '2027-09-15', '2027-10-27', '2027-11-17'];
const fed = () => FED.map(d => { const [y, m, g] = d.split('-').map(Number); return { t: ny(y, m, g, 14, 0), n: 'Decisione della Fed sui tassi', k: 2, s: 'Fed', f: 'Fed' }; });

function rates(xml) {
  const out = [];
  for (const e of xml.split('<entry').slice(1)) {
    const d = e.match(/NEW_DATE[^>]*>(\d{4}-\d\d-\d\d)/), v = e.match(/TC_10YEAR[^>]*>(-?[\d.]+)/);
    if (d && v) out.push([d[1], +v[1]]);
  }
  return out;
}
// curva dei titoli di Stato: [giorno, 3 mesi, 6 mesi, 1 anno, 2 anni, 10 anni]
function curva(xml) {
  const out = [];
  for (const e of xml.split('<entry').slice(1)) {
    const d = e.match(/NEW_DATE[^>]*>(\d{4}-\d\d-\d\d)/), v = ['3MONTH', '6MONTH', '1YEAR', '2YEAR', '10YEAR'].map(k => { const m = e.match(new RegExp('BC_' + k + '[^>]*>(-?[\\d.]+)')); return m ? +m[1] : null; });
    if (d && v[2] !== null) out.push([d[1], ...v]);
  }
  return out;
}
// tasso a cui le banche si prestano il denaro ogni notte, con la fascia decisa dalla Fed
const effr = j => (j.refRates || []).filter(r => r.type === 'EFFR' && r.percentRate > 0).map(r => ({ d: r.effectiveDate, r: r.percentRate, lo: r.targetRateFrom, hi: r.targetRateTo })).slice(0, 1);

// calendario della settimana con previsione e dato precedente: [titolo, nome, peso, sigla, quale misura]. Vale la prima riga trovata per ogni sigla
const FF = [[/^Non-Farm Employment Change$/, 'Occupazione USA (NFP)', 2, 'NFP'], [/^Core CPI m\/m$/, 'Inflazione USA (CPI)', 2, 'CPI', 'core, sul mese'], [/^CPI m\/m$/, 'Inflazione USA (CPI)', 2, 'CPI', 'sul mese'],
  [/^Core PCE Price Index m\/m$/, 'Inflazione PCE, redditi e spese', 2, 'PCE', 'core, sul mese'], [/^Core Retail Sales m\/m$/, 'Vendite al dettaglio', 2, 'Vendite', 'senza auto'], [/^Retail Sales m\/m$/, 'Vendite al dettaglio', 2, 'Vendite'],
  [/^(Advance|Prelim|Final) GDP q\/q$/, 'PIL USA', 2, 'PIL', 'annualizzato'], [/^PPI m\/m$/, 'Prezzi alla produzione (PPI)', 2, 'PPI', 'sul mese'], [/^ISM Manufacturing PMI$/, 'ISM manifattura', 2, 'ISM'], [/^ISM (Services|Non-Manufacturing) PMI$/, 'ISM servizi', 1, 'ISM servizi'],
  [/^ADP Non-Farm Employment Change$/, 'Occupati privati ADP', 2, 'ADP'], [/^Unemployment Claims$/, 'Sussidi di disoccupazione', 1, 'Sussidi'], [/^CB Consumer Confidence$/, 'Fiducia dei consumatori', 1, 'Fiducia'], [/^(Prelim|Revised) UoM Consumer Sentiment$/, 'Fiducia Michigan', 1, 'Michigan'],
  [/^JOLTS Job Openings$/, 'Posti di lavoro vacanti (JOLTS)', 1, 'JOLTS'], [/^Core Durable Goods Orders m\/m$/, 'Ordini di beni durevoli', 1, 'Durevoli', 'senza trasporti'], [/^Employment Cost Index q\/q$/, 'Costo del lavoro (ECI)', 1, 'ECI'],
  [/^Federal Funds Rate$/, 'Decisione della Fed sui tassi', 2, 'Fed'], [/^FOMC Meeting Minutes$/, 'Verbali della Fed', 1, 'Verbali'], [/^Fed Chair\b.*(Speaks|Testifies)$/, 'Parla il capo della Fed', 1, 'Discorso Fed']];
function ff(j) {
  const out = [];
  for (const x of FF) for (const e of Array.isArray(j) ? j : []) {
    if (e.country !== 'USD' || !x[0].test(String(e.title).trim())) continue;
    const t = Date.parse(e.date), v = z => String(z || '').trim().slice(0, 12);
    if (!t || out.some(o => o.s === x[3] && Math.abs(o.t - t) < 36e5)) continue;
    out.push({ t, n: x[1], k: x[2], s: x[3], f: 'FF', a: v(e.forecast), p: v(e.previous), m: x[4] || '' });
  }
  return out;
}
// le attese si attaccano all'uscita ufficiale; quello che manca nei calendari ufficiali si aggiunge
function unisci(uff, att) {
  for (const x of att) { const u = uff.find(e => e.s === x.s && Math.abs(e.t - x.t) < 2 * 36e5); if (u) x.a !== undefined && Object.assign(u, { a: x.a, p: x.p, m: x.m }); else uff.push(x); }
  return uff;
}
// uscite che cadono sempre allo stesso modo e che i calendari ufficiali qui sopra non danno: servono per i giorni che il calendario della settimana non copre ancora
const festaUSA = (y, m, d) => { const w = new Date(Date.UTC(y, m - 1, d)).getUTCDay(), F = (a, b) => m === a && (d === b || d === b - 1 && w === 5 || d === b + 1 && w === 1); return F(1, 1) || F(6, 19) || F(7, 4) || F(11, 11) || F(12, 25) || m === 9 && w === 1 && d <= 7 || m === 11 && w === 4 && d > 21 && d < 29 || m === 5 && w === 1 && d > 24 || m === 1 && w === 1 && d > 14 && d < 22 || m === 2 && w === 1 && d > 14 && d < 22 || m === 10 && w === 1 && d > 7 && d < 15; };
function regole(da, a, uff) {
  const out = [], D = 864e5, p = t => { const x = new Date(t); return [x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate(), x.getUTCDay()]; }, lav = t => { const [y, m, d, w] = p(t); return w > 0 && w < 6 && !festaUSA(y, m, d); };
  for (let t = Math.floor(da / D) * D; t < a; t += D) {
    const [y, m, d, w] = p(t);
    if (!lav(t)) continue;
    let n = 0; for (let k = 1; k <= d; k++) if (lav(Date.UTC(y, m - 1, k))) n++;                      // quale giorno lavorativo del mese
    if (n === 1) out.push({ t: ny(y, m, d, 10, 0), n: 'ISM manifattura', k: 2, s: 'ISM', f: 'regola' });
    if (n === 3) out.push({ t: ny(y, m, d, 10, 0), n: 'ISM servizi', k: 1, s: 'ISM servizi', f: 'regola' });
    const vig = x => p(x)[1] === 12 && p(x)[2] === 24;                                                // la vigilia di Natale gli uffici sono chiusi: escono il giorno prima
    if (w === 4 && !vig(t) || w === 3 && (!lav(t + D) || vig(t + D))) out.push({ t: ny(y, m, d, 8, 30), n: 'Sussidi di disoccupazione', k: 1, s: 'Sussidi', f: 'regola' });
    if (w === 3 && uff.some(e => e.s === 'NFP' && Math.abs(e.t - (t + 2 * D + 13.5 * 36e5)) < 6 * 36e5)) out.push({ t: ny(y, m, d, 8, 15), n: 'Occupati privati ADP', k: 2, s: 'ADP', f: 'regola' });
  }
  return out;
}
const TESN = y => TES(y).replace('daily_treasury_real_yield_curve', 'daily_treasury_yield_curve');
const TES = y => 'https://home.treasury.gov/resource-center/data-chart-center/interest-rates/pages/xml?data=daily_treasury_real_yield_curve&field_tdr_date_value=' + y;

// le uscite dell'ultimo anno, sigla per sigla, in secondi: servono a rivedere l'ultima volta e a cercare i casi passati
const STORICHE = ['NFP', 'CPI', 'PCE', 'PPI', 'PIL', 'Vendite', 'ISM', 'ISM servizi', 'ADP', 'Sussidi', 'JOLTS', 'Durevoli', 'Fed'];
// la settimana in corso la dice il calendario vero, se risponde: le regole valgono per quelle prima
function passate(uff, now, att = []) {
  const out = {}, da = now - 385 * 864e5, t0 = att.length ? Math.min(...att.map(e => e.t)) : 0, dom = t0 ? (Math.floor(t0 / 864e5) - new Date(t0).getUTCDay()) * 864e5 : now;
  for (const e of [...uff, ...att, ...regole(da, Math.min(now, dom), uff)]) {
    if (e.t > now || e.t < da || !STORICHE.includes(e.s)) continue;
    const L = out[e.s] ||= [], t = e.t / 1000;
    if (!L.some(x => Math.abs(x - t) < 864e2)) L.push(t);
  }
  for (const k in out) out[k].sort((a, b) => a - b);
  return out;
}

// il calendario della settimana risponde solo a poche richieste: se dice di no vale l'ultima risposta buona di questa settimana
let ultime = { t: 0, L: [] };
async function settimana() {
  try { ultime = { t: Date.now(), L: ff(await get('https://nfs.faireconomy.media/ff_calendar_thisweek.json', 'json')) }; } catch (e) { if (!ultime.L.length || Date.now() - ultime.t > 2 * 864e5) throw e; }
  return ultime.L.map(e => ({ ...e }));
}

async function handler(req, res) {
  const now = Date.now(), y = new Date(now).getUTCFullYear(), err = {};
  const safe = (id, p) => p.catch(e => { err[id] = String(e.message || e).slice(0, 80); return []; });
  const [a, b, B0, E, C, N0, N, R, W, ...G] = await Promise.all([
    safe('tassi ' + (y - 1), get(TES(y - 1)).then(rates)), safe('tassi', get(TES(y)).then(rates)),
    safe('BLS', get('https://www.bls.gov/schedule/news_release/bls.ics').then(bls)),
    safe('BEA', get('https://apps.bea.gov/API/signup/release_dates.json', 'json').then(bea)),
    safe('Census', get('https://www.census.gov/economic-indicators/calendar-listview.html').then(census)),
    safe('curva ' + (y - 1), new Date(now).getUTCMonth() ? Promise.resolve([]) : get(TESN(y - 1)).then(curva)), safe('curva', get(TESN(y)).then(curva)),
    safe('Fed di New York', get('https://markets.newyorkfed.org/api/rates/unsecured/effr/last/1.json', 'json').then(effr)),
    safe('attese', settimana()),
    ...PAGES.map(([p, i]) => safe('BLS ' + p, get('https://www.bls.gov/schedule/news_release/' + p + '.htm').then(h => blsPage(h, i))))]);
  const seen = new Set(), B = [...B0, ...G.flat()].filter(e => !seen.has(e.s + e.t) && seen.add(e.s + e.t));
  // il calendario della settimana finisce di sabato: da lì in poi valgono le regole
  const fino = W.length ? W.reduce((a, e) => Math.max(a, e.t), 0) : 0, sab = fino ? fino + (6 - new Date(fino).getUTCDay()) * 864e5 : now - 864e5;
  const pas = passate([...B, ...E, ...C, ...fed()], now, W);
  const ev = unisci([...B, ...E, ...C, ...fed()], [...W, ...regole(sab, now + 21 * 864e5, [...B0, ...G.flat()])]).filter(e => e.t > now - 36e5 * 40 && e.t < now + 864e5 * 45).sort((p, q) => p.t - q.t || q.k - p.k);
  const bad = Object.keys(err).length;
  res.setHeader('cache-control', 'public, max-age=300, s-maxage=' + (bad ? 600 : 3600) + ', stale-while-revalidate=86400');
  res.status(200).json({ t: now, tassi: [...a, ...b].sort((p, q) => p[0] < q[0] ? -1 : 1).slice(-260), eventi: ev, passate: pas, curva: [...N0, ...N].sort((p, q) => p[0] < q[0] ? -1 : 1).slice(-30), effr: R[0] || null, fonti: { BLS: B.length, BEA: E.length, Census: C.length, attese: W.length }, err });
}
module.exports = handler;
Object.assign(module.exports, { ny, bls, blsPage, bea, census, rates, curva, effr, ff, unisci, regole, festaUSA, passate });
