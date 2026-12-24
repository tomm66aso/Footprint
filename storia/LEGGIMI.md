# Dieci anni di candele M15 dell'oro (XAUUSD, 15 maggio 2012 – 4 marzo 2022)

Dati di partenza: `XAUUSD/XAUUSDm15.csv` da https://github.com/ejtraderLabs/historical-data, licenza Apache 2.0 (testo in `LICENZA-DATI.txt`).

Modifiche fatte da `prepara.py`: orari portati da "New York + 7 ore" a UTC, volumi arrotondati in scala logaritmica, formato compatto.
Il volume è il numero di variazioni di prezzo del broker: non ci sono acquisti e vendite, quindi il delta su questi anni non esiste.

## usa.json

Come si è mosso l'oro dopo i dati USA dal 2012 al 2022, dall'uscita alle 22:00 italiane: per ogni dato la fascia centrale, il caso a metà e fino a 60 casi, divisi tra sopra e sotto le attese. Lo scrive `usa.py` a partire dalle candele qui sopra e dal calendario storico di github.com/epsoft/dataset-forexfactory. Nel repo ci sono le misure ricavate e, sotto `_giorni`, i giorni e gli orari delle uscite con il verso della sorpresa: servono a "Chiedi allo storico".
