// Dati pubblici USA che il browser non può leggere da solo: tassi reali del Tesoro e calendario delle uscite.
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
const BLS = [[/^Employment Situation$/, 'Occupazione USA (NFP)', 2], [/^Consumer Price Index$/, 'Inflazione USA (CPI)', 2], [/^Producer Price Index$/, 'Prezzi alla produzione (PPI)', 2], [/^Job Openings/, 'Posti di lavoro vacanti (JOLTS)', 1], [/^Employment Cost Index$/, 'Costo del lavoro (ECI)', 1], [/Import and Export Price/, 'Prezzi import ed export', 1], [/^Productivity and Costs$/, 'Produttività', 1]];
function bls(txt) {
  const out = [];
  for (const b of txt.split('BEGIN:VEVENT').slice(1)) {
    const d = b.match(/DTSTART[^:]*:(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)/), s = b.match(/SUMMARY[^:]*:(.+)/);
    const e = d && s && BLS.find(x => x[0].test(s[1].trim()));
    if (e) out.push({ t: ny(+d[1], +d[2], +d[3], +d[4], +d[5]), n: e[1], k: e[2], f: 'BLS' });
  }
  return out;
}
const BEA = { 'Personal Income and Outlays': ['Inflazione PCE, redditi e spese', 2], 'Gross Domestic Product': ['PIL USA', 2] };
const bea = j => Object.entries(BEA).flatMap(([n, [t, k]]) => (j[n]?.release_dates || []).map(d => ({ t: Date.parse(d), n: t, k, f: 'BEA' })));

const CEN = [[/^Advance Monthly Sales for Retail/i, 'Vendite al dettaglio', 2], [/^Advance Report on Durable Goods/i, 'Ordini di beni durevoli', 1], [/^New Residential Construction/i, 'Nuovi cantieri', 1]];
const MON = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
function census(html) {
  const out = [];
  for (const row of html.split(/<tr[\s>]/i).slice(1)) {
    const c = [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(x => x[1].replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim());
    const e = c.length && CEN.find(x => x[0].test(c[0])), s = c.slice(1).join(' ');
    const d = s.match(/([A-Z][a-z]+)\.? (\d{1,2}), (\d{4})/), h = s.match(/(\d{1,2}):(\d\d) ?([AP])/i);
    const m = d ? MON.findIndex(x => x.startsWith(d[1].toLowerCase())) : -1;
    if (e && h && m >= 0) out.push({ t: ny(+d[3], m + 1, +d[2], +h[1] % 12 + (/p/i.test(h[3]) ? 12 : 0), +h[2]), n: e[1], k: e[2], f: 'Census' });
  }
  return out;
}

// riunioni della Fed: secondo giorno, comunicato alle 14:00 di New York. Date 2027 dal sito della Fed, provvisorie finché non confermate
const FED = ['2027-01-27', '2027-03-17', '2027-04-28', '2027-06-09', '2027-07-28', '2027-09-15', '2027-10-27', '2027-11-17'];
const fed = () => FED.map(d => { const [y, m, g] = d.split('-').map(Number); return { t: ny(y, m, g, 14, 0), n: 'Decisione della Fed sui tassi', k: 2, f: 'Fed' }; });

function rates(xml) {
  const out = [];
  for (const e of xml.split('<entry').slice(1)) {
    const d = e.match(/NEW_DATE[^>]*>(\d{4}-\d\d-\d\d)/), v = e.match(/TC_10YEAR[^>]*>(-?[\d.]+)/);
    if (d && v) out.push([d[1], +v[1]]);
  }
  return out;
}
const TES = y => 'https://home.treasury.gov/resource-center/data-chart-center/interest-rates/pages/xml?data=daily_treasury_real_yield_curve&field_tdr_date_value=' + y;

async function handler(req, res) {
  const now = Date.now(), y = new Date(now).getUTCFullYear(), err = {};
  const safe = (id, p) => p.catch(e => { err[id] = String(e.message || e).slice(0, 80); return []; });
  const [a, b, B, E, C] = await Promise.all([
    safe('tassi ' + (y - 1), get(TES(y - 1)).then(rates)), safe('tassi', get(TES(y)).then(rates)),
    safe('BLS', get('https://www.bls.gov/schedule/news_release/bls.ics').then(bls)),
    safe('BEA', get('https://apps.bea.gov/API/signup/release_dates.json', 'json').then(bea)),
    safe('Census', get('https://www.census.gov/economic-indicators/calendar-listview.html').then(census))]);
  const ev = [...B, ...E, ...C, ...fed()].filter(e => e.t > now - 36e5 * 40 && e.t < now + 864e5 * 45).sort((p, q) => p.t - q.t || q.k - p.k);
  const bad = Object.keys(err).length;
  res.setHeader('cache-control', 'public, max-age=300, s-maxage=' + (bad ? 600 : 3600) + ', stale-while-revalidate=86400');
  res.status(200).json({ t: now, tassi: [...a, ...b].sort((p, q) => p[0] < q[0] ? -1 : 1).slice(-260), eventi: ev, fonti: { BLS: B.length, BEA: E.length, Census: C.length }, err });
}
module.exports = handler;
Object.assign(module.exports, { ny, bls, bea, census, rates });
