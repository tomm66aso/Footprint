# Lo storico dell'oro, dal 15 maggio 2012 all'11 dicembre 2025

Dall'11 dicembre 2025 in poi le candele arrivano da Binance, dal vivo. Qui c'è quello che viene prima.

| File | Cosa c'è | Da dove viene |
| --- | --- | --- |
| `oro-m15.bin.gz` | candele M15, 319.667 | fino al 4 marzo 2022 `XAUUSD/XAUUSDm15.csv` di https://github.com/ejtraderLabs/historical-data, licenza Apache 2.0 (testo in `LICENZA-DATI.txt`); poi tick di Dukascopy |
| `m1/AAAA-MM.bin.gz` | candele al minuto, 60 mesi da gennaio 2021 | tick di Dukascopy |
| `usa.json` | come si è mosso l'oro dopo i dati USA, dal 2012 al 2025 | misure ricavate dalle candele e dal calendario di https://github.com/marounnader993-coder/gym-market-data |

**Licenze.** I tick di Dukascopy vengono da due raccolte pubbliche: https://github.com/Touhid-HZ/xauusd-tick-data-2023 (e 2024, 2025; confezione con licenza MIT, "per ricerca, studio e uso personale") e https://github.com/marounnader993-coder/gym-market-data (2021 e 2022, senza una licenza scritta). I prezzi restano di Dukascopy Bank SA. Per un uso personale va bene; **prima di vendere la piattaforma serve il permesso di Dukascopy, oppure si sostituiscono** `m1/` e la parte dopo il 4 marzo 2022: basta rifare i file con `prepara.py`. Lo stesso vale per il calendario, che in origine è di Forex Factory.

**Come sono fatti** (`tick.c`, `prepara.py`). Orari in UTC, prezzi in centesimi, formato compatto. Dai tick si usa il prezzo medio tra domanda e offerta. Il volume è il numero di variazioni di prezzo del broker: non ci sono acquisti e vendite, quindi su questi anni il delta e il footprint non esistono.

**Controlli del 24 dicembre 2026.**
- Le due fonti si sovrappongono dal 2013 al 2022: tolta la differenza fissa di 0,16 $ (una è il prezzo di vendita, l'altra il medio), le chiusure M15 stanno entro 0,12 $ nel 90% dei casi e 0,37 $ nel 99%.
- L'orologio del file di ejtraderLabs è l'ora dell'Europa orientale, non "New York + 7" come era scritto qui prima: nelle 3-4 settimane l'anno in cui Europa e USA cambiano l'ora in date diverse, le candele erano spostate di un'ora. Corretto, e rifatte le statistiche.
- Il passaggio a Binance: `XAUUSDT` parte l'11 dicembre 2025 alle 9:00 italiane. Fino a fine dicembre scambiava poco e stava di solito entro una decina di dollari dal prezzo spot, con punte di 20-25: al confine può esserci uno scalino.
- Le giornate 2023-2025 ricavate dai tick sono identiche a quelle pubblicate nella raccolta. Nessun buco oltre i weekend e le feste.

## usa.json

Lo scrive `usa.py`: dall'uscita alle 22:00 italiane, per ogni dato la fascia centrale, il caso a metà e fino a 60 casi, divisi tra sopra e sotto le attese. Sotto `_giorni` ci sono i giorni e gli orari delle uscite con il verso della sorpresa: servono a "Chiedi allo storico".
