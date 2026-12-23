# Footprint oro

Footprint dal vivo sull'oro, con il range asiatico e la lettura della rottura di Londra. È una sola pagina (`index.html`), senza server e senza chiavi: il browser di chi la apre si collega direttamente ai dati pubblici di Binance.

## Cosa mostra

- Footprint a 1, 5 e 15 minuti: vendite aggressive a sinistra, acquisti aggressivi a destra, delta, volume, POC, imbalance 3 a 1.
- Range asiatico (di base 01:00–09:00, ora italiana) e finestra di Londra (fino alle 13:00).
- Un'etichetta per ogni rottura del range, decisa alla chiusura della candela a 15 minuti:
  - **confermata**: chiude fuori e il delta spinge nella stessa direzione oltre la soglia;
  - **assorbita**: il delta spinge, ma la candela richiude dentro il range;
  - **debole**: il livello è superato senza una spinta aggressiva.
- Prezzi spostati su quelli del proprio broker, inserendo il prezzo XAUUSD del momento.

La soglia del delta (5% del volume) è un punto di partenza non testato. L'etichetta descrive cosa è successo, non è un segnale di ingresso.

## Dati

Perpetual `XAUUSDT` di Binance Futures. Non è il future GC del COMEX e non è lo spot del broker.

| Uso | Indirizzo |
| --- | --- |
| Scambi e candele dal vivo | `wss://fstream.binance.com/market/ws/xauusdt@aggTrade/xauusdt@kline_1m` |
| Candele passate | `GET https://fapi.binance.com/fapi/v1/klines` |
| Scambi passati (ultime 48 ore) | `GET https://fapi.binance.com/fapi/v1/aggTrades` |

Binance blocca alcuni paesi, tra cui gli Stati Uniti: da lì la pagina si apre ma resta senza dati.

## Prove

I calcoli stanno nel blocco `CORE` di `index.html`. Per provarli:

```
node tests/core.test.js index.html
```

Per vedere la pagina in locale basta aprire `index.html` nel browser.

## Pubblicazione

Sito: https://footprint-oro.vercel.app

Il progetto Vercel `footprint-oro` copia `index.html` da `main` a ogni deploy. L'aggiornamento non è automatico: dopo una modifica serve un nuovo deploy da Vercel (Redeploy). Per renderlo automatico, l'app GitHub di Vercel deve avere accesso a questo repo.
