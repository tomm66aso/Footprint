#!/bin/sh
# Unisce i pezzi di src/ in una pagina sola: sh pagina.sh <cartella del repo> <file da scrivere>
set -e
S=$1/src
{
  sed '/<!--STILE-->/,$d' $S/pagina.html
  echo '<style>'; cat $S/stile.css; echo '</style>'
  sed '1,/<!--STILE-->/d;/<!--SCRIPT-->/,$d' $S/pagina.html
  echo '<script>'; cat $S/core.js; echo '</script>'
  echo '<script>'; echo '{'
  for f in base mercato dati libri misure footprint testi ordini riquadri oggi candele volumi comandi disegni replay schede impostazioni prova comuni tratti anno dieci storico domanda mercati notizie usa numeri giornata dashboard macro chiedi statistiche tuoi mappa schermo foto dom bolle indicatori posizioni disposizioni inizio avvio; do cat $S/$f.js; echo; done
  echo '}'; echo '</script>'
  sed '1,/<!--SCRIPT-->/d' $S/pagina.html
} > $2
