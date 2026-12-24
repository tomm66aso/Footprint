# Oro dal vivo

Piattaforma sull'oro in quattro sezioni: Oggi, Grafico (candele, footprint, ordini, DOM, fino a quattro grafici insieme), Macro, Statistiche. È una pagina sola, senza chiavi: il browser di chi la apre si collega direttamente ai dati pubblici di Binance, Bybit, OKX, Bitget, Gate e CFTC. Solo tassi, calendario USA e titoli delle notizie passano da due piccole funzioni (`api/oggi.js`, `api/notizie.js`), perché quei siti non si leggono dal browser.

## Com'è fatto il codice

I pezzi stanno in `src/`; `pagina.sh` li unisce in un file solo e `build.sh` lo lancia a ogni pubblicazione su Vercel.

| File | Cosa contiene |
| --- | --- |
| `pagina.html`, `stile.css` | struttura e aspetto, tema scuro e chiaro |
| `core.js` | calcoli puri, senza pagina né rete, coperti dai test |
| `base.js`, `dati.js`, `libri.js`, `misure.js` | impostazioni, collegamenti agli exchange, libri ordini, storia delle candele, sentiment |
| `footprint.js`, `ordini.js`, `candele.js`, `oggi.js` | i grafici |
| `volumi.js` | volume profile fisso sulle candele: per sessione, giornata o settimana |
| `giornata.js`, `dashboard.js` | la sezione Oggi: frase, giornata intera, filo degli orari, i tre riquadri |
| `macro.js`, `usa.js` | la sezione Macro; come ha reagito l'oro ai dati USA dal 2012 al 2025 e il dato di oggi in diretta |
| `domanda.js`, `chiedi.js` | Chiedi allo storico: `domanda.js` legge la frase e trova i casi (calcoli puri, coperti dai test), `chiedi.js` è la schermata |
| `mercati.js`, `notizie.js` | gli altri mercati e quanto spiegano dell'oro; titoli e dollari mossi dopo ognuno |
| `riquadri.js` | i riquadri di Macro e di "Oggi in numeri" |
| `comandi.js`, `disegni.js`, `replay.js` | gesti, disegni, replay |
| `mercato.js` | mercato aperto o chiuso, detto a parole (il calendario è in `core.js`) |
| `posizioni.js` | Posizioni aperte e quota long sotto le candele |
| `numeri.js` | Numeri USA appena usciti e stima della Fed di Cleveland |
| `bolle.js` | Bolle: aggressioni grosse sulle candele, dal vivo e dall'archivio |
| `dom.js` | DOM: ordini in attesa e scambi, riga per riga |
| `schermo.js`, `foto.js` | schermo intero con i comandi che si nascondono, foto del grafico |
| `anno.js` | un anno di candele da 5 minuti, scaricato da Binance e tenuto nel browser (IndexedDB) |
| `indicatori.js` | indicatori dagli ordini e dagli scambi sulle candele, pannello con interruttori e gruppi, archivio del libro di Binance |
| `disposizioni.js` | grafici affiancati: riquadri, cursore insieme, disposizioni salvate |
| `inizio.js` | le due domande della prima volta |
| `statistiche.js` | la sezione Statistiche: sei misure contate nel browser |
| `tuoi.js` | scarico dei dati salvati nel browser, anche quelli delle vecchie sezioni Setup e Diario |
| `dieci.js` | candele M15 dal 2012, verso della giornata, stop vicino ai numeri tondi |
| `storico.js` | le candele prima di Binance sul grafico e nel replay, "Vai a un giorno" |
| `mappa.js` | mappa delle probabilità sul grafico a candele: ventaglio, targhe, elenco, verifica |
| `comuni.js`, `tratti.js` | parole, numeri e pezzi di disegno usati in più sezioni |

Prove: `node tests/core.test.js src/core.js`, `node tests/domanda.test.js` e `node tests/api.test.js`. Per vedere la pagina: `sh pagina.sh . index.html`.

## Oggi (`#oggi`)

- **La frase**: dove sta il prezzo rispetto ad Asia e ieri, e da quanto. Sotto, quanto si è mosso finora contro una giornata tipica (mediana dei 20 giorni prima) e il dato USA che conta.
- **La giornata**: dalle 23:00 alle 23:00. A sinistra le candele M15, a destra quello che manca. Accanto ai livelli c'è la probabilità di arrivarci prima della chiusura, dallo stesso modello della mappa. La barra di un dato USA è larga quanto l'oro si muove di solito nei 15 minuti dopo.
- **Il filo**: rotture, dati e notizie al loro orario, con i dollari mossi dall'oro nei 15 minuti dopo. Se sono troppi restano i più importanti.
- **Perché si muove**: il movimento dalle 23:00 diviso tra dollaro (euro/dollaro), tassi USA (ETF sui titoli a 20 anni), borse (S&P 500) e "solo oro". I pesi vengono da una regressione sui rendimenti a 15 minuti dell'ultimo mese; la quota spiegata è misurata su giornate lasciate fuori dal calcolo. Provato sul 2013-2022 con euro e yen: spiegano in media un quarto dei movimenti di giornata, dal 10% al 55% secondo l'anno. Quello che resta della mattina non dice niente sul pomeriggio: è una lettura, non un segnale.
- **Le altre volte**: la situazione di adesso (posizione rispetto all'Asia o alle 23:00, notte stretta o larga, ieri su o giù) cercata nel passato con gli stessi conti di Chiedi. Se con tutte le condizioni i casi sono meno di 60 se ne toglie una alla volta, partendo dall'ultima. **Il prossimo dato**: da che parte è andato l'oro. Per quattro ore dopo un'uscita diventa **Il dato di oggi** e la segue in diretta.

## Macro (`#macro`)

- **I dati in arrivo**: BLS, BEA, Census e Fed per le date ufficiali. Previsione e dato precedente vengono dal calendario settimanale di Forex Factory, che copre solo la settimana in corso. Oltre, ISM (primo e terzo giorno lavorativo del mese), ADP (mercoledì prima dell'occupazione) e sussidi (giovedì) seguono la loro regola abituale. Le date della Fed 2027 sono scritte in `api/oggi.js` e vanno riviste a mano.
- **Scenario**: 16 dati, dal 2012 al 2025, divisi tra sopra e sotto le attese: percentuale nei primi 15 minuti, media, percorso fino alle 22:00. Misure in parti di una giornata tipica, riportate in dollari di oggi. Sotto il 56% o con meno di 25 casi dice "nessun verso chiaro". Numeri e metodo in `storia/usa.py`.
- **In diretta**: dall'uscita alle 22:00 il movimento di oggi, minuto per minuto dal prezzo di prima, sta sopra i casi passati, con quanti casi erano più giù nello stesso momento. Per occupazione, CPI, PPI e posti vacanti il numero arriva dal testo ufficiale del BLS e la pagina segna da sola sopra o sotto le attese. Per gli altri lo dice chi guarda, con un tocco, e il tocco corregge sempre la scelta automatica. I 30 casi più vicini a oggi dicono quanti sono tornati al prezzo di prima e quanti alle 22:00 erano ancora più in là. Quando non è uscito niente c'è il percorso dell'ultima volta (date in `passate`, da `api/oggi.js`). Su 922 uscite pesanti il movimento dopo un'ora continua il 50% delle volte: è una misura di dove siamo, non un segnale.
- **I numeri ufficiali** (`api/numeri.js`): legge il comunicato del BLS (`bls.gov/news.release/*.nr0.htm`), prende data e ora dalla riga dell'embargo e il numero dalla frase. All'uscita la pagina chiede ogni 10 secondi per 5 minuti, poi una volta al minuto fino a un'ora; la risposta è in comune tra tutti. Quanto ci mette davvero si vede solo alla prossima uscita. Il CPI è il core sul mese, come la previsione. I posti vacanti nel testo hanno un decimale solo: entro 0,05 milioni vale come in linea.
- **Stima dell'inflazione**: per CPI e PCE in arrivo, la stima che la Fed di Cleveland aggiorna ogni giorno lavorativo.
- **Non usati**: le probabilità di Kalshi. Il contratto per chi usa i loro dati vieta di mostrarli ad altri senza un permesso scritto, e questa pagina è pubblica.
- **Altri mercati**: prezzo, variazione dalle 23:00, correlazione con l'oro sui rendimenti di un'ora dell'ultimo mese.
- **La Fed**: il tasso atteso si ricava dai titoli di Stato a 3, 6 e 12 mesi, togliendo il pezzo più corto. È una stima: dentro c'è anche un piccolo premio.
- **Notizie**: titoli dai feed RSS di Investing.com Italia, filtrati per tema; se non rispondono, da Google News. Solo titolo, orario, testata e collegamento. Vanno bene per uso proprio: per vendere la piattaforma servono permessi.
- **Chi è già dentro**: quota long dei conti su Binance e Bybit, dei conti grandi e dei fondi sul COMEX. Anche queste per uso proprio. **Fondi sul COMEX**: report CFTC `72hh-3qpy`, tre anni. **Tassi reali**: Treasury a 10 anni indicizzato all'inflazione. **Opzioni aperte**: Bybit `XAUT`.

## Statistiche (`#statistiche`)

- **Le sei misure** si contano nel browser su tutte le giornate dal maggio 2012 a ieri: storico M15 fino al 10 dicembre 2025, poi l'anno di candele M5 di Binance (`abitudini` e `riassunto` in `core.js`). Una giornata va dalle 23:00 alle 23:00 e conta se ha almeno 20 ore di candele. Le ampiezze sono in parti di una giornata tipica, cioè la mediana dei 20 giorni prima.
- **Londra rompe l'Asia** e **notte stretta**: orari delle Opzioni. Stretta sotto 0,7 volte la notte mediana dei 20 giorni prima, larga sopra 1,35. **Mesi**: chiusura su chiusura, il mese in corso non conta.
- **Occupazione USA**: numeri fissi 2012-2025 da `storia/usa.py`, perché sopra e sotto le attese richiede il dato uscito e la previsione.
- Il conto sul solo storico è verificato contro uno fatto a parte in Python: 3.399 giornate, stesse percentuali (`tests/core.test.js`).

### Chiedi allo storico
- Si scrive una situazione a parole. Niente intelligenza artificiale: `Do.leggi` riconosce un elenco di modi di dire (giorni, orari, notte asiatica, massimi e minimi, giorni prima, quanto si è già mosso, dati USA) e mostra ogni condizione capita. Quello che non capisce lo scrive. Una frase negata non diventa il suo contrario: finisce tra le cose non capite.
- Il conto parte quando la situazione si verifica (chiusura della candela M15, orario, uscita del dato) e finisce alle 22:00, se non è scritto altro. Al massimo un caso al giorno, sullo storico dal 2012 e sull'ultimo anno insieme. Misure in parti di una giornata tipica, riportate in dollari di oggi: "sale di 40 $" vuol dire 40 $ di oggi.
- Il confronto è con tutti i giorni, dalla stessa ora alla stessa ora. **Non si distingue dal caso**: differenza entro il margine al 95%. **Indizio debole**: la supera, ma non quella al 99% o non dalla stessa parte in tutti gli anni. **Una differenza c'è**: supera il 99% e tiene nel 2012-2018 e nel 2019-2025.
- Se oggi è uno dei casi, il suo percorso sta sopra gli altri. Sopra e sotto le attese vale solo fino al 10 dicembre 2025.

### Oggi in numeri
- **È già stato fatto?**: nelle giornate con il prezzo nello stesso punto del range (±15%) alla stessa ora, quante volte massimo e minimo erano già quelli definitivi. **Giornate simili**: percorso dalle 23:00 più vicino, misurato sull'ampiezza tipica dei 20 giorni prima.
- **Notte**: confronto con le 22 mattine feriali precedenti, su candele da 15 minuti.
- **Prossima ora**: ampiezza stimata dei prossimi 60 minuti. Regressione sul logaritmo dell'ampiezza con ora del giorno, ultima ora e ultime 24, imparata nel browser su un anno di candele da un'ora. Non dice la direzione.
- **Atteso oggi**: movimento atteso dalle opzioni sull'oro di Bybit (`XAUT`). Parte dal prezzo delle 23:00 e cresce con la radice del tempo: prezzo × volatilità × √(ore / anno). La volatilità è interpolata a 24 ore, presa alla prima apertura della giornata e poi ferma.

## Lo storico dal 2012

`storia/oro-m15.bin.gz` (1,4 MB) contiene le candele M15 di XAUUSD dal 15 maggio 2012 all'11 dicembre 2025, `storia/m1/` quelle al minuto dal gennaio 2021, un file al mese (circa 110 kB). Fonti, licenze e controlli in `storia/LEGGIMI.md`: **la parte dopo marzo 2022 e tutti i minuti vanno chiariti con Dukascopy prima di vendere**. La pagina scarica solo quello che serve.
- Su questi anni non ci sono acquisti e vendite, quindi niente delta.
- **Verso della giornata**: alle 11:00, se il prezzo è nel terzo alto o basso del range dalle 23:00, si misura quanto continua fino alle 17:30. 2012-2025: 2.443 giorni, giusto il 51%, in media +4.8% del range tipico (±2.0).
- **Numeri tondi**: avviso se lo stop è fino a 3 $ oltre un multiplo di 50, o 1 $ oltre un multiplo di 10.



## Grafico (`#grafico`)

- Candele M1, M3, M5, M15, M30, H1, H4, giorno e settimana di `XAUUSDT` su Binance, dall'11 dicembre 2025, con volume e delta. **Prima di quella data** le candele vengono dallo storico: da M15 in su dal maggio 2012, M1, M3 e M5 dal gennaio 2021. Arrivano scorrendo indietro, oppure con **Vai a un giorno** sotto il grafico. Lì il volume è il numero di variazioni di prezzo, con una scala sua, e il delta non c'è. H4, giorno e settimana partono dalle 23:00 italiane. Il weekend è nascosto, si può mostrare.
- **Vai a un giorno** su M1, M3 e M5 apre il replay alla fine di quel giorno, perché anni di minuti sarebbero troppi da caricare. Lo stesso succede passando a quelle durate mentre si guarda il passato.
- **Replay**: si sceglie un giorno dal 2012 in poi, una candela o un giorno a caso. Il futuro sparisce e la candela in corso si ricostruisce minuto per minuto, su qualsiasi durata; prima del 2021 a quarti d'ora. I trade di prova usano lo stop iniziale come rischio; se stop e obiettivo cadono nello stesso minuto vale lo stop. I risultati si salvano in `footprint-oro-trade` e si scaricano dalle Opzioni.
- **Assi**: si trascina la scala dei prezzi o la riga degli orari per stringerle e allargarle, due tocchi le rimettono a misura. Vale per candele, footprint e ordini. La rotella sopra un asse cambia solo quello.
- **VP** (volume profile fisso, spento finché non si accende): solo sulle candele. Un profilo per sessione (Asia con l'orario delle Opzioni, Londra fino alle 9:30 di New York, New York fino alle 16:00 di New York), per giornata o per settimana; oltre H1 passa alla giornata, sul giornaliero alla settimana. Riga piena il POC, tratteggi l'area di valore al 70%, su righe da 1 $. Scambi veri dove il footprint li ha, candele al minuto nelle ultime 50 ore, prima candele M5 con il volume diviso tra minimo e massimo. Prima di dicembre 2025 conta le variazioni di prezzo invece delle once: minuti dal 2021, quarti d'ora prima. Nel replay usa solo quello che si era già scambiato.
- **Disegni**: linee, canale, rettangolo, Fibonacci, testo, misura, long e short. Colore, spessore, tratto, testo, blocco, copia, avviso al tocco. Le ancore si agganciano a massimi e minimi entro 7 pixel. Sono gli stessi nel footprint.
- Gli avvisi suonano solo a pagina aperta.
- **Testi** su long e short: toglie le scritte dal disegno. La scelta vale anche per i successivi. I numeri restano nel pannello.
- **Schermo intero**: vale per grafico, footprint e ordini. I comandi stanno sopra il grafico e spariscono dopo 2,6 secondi; tornano muovendo il mouse, toccando il grafico o con Tab. Restano finché c'è uno strumento attivo, un pannello aperto o un replay. La barra del replay compare solo se un replay è già partito.
- **Foto**: il grafico ridisegnato almeno a densità doppia, senza selezioni, con titolo, data e fonte. Si condivide, si copia o si scarica (PNG). I lotti non compaiono, perché direbbero quanto si rischia. Se si guarda il passato la data è quella del bordo destro.
- Sul passato, volume e delta di un rettangolo sono stimati dalle candele: il volume è distribuito sui prezzi toccati.

### Più grafici insieme
- Da uno a quattro riquadri sul computer, uno o due sul telefono. Ognuno ha tipo, durata, zoom, posizione, VP e probabilità suoi; disegni e livelli sono gli stessi ovunque. La mappa degli ordini sta in un riquadro solo.
- **Cursore insieme**: la stessa ora e lo stesso prezzo segnati su tutti; nella testata di ogni riquadro massimo, minimo e chiusura di quella candela. Si spegne da Disposizioni.
- **Disposizioni**: sette pronte più quelle salvate con un nome (al massimo 12). Le divisioni si trascinano, due tocchi le rimettono a metà.
- **Replay** e **Vai a un giorno** valgono per tutti i riquadri a candele, sullo stesso momento. Footprint e ordini durante il replay si fermano: mostrerebbero il futuro.
- Come funziona: il riquadro attivo usa gli elementi di sempre (`#wrap` si sposta nella sua cella). Gli altri hanno due tele loro e si disegnano prestando le variabili del grafico (`conR` in `disposizioni.js`), non più di quattro volte al secondo. Mentre succede `RQS` è diverso da zero e nessuno tocca la pagina.

### Indicatori sulle candele

Il tasto **Indicatori** apre un pannello con un interruttore per ogni cosa che si vede sulle candele. Gli indicatori del libro e degli scambi valgono per il singolo riquadro (`S.gI`, sigle separate da spazi), i gruppi salvati stanno in `S.gG`.

- **Muri**: gli stessi della scheda Ordini, fermi da almeno un minuto. Quelli dello stesso lato a meno di 60 centesimi, su exchange diversi, diventano uno.
- **Mangiati o ritirati**: fine dei muri visti nelle ultime 24 ore a pagina aperta. Fino a H4.
- **Strada libera**: once visibili nei 5 $ sopra e sotto il prezzo, sui tre libri. Non conta quelle che arrivano dopo.
- **Sbilanciamento**: (acquisti − vendite) / totale in attesa entro lo 0.2% dal prezzo, media dei minuti della candela. Fino a ieri dall'archivio pubblico di Binance (`data.binance.vision`, `bookDepth`, circa mezzo megabyte al giorno, letto dal browser e tenuto in IndexedDB già ridotto a un valore al minuto), oggi dai tre exchange e solo a pagina aperta. L'archivio ha quella fascia dal 15 gennaio 2026. Fino a H4 e per tre settimane alla volta.
- **Assorbimento**: delta di almeno tre volte il solito e prezzo che non si muove da quella parte per più del 15% del movimento solito. Il solito è la mediana delle candele degli ultimi cinque giorni (al massimo 480). Solo a candela chiusa, poi non cambia.
- **Bolle** (tasto **Bolle** sopra il grafico, `S.bq` la misura): le aggressioni più grosse di ogni candela. Un'aggressione è quello che lo stesso lato scambia a mercato su un exchange con meno di 150 ms tra uno scambio e l'altro. Tutte: da 50 once, tre per candela. Medie: da 100, due. Grosse: da 200, due. A pagina aperta arrivano dal vivo da tutti gli exchange e restano 24 ore; il resto di oggi si ricarica dagli scambi di Binance, all'indietro fino a dove si vede (sul telefono un'ora, il resto si chiede); i giorni prima solo da Binance, dall'archivio pubblico (`aggTrades`, da 5 a 15 MB al giorno, circa 7 di media sulle 27 giornate lette). Lo legge un lavoro a parte nel browser, che tiene solo le aggressioni da 50 once in su, poche decine di kB al giorno in IndexedDB. Sul computer i giorni che mancano si caricano da soli fino a cinque, oltre e sul telefono si chiede. Fino a H4, dall'11 dicembre 2025. L'archivio di ieri esce in mattinata.
- **Delta cumulativo**: riparte con l'inizio dell'Asia, su H4 ogni settimana, oltre non riparte.

- **Posizioni aperte** e **Quanti sono long** (`posizioni.js`): once aperte su Binance, quota dei conti long e quota long delle posizioni dei conti grandi (il 20% con più margine). I giorni passati dall'archivio pubblico (`metrics`, circa 11 kB al giorno, una lettura ogni 5 minuti, dall'11 dicembre 2025), quattro file alla volta e solo quelli dei giorni a schermo, poi restano in IndexedDB. Le ultime 41 ore dalle letture a 5 minuti di Binance. Su ogni candela vale l'ultima lettura prima della chiusura, al massimo di mezz'ora prima.

**Prova** su circa 80 giornate da gennaio a dicembre 2026, solo dati di Binance, una lettura ogni 5 minuti: nel decimo di momenti con il libro più sbilanciato verso gli acquisti il prezzo è salito nei 15 minuti dopo nel 51% dei casi, in quello verso le vendite nel 51%. Dopo 777 assorbimenti misurati su 15 minuti è tornato indietro nel 44% dei casi nei 15 successivi. Descrivono il presente, non prevedono: per questo non ci sono frecce. Non provati: l'assorbimento vicino ai livelli, muri e strada libera.

**Prova di bolle e spazzate** su 27 giornate del 2026, prezzo di partenza due secondi dopo l'aggressione, quante volte il prezzo è dalla stessa parte:

| | casi | 1 min | 5 min | 15 min |
| --- | --- | --- | --- | --- |
| Da 100 a 200 once | 8.600 | 49,1% | 49,5% | 49,2% |
| Da 200 a 400 once | 2.539 | 49,4% | 48,5% | 49,5% |
| Da 400 once | 934 | 49,9% | 52,6% | 49,8% |
| Spazzate da 0.5 $ | 20.297 | 49,5% | 48,5% | 49,2% |
| Spazzate da 1 $ | 11.607 | 49,4% | 48,5% | 49,2% |
| Momenti a caso | | 49,7% | 49,7% | 50% |

Tutte le differenze stanno dentro l'errore calcolato giorno per giorno: non anticipano il prezzo.

**Prova di posizioni aperte e quota long**, 8.100 letture orarie dal 20 gennaio al 23 dicembre 2026, prezzo dopo 4 e 24 ore. Quota long nel decimo più alto e più basso degli ultimi 30 giorni (tre misure), posizioni aperte nel quinto che cresce o cala di più in 4 e 24 ore con il prezzo su o giù: 28 confronti. Uno solo esce dall'errore, di poco: con le posizioni dei grandi molto long il prezzo dopo 24 ore era più su nel 39,5% dei casi (più o meno 8,6) contro il 48,8% di sempre. Con 28 confronti uno così esce anche per caso: non è un segnale.

### Mappa delle probabilità
Il ventaglio sta solo sul grafico a candele, si accende e si spegne con il tasto **Probabilità** (o da **Indicatori**). Footprint e ordini non la mostrano.
- **Cosa dice**: la probabilità che il prezzo arrivi a un livello entro le 23:00 (o le 17:30). Vale per massimi e minimi di oggi, Asia, ieri e settimana scorsa, per le linee orizzontali e per i rettangoli. Su long e short dice chi viene toccato per primo, obiettivo o stop.
- **Come lo calcola** (`core.js`, da `giornoP` a `provaP`): la giornata è divisa in 96 quarti d'ora. L'ampiezza che resta viene dal profilo tipico degli ultimi 40 giorni e da quanto si è mosso il prezzo nell'ultima ora, oggi e ieri. La distanza del livello in ampiezze dà una probabilità, corretta con una logistica su quello che è successo davvero.
- **Non sa la direzione** e non sa dei dati USA in arrivo.
- La sezione Oggi usa lo stesso modello per dire quante volte su 100 si arriva a un livello.
- **Verifica**: ogni giorno impara solo da quelli prima. Su dati veri, 23 dicembre 2026: 45.182 previsioni su 216 giorni, dette e successe entro 4 punti in ogni fascia del 10%. La pagina rifà il conto da sola in "Quanto ci prende".
- Prima dell'1:00, dopo le 22:30 e nel weekend non risponde. Nel replay parte da fine febbraio 2026.

## Footprint e ordini

- Footprint M1, M3, M5, M15, M30 e H1: vendite aggressive a sinistra, acquisti aggressivi a destra, delta, volume, POC, imbalance 3 a 1.
- Range asiatico (di base 01:00–09:00, ora italiana) e finestra di Londra (fino alle 13:00).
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

### DOM
- Si accende con il tasto **DOM**: sul computer prende il posto della colonna dei numeri accanto a grafico, footprint e ordini; sul telefono si apre a tutta pagina dalla scheda Ordini. Nel replay del grafico non compare.
- Somma gli stessi libri della scheda Ordini (Binance, Bybit, OKX), riportati sui prezzi di Binance, a righe da 0.1, 0.5 o 1 $. Si aggiorna 4 volte al secondo; Binance manda il libro ogni mezzo secondo.
- Ai bordi il venduto e il comprato di 5 minuti, 15 minuti, 1 ora o 4 ore. I + e − sono la variazione su 10 secondi, solo con gli stessi exchange collegati.
- Le aggressioni, ognuna con il suo tasto (`S.dmI`). **Spinta**: once comprate e vendute a mercato negli ultimi 30 secondi, e quante volte il solito va Binance rispetto allo stesso quarto d'ora dell'ultimo mese. **Colpi**: nelle colonne ai bordi gli ultimi 30 secondi sono colorati, il resto è grigio. **Bolle**: gli ultimi 2 minuti accanto ai prezzi, a passi di 5 secondi. **Spazzate**: una sola aggressione da almeno 50 once che attraversa almeno 1 $, segnata con una freccia lunga quanto il tratto preso, più la frase in fondo. Con le bolle accese sul computer il DOM si allarga.
- Acceso, tiene collegati i libri anche fuori dalla scheda Ordini: la heatmap intanto raccoglie. Non manda ordini.

## Mercato aperto e chiuso

- Orari del future sull'oro al COMEX: da domenica alle 18:00 a venerdì alle 17:00 di New York, con le due ore legali calcolate a parte. In Italia di solito riapre a mezzanotte tra domenica e lunedì, alle 23:00 nelle settimane in cui l'ora legale è diversa.
- Chiuso a Natale, Capodanno e Venerdì Santo. Si ferma prima alle 13:45 la vigilia di Natale, alle 14:30 nelle feste USA di metà settimana, alle 13:00 se Juneteenth o il 4 luglio cadono di venerdì, alle 14:45 il giorno dopo il Ringraziamento. Le regole sono in `feste()` dentro `core.js`: vanno confrontate ogni anno con il calendario CME. Il broker può avere orari diversi.
- Controllate sulle candele 2012-2022: nei giorni di chiusura intera non c'erano scambi, tranne tre ore il Venerdì Santo del 2015.
- I festivi valgono come i weekend: candele nascoste, fuori dalle statistiche. "Ieri" è l'ultima giornata aperta. Nei giorni di chiusura anticipata la mappa delle probabilità arriva fino alla chiusura.

## Dati

Perpetual sull'oro. Non è il future GC del COMEX e non è lo spot del broker. Prezzo, candele passate, etichetta e prova sullo storico usano solo Binance `XAUUSDT`.

| Uso | Indirizzo |
| --- | --- |
| Scambi e candele dal vivo | `wss://fstream.binance.com/market/ws/xauusdt@aggTrade/xauusdt@kline_1m/xauusdt@forceOrder` |
| Candele passate | `GET https://fapi.binance.com/fapi/v1/klines` |
| Scambi passati (ultime 48 ore) | `GET https://fapi.binance.com/fapi/v1/aggTrades` |
| Altri mercati | stesse candele per `XAGUSDT`, `TMFUSDT`, `SPYUSDT`, `QQQUSDT`, `CLUSDT`, `COPPERUSDT`, `XPTUSDT`, `BTCUSDT`; `EURUSDT` da `data-api.binance.vision`, con `api.binance.com` di riserva |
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

## Scheda Ordini

Si apre da Grafico, tasto Ordini, o con `#ordini` in fondo all'indirizzo. I libri ordini si leggono ogni 2 secondi, solo mentre la scheda è aperta (anche in secondo piano: le letture partono dai messaggi degli exchange, non dai timer). L'ultima ora resta a 2 secondi, le 24 ore precedenti a 10 secondi. Le letture si salvano nel browser (IndexedDB, un pezzo ogni 10 minuti, circa 14 MB al giorno) e tornano dopo un ricaricamento. Ogni browser vede solo quello che ha raccolto lui.

| Exchange | Canale |
| --- | --- |
| Binance | `wss://fstream.binance.com/public/ws/xauusdt@depth@500ms`, più `GET /fapi/v1/depth` per la base |
| Bybit | `orderbook.1000.XAUUSDT` |
| OKX | `books`, `XAU-USDT-SWAP` |

- Gate è escluso: tiene blocchi quasi uguali, tra 800 e 1300 once, ogni 2 $, che coprirebbero tutto il resto.
- Bitget è escluso: il canale dal vivo mostra 200 livelli, circa 5 $ attorno al prezzo, e i blocchi grossi si spostano ogni pochi secondi (letture del 23 dicembre 2026). Creerebbe muri finti e una fascia più chiara solo vicino al prezzo.
- **Heatmap**: letture a passi di 0.1 $ fino a 40 $ sopra e sotto il prezzo (sul grafico le righe si uniscono quando sarebbero più sottili di 3 pixel), somma dei tre exchange, con i prezzi riallineati a Binance. Scala logaritmica presa dalle righe visibili: il colore parte dal 28% più grande (Medi) o dal 70% (Tutti) e arriva pieno all'1% più grande. Grossi tiene i colori di Medi e mostra il 7% più grande.
- **Bolle e barre in basso**: once scambiate, comprate e vendute a mercato. Il tasto Bolle le accende e ne cambia la misura (`S.hB`, `S.hbq`). Prima dell'apertura della pagina c'è solo Binance.
- **Barre a destra**: libro all'istante in cui finisce il grafico.
- **Muro**: in un solo exchange, almeno 6 volte la sua riga tipica e almeno 20 once, fermo da almeno un minuto.
- **Mangiato**: gli scambi dell'ultimo minuto a quel prezzo spiegano almeno metà della sparizione. **Ritirato**: sparito senza scambi, con il prezzo a meno di 5 $, e non ricomparso entro 2 $ sullo stesso lato.
- **Scambi singoli più grossi**: ultima ora, da quando la pagina è aperta, minimo 5 once. Gli scambi dello stesso lato entro 150 ms contano come uno.
- **Zona di imbalance**: tre o più imbalance in fila in una candela da 5 minuti di Binance. Finisce quando il prezzo la attraversa.

Le soglie sono punti di partenza, non provati sullo storico. Aprendo `#controllo` dopo la scheda Ordini si vedono i migliori prezzi e i muri di ogni libro.

## Prova sullo storico

Candele da 5 minuti di Binance, che contengono già il volume comprato a mercato. Un trade al giorno per regola, entrata alla chiusura della candela del segnale, stop oltre il suo estremo opposto, obiettivo in multipli del rischio, uscita a orario, costo per trade impostabile. Se stop e obiettivo cadono negli stessi 5 minuti vale lo stop. La soglia del delta si sceglie sui primi due terzi del periodo e si controlla sull'ultimo terzo.

Alcuni exchange bloccano certi paesi, tra cui gli Stati Uniti: da lì la pagina si apre, ma una parte dei dati manca.

## Dati personali

Tutto quello che si salva sta nel browser di chi usa la pagina (`localStorage`, chiavi che iniziano con `footprint-oro`). Da **Opzioni, I tuoi dati** si scarica: un file JSON con tutto, uno CSV con i trade. Le sezioni Setup e Diario sono state tolte il 24 dicembre 2026: i dati di chi le usava restano dove sono e si scaricano da lì. Non ci sono account.

## Pubblicazione

Sito: https://footprint-oro.vercel.app

Il progetto Vercel `footprint-oro` scarica questo repo da `main` e lancia `build.sh`, che prepara la pagina e le funzioni `/api/oggi` e `/api/notizie`. L'aggiornamento non è automatico: dopo una modifica serve un nuovo deploy da Vercel (Redeploy). Per renderlo automatico, l'app GitHub di Vercel deve avere accesso a questo repo.
