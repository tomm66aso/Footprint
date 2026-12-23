# Footprint oro

Footprint dal vivo sull'oro, con il range asiatico e la lettura della rottura di Londra. È una sola pagina (`index.html`), senza server e senza chiavi: il browser di chi la apre si collega direttamente ai dati pubblici di Binance, Bybit, OKX, Bitget e Gate.

## Cosa mostra

- Footprint a 1, 5 e 15 minuti: vendite aggressive a sinistra, acquisti aggressivi a destra, delta, volume, POC, imbalance 3 a 1.
- Range asiatico (di base 01:00–09:00, ora italiana) e finestra di Londra (fino alle 13:00).
- Un'etichetta per ogni rottura del range, decisa alla chiusura della candela a 15 minuti:
  - **confermata**: chiude fuori e il delta spinge nella stessa direzione oltre la soglia;
  - **assorbita**: il delta spinge, ma la candela richiude dentro il range;
  - **debole**: il livello è superato senza una spinta aggressiva.
- Quanti exchange su cinque spingono nella stessa direzione, nella candela in corso e a ogni rottura.
- Livelli: massimo e minimo asiatico, POC della notte, massimo e minimo di ieri. Delta cumulativo dall'inizio dell'Asia.
- Chi c'è dietro ogni rottura: posizioni aperte che crescono (gente nuova) o calano (chi chiude), e liquidazioni.
- **Prova sullo storico**: ricalcola le rotture di ogni mattina dal 5 gennaio 2026 e misura quanto avrebbero reso, con e senza il filtro del delta.
- Prezzi spostati su quelli del proprio broker, inserendo il prezzo XAUUSD del momento.

La soglia del delta (5% del volume) è un punto di partenza non testato. L'etichetta descrive cosa è successo, non è un segnale di ingresso.

## Dati

Perpetual sull'oro. Non è il future GC del COMEX e non è lo spot del broker. Prezzo, candele passate, etichetta e prova sullo storico usano solo Binance `XAUUSDT`.

| Uso | Indirizzo |
| --- | --- |
| Scambi e candele dal vivo | `wss://fstream.binance.com/market/ws/xauusdt@aggTrade/xauusdt@kline_1m/xauusdt@forceOrder` |
| Candele passate | `GET https://fapi.binance.com/fapi/v1/klines` |
| Scambi passati (ultime 48 ore) | `GET https://fapi.binance.com/fapi/v1/aggTrades` |
| Bybit `XAUUSDT` | `wss://stream.bybit.com/v5/public/linear`, quantità in once |
| OKX `XAU-USDT-SWAP` | `wss://ws.okx.com:8443/ws/v5/public` (in alternativa porta standard e server europeo), 1 contratto = 0.001 once |
| Bitget `XAUUSDT` | `wss://ws.bitget.com/v2/ws/public`, quantità in once |
| Gate `XAU_USDT` | `wss://fx-ws.gateio.ws/v4/ws/usdt`, 1 contratto = 0.0001 once |

Gli altri quattro exchange si contano da quando si apre la pagina. Prima di sommarli, i loro prezzi vengono riallineati a Binance con la differenza media degli ultimi 30 secondi circa. BingX è escluso apposta: dichiara volumi enormi con pochissime posizioni aperte.

## Livelli, posizioni aperte, liquidazioni

- **POC della notte**: stimato dalle candele da 1 minuto, distribuendo il volume di ogni minuto sui prezzi toccati.
- **Ieri**: dalle 23:00 alle 23:00, ora italiana. Il lunedì vale il venerdì.
- **Posizioni aperte**: Binance (`openInterest`, `openInterestHist`, un mese di storico), Bybit, OKX e Bitget dal vivo. Bybit conta entrambi i lati e viene dimezzato. Gate è escluso: `total_size` sale con gli scambi e poi torna indietro di colpo, verificato dal vivo il 23 dicembre 2026. Aprendo la pagina con `#controllo` si vedono gli ultimi valori ricevuti da ogni exchange. La variazione usa solo gli exchange con il dato a inizio e fine candela; sotto la variazione tipica (mediana) la pagina dice "posizioni quasi ferme".
- **Liquidazioni**: Binance (`forceOrder`, al massimo una al secondo), Bybit (`allLiquidation`), OKX (`liquidation-orders`). Gate e Bitget sono esclusi: la loro documentazione non chiarisce quale lato è stato liquidato.

## Prova sullo storico

Candele da 5 minuti di Binance, che contengono già il volume comprato a mercato. Un trade al giorno per regola, entrata alla chiusura della candela del segnale, stop oltre il suo estremo opposto, obiettivo in multipli del rischio, uscita a orario, costo per trade impostabile. Se stop e obiettivo cadono negli stessi 5 minuti vale lo stop. La soglia del delta si sceglie sui primi due terzi del periodo e si controlla sull'ultimo terzo.

Alcuni exchange bloccano certi paesi, tra cui gli Stati Uniti: da lì la pagina si apre, ma una parte dei dati manca.

## Prove

I calcoli stanno nel blocco `CORE` di `index.html`. Per provarli:

```
node tests/core.test.js index.html
```

Per vedere la pagina in locale basta aprire `index.html` nel browser.

## Pubblicazione

Sito: https://footprint-oro.vercel.app

Il progetto Vercel `footprint-oro` copia `index.html` da `main` a ogni deploy. L'aggiornamento non è automatico: dopo una modifica serve un nuovo deploy da Vercel (Redeploy). Per renderlo automatico, l'app GitHub di Vercel deve avere accesso a questo repo.
