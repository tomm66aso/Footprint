# Footprint oro

Footprint dal vivo sull'oro, con il range asiatico e la lettura della rottura di Londra. È una sola pagina (`index.html`), senza chiavi: il browser di chi la apre si collega direttamente ai dati pubblici di Binance, Bybit, OKX, Bitget, Gate e CFTC. Solo tassi e calendario USA passano da una piccola funzione (`api/oggi.js`), perché quei siti non si leggono dal browser.

## Scheda Oggi

Si apre dalla linguetta in alto o con `#oggi`. La giornata va dalle 23:00 alle 23:00, ora italiana.

- **Cono**: movimento atteso dalle opzioni sull'oro di Bybit (`XAUT`). Parte dal prezzo delle 23:00 e cresce con la radice del tempo: prezzo × volatilità × √(ore / anno). La volatilità è quella al prezzo corrente, interpolata a 24 ore tra le scadenze, presa alla prima apertura della giornata e poi ferma (salvata nel browser).
- **Barre a destra**: once di opzioni aperte per strike, scadenze entro 8 giorni, spostate della distanza tra l'oro di Bybit e il perpetual di Binance. È un mercato piccolo, circa 6.000 once il 23 dicembre 2026: non sono i muri del COMEX.
- **Range della notte**: confronto con le 22 mattine feriali precedenti, su candele da 15 minuti di Binance.
- **Dati USA**: BLS, BEA, Census e riunioni della Fed. Mancano le richieste di disoccupazione e gli indici ISM. Le date della Fed 2027 sono scritte in `api/oggi.js` e vanno riviste a mano.
- **Fondi**: posizioni nette dei gestori sul future COMEX, report CFTC `72hh-3qpy`, tre anni.
- **Tassi reali**: Treasury a 10 anni indicizzato all'inflazione, un anno.

## Cosa mostra

- Footprint a 1, 5 e 15 minuti: vendite aggressive a sinistra, acquisti aggressivi a destra, delta, volume, POC, imbalance 3 a 1.
- Range asiatico (di base 01:00–09:00, ora italiana) e finestra di Londra (fino alle 13:00).
- Striscia delle ultime 24 ore in alto: si tocca per saltare a un orario.
- Volume per prezzo dalle 23:00 (solo Binance), con POC e area di valore al 70% su righe da 1 $. Usa gli scambi dove sono già caricati, altrimenti distribuisce il volume del minuto sui prezzi toccati.
- Volume di ogni candela rispetto al solito: mediana dello stesso quarto d'ora nei giorni feriali dell'ultimo mese.
- **Spinta assorbita**: almeno un terzo degli acquisti nel quarto più alto della candela, lì una volta e mezzo le vendite, chiusura nella metà bassa, volume sopra il solito. Sui minimi il contrario. Non provata sullo storico.
- Un'etichetta per ogni rottura del range, decisa alla chiusura della candela a 15 minuti:
  - **confermata**: chiude fuori e il delta spinge nella stessa direzione oltre la soglia;
  - **assorbita**: il delta spinge, ma la candela richiude dentro il range;
  - **debole**: il livello è superato senza una spinta aggressiva.
- Quanti exchange su cinque spingono nella stessa direzione, nella candela in corso e a ogni rottura.
- Livelli: massimo e minimo asiatico, POC della notte, massimo e minimo di ieri. Delta cumulativo dall'inizio dell'Asia.
- Chi c'è dietro ogni rottura: posizioni aperte che crescono (gente nuova) o calano (chi chiude), e liquidazioni.
- **Prova sullo storico**: ricalcola le rotture di ogni mattina dal 5 gennaio 2026 e misura quanto avrebbero reso, con e senza il filtro del delta.
- **Scheda Ordini**, un secondo grafico separato dal footprint: heatmap degli ordini in attesa, muri mangiati o ritirati, scambi grossi, zone di imbalance.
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

## Movimento e disegni sul footprint

- Il grafico si trascina in ogni direzione, anche oltre l'ultima candela. Due dita allargano tempo e prezzo, trascinando la scala dei prezzi si stringe o si allarga, "Auto" la rimette a misura. Con il mouse: rotella per il tempo, rotella sulla scala (o con Maiusc) per il prezzo.
- Strumenti: linea orizzontale, verticale, di tendenza, rettangolo, long, short, misura, Fibonacci. Le ancore si agganciano a massimi e minimi della candela e al range asiatico entro 7 pixel.
- **Rettangolo e misura**: once scambiate e delta nel riquadro (solo Binance). Dove gli scambi non sono caricati il volume del minuto è distribuito sui prezzi toccati.
- **Long e short**: lotti = rischio in dollari / (distanza dello stop × 100 once). L'esito parte dal minuto in cui il prezzo passa dall'entrata, si giudica dal minuto dopo; se stop e obiettivo cadono nello stesso minuto vale lo stop. Lo storico al minuto dura circa due giorni: l'esito deciso resta salvato.
- I disegni stanno nel browser (`localStorage`, chiave `footprint-oro-disegni`), non passano da un dispositivo all'altro. Si vedono anche in Oggi e Ordini.

## Livelli, posizioni aperte, liquidazioni

- **POC della notte**: stimato dalle candele da 1 minuto, distribuendo il volume di ogni minuto sui prezzi toccati.
- **Ieri**: dalle 23:00 alle 23:00, ora italiana. Il lunedì vale il venerdì.
- **Posizioni aperte**: Binance (`openInterest`, `openInterestHist`, un mese di storico), Bybit, OKX e Bitget dal vivo. Bybit conta entrambi i lati e viene dimezzato. Gate è escluso: `total_size` sale con gli scambi e poi torna indietro di colpo, verificato dal vivo il 23 dicembre 2026. Aprendo la pagina con `#controllo` si vedono gli ultimi valori ricevuti da ogni exchange. La variazione usa solo gli exchange con il dato a inizio e fine candela; sotto la variazione tipica (mediana) la pagina dice "posizioni quasi ferme".
- **Liquidazioni**: Binance (`forceOrder`, al massimo una al secondo), Bybit (`allLiquidation`), OKX (`liquidation-orders`). Gate e Bitget sono esclusi: la loro documentazione non chiarisce quale lato è stato liquidato.

## Scheda Ordini

Si apre dalla linguetta in alto o con `#ordini` in fondo all'indirizzo. I libri ordini si leggono ogni 2 secondi, solo mentre la scheda è aperta (anche in secondo piano: le letture partono dai messaggi degli exchange, non dai timer). L'ultima ora resta a 2 secondi, le 24 ore precedenti a 10 secondi. Le letture si salvano nel browser (IndexedDB, un pezzo ogni 10 minuti, circa 14 MB al giorno) e tornano dopo un ricaricamento. Ogni browser vede solo quello che ha raccolto lui.

| Exchange | Canale |
| --- | --- |
| Binance | `wss://fstream.binance.com/public/ws/xauusdt@depth@500ms`, più `GET /fapi/v1/depth` per la base |
| Bybit | `orderbook.1000.XAUUSDT` |
| OKX | `books`, `XAU-USDT-SWAP` |

- Gate è escluso: tiene blocchi quasi uguali, tra 800 e 1300 once, ogni 2 $, che coprirebbero tutto il resto.
- Bitget è escluso: il canale dal vivo mostra 200 livelli, circa 5 $ attorno al prezzo, e i blocchi grossi si spostano ogni pochi secondi (letture del 23 dicembre 2026). Creerebbe muri finti e una fascia più chiara solo vicino al prezzo.
- **Heatmap**: letture a passi di 0.1 $ fino a 40 $ sopra e sotto il prezzo (sul grafico le righe si uniscono quando sarebbero più sottili di 3 pixel), somma dei tre exchange, con i prezzi riallineati a Binance. Scala logaritmica presa dalle righe visibili: il colore parte dal 28% più grande (Medi) o dal 70% (Tutti) e arriva pieno all'1% più grande. Solo grossi tiene i colori di Medi e mostra il 7% più grande.
- **Cerchi e barre in basso**: once scambiate, comprate e vendute a mercato. Prima dell'apertura della pagina c'è solo Binance.
- **Barre a destra**: libro all'istante in cui finisce il grafico.
- **Muro**: in un solo exchange, almeno 6 volte la sua riga tipica e almeno 20 once, fermo da almeno un minuto.
- **Mangiato**: gli scambi dell'ultimo minuto a quel prezzo spiegano almeno metà della sparizione. **Ritirato**: sparito senza scambi, con il prezzo a meno di 5 $, e non ricomparso entro 2 $ sullo stesso lato.
- **Scambi singoli più grossi**: ultima ora, da quando la pagina è aperta, minimo 5 once. Gli scambi dello stesso lato entro 150 ms contano come uno.
- **Zona di imbalance**: tre o più imbalance in fila in una candela da 5 minuti di Binance. Finisce quando il prezzo la attraversa.

Le soglie sono punti di partenza, non provati sullo storico. Aprendo `#controllo` dopo la scheda Ordini si vedono i migliori prezzi e i muri di ogni libro.

## Prova sullo storico

Candele da 5 minuti di Binance, che contengono già il volume comprato a mercato. Un trade al giorno per regola, entrata alla chiusura della candela del segnale, stop oltre il suo estremo opposto, obiettivo in multipli del rischio, uscita a orario, costo per trade impostabile. Se stop e obiettivo cadono negli stessi 5 minuti vale lo stop. La soglia del delta si sceglie sui primi due terzi del periodo e si controlla sull'ultimo terzo.

Alcuni exchange bloccano certi paesi, tra cui gli Stati Uniti: da lì la pagina si apre, ma una parte dei dati manca.

## Prove

I calcoli stanno nel blocco `CORE` di `index.html`. Per provarli:

```
node tests/core.test.js index.html
node tests/api.test.js
```

Per vedere la pagina in locale basta aprire `index.html` nel browser.

## Pubblicazione

Sito: https://footprint-oro.vercel.app

Il progetto Vercel `footprint-oro` scarica questo repo da `main` e lancia `build.sh`, che prepara la pagina e la funzione `/api/oggi`. L'aggiornamento non è automatico: dopo una modifica serve un nuovo deploy da Vercel (Redeploy). Per renderlo automatico, l'app GitHub di Vercel deve avere accesso a questo repo.
