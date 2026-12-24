// Titoli dell'ultimo giorno e mezzo che possono muovere l'oro, dai feed RSS pubblici. Solo titolo, orario, testata e collegamento all'articolo.
const UA = 'footprint-oro/1.0 (+https://footprint-oro.vercel.app)';
const get = async u => {
  const r = await fetch(u, { headers: { 'user-agent': UA, accept: 'application/rss+xml, application/xml, text/xml' }, signal: AbortSignal.timeout(7000) });
  if (!r.ok) throw Error('HTTP ' + r.status);
  return r.text();
};
const NOMI = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', agrave: 'à', egrave: 'è', eacute: 'é', igrave: 'ì', ograve: 'ò', ugrave: 'ù' };
const pulisci = s => String(s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]+>/g, ' ')
  .replace(/&#(x?)([0-9a-f]+);/gi, (m, x, n) => { const c = parseInt(n, x ? 16 : 10); return c > 31 && c < 0x10ffff ? String.fromCodePoint(c) : ' '; }).replace(/&([a-z]+);/gi, (m, n) => NOMI[n.toLowerCase()] || ' ').replace(/\s+/g, ' ').trim();

// di che cosa parla il titolo: conta la prima riga che corrisponde. Quello che non c'entra con l'oro si butta
const TEMI = [['Oro', /\b(oro|lingott\w*|xau|metall\w+ prezios\w+|argento)\b/i], ['Banche centrali', /\b(banc\w+ central\w+|bce|boj|boe|pboc|lagarde)\b/i],
  ['Fed e tassi', /\b(fed|fomc|powell|tass[oi]|treasury|rendiment\w+|t-?bond|titoli di stato usa)\b/i], ['Dati USA', /\b(inflazione|cpi|pce|pil|occupazione|non-?farm|payrolls?|disoccupazione|vendite al dettaglio|ism)\b.*\b(usa|stati uniti|america\w*)\b|\b(usa|stati uniti)\b.*\b(inflazione|cpi|pce|pil|occupazione|disoccupazione|vendite al dettaglio|ism|dazi)\b/i],
  ['Dollaro', /\b(dollar\w*|eur\/?usd|forex|valut\w+)\b/i], ['Geopolitica', /\b(guerra|iran\w*|israel\w*|ucraina|russia|cina|taiwan|medio oriente|attacc\w+|missil\w+|sanzion\w+|dazi|tregua|cessate il fuoco|hormuz|opec\+?)\b/i], ['Petrolio', /\b(petrolio|greggio|brent|wti)\b/i]];
// gas europeo, economie minori e valute lontane riempiono l'elenco senza dire niente sull'oro
const FUORI = /\bgas\b|canad|australia|zeland|latinoameric|messic|brasil|turc|indian?[aeo]\b|sterlina|bitcoin|cripto|\bgrano\b|\bmais\b|\bsoia\b|caff[eè]|cacao|zucchero|cotone|\brbi\b|rupi[ae]|rublo|\blira\b|\brand\b|\bwon\b/i, SEMPRE = /\b(oro|lingott\w*|metall\w+ prezios\w+|fed|treasury|dollaro)\b/i;
const tema = t => FUORI.test(t) && !SEMPRE.test(t) ? null : (TEMI.find(x => x[1].test(t)) || [null])[0];
function quando(s) {
  s = pulisci(s);
  const m = s.match(/^(\d{4})-(\d\d)-(\d\d)[ T](\d\d):(\d\d)(?::(\d\d))?$/);          // senza fuso: è già UTC
  return m ? Date.UTC(m[1], m[2] - 1, m[3], m[4], m[5], m[6] || 0) : Date.parse(s) || 0;
}
function rss(xml, nome, ospiti) {
  const out = [];
  for (const b of String(xml).split(/<item[\s>]/i).slice(1)) {
    const g = k => (b.match(new RegExp('<' + k + '[^>]*>([\\s\\S]*?)</' + k + '>', 'i')) || [])[1];
    let t = pulisci(g('title')), u = pulisci(g('link')), f = nome || pulisci(g('source')) || pulisci(g('author'));
    if (!nome && f && t.endsWith(' - ' + f)) t = t.slice(0, -f.length - 3);
    let h = ''; try { const q = new URL(u); if (q.protocol === 'https:') h = q.hostname; } catch { }
    if (!t || !ospiti.some(o => h === o || h.endsWith('.' + o))) continue;
    out.push({ t: quando(g('pubDate')), n: t.slice(0, 180), u, f: (f || '').slice(0, 40) });
  }
  return out;
}
const INV = ['11', '1', '14'].map(n => ['Investing ' + n, 'https://it.investing.com/rss/news_' + n + '.rss', 'Investing.com', ['investing.com']]);
const GOO = ['Google', 'https://news.google.com/rss/search?q=' + encodeURIComponent('(quotazione oro OR prezzo oro OR "Federal Reserve") when:1d') + '&hl=it&gl=IT&ceid=IT:it', '', ['news.google.com']];

async function handler(req, res) {
  const now = Date.now(), err = {}, leggi = ([id, u, n, o]) => get(u).then(x => rss(x, n, o)).catch(e => { err[id] = String(e.message || e).slice(0, 80); return []; });
  let L = (await Promise.all(INV.map(leggi))).flat();
  if (L.length < 5) L = L.concat(await leggi(GOO));
  const visti = new Set(), chiave = t => t.toLowerCase().replace(/[^a-zàèéìòù0-9]+/g, '').slice(0, 60);
  const N = L.map(x => ({ ...x, g: tema(x.n) })).filter(x => x.g && x.t > now - 36 * 36e5 && x.t < now + 6e5).sort((a, b) => b.t - a.t)
    .filter(x => !visti.has(chiave(x.n)) && visti.add(chiave(x.n))).slice(0, 40);
  res.setHeader('cache-control', 'public, max-age=60, s-maxage=' + (N.length ? 180 : 300) + ', stale-while-revalidate=900');
  res.status(200).json({ t: now, notizie: N, letti: L.length, err });
}
module.exports = handler;
Object.assign(module.exports, { rss, tema, quando, pulisci });
