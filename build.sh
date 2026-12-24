#!/bin/sh
# Lo lancia Vercel dopo aver copiato il repo in ./repo: prepara la pagina e le funzioni /api/oggi, /api/notizie e /api/numeri
set -e
O=.vercel/output
mkdir -p $O/static
sh repo/pagina.sh repo $O/static/index.html
cp repo/storia/oro-m15.bin.gz $O/static/oro-m15.bin
cp repo/storia/usa.json $O/static/usa.json
mkdir -p $O/static/m1
for f in repo/storia/m1/*.bin.gz; do cp $f $O/static/m1/$(basename $f .gz); done
for f in oggi notizie numeri; do
  mkdir -p $O/functions/api/$f.func
  cp repo/api/$f.js $O/functions/api/$f.func/index.js
  echo '{"runtime":"nodejs22.x","handler":"index.js","launcherType":"Nodejs","shouldAddHelpers":true,"maxDuration":20}' > $O/functions/api/$f.func/.vc-config.json
done
echo '{"version":3,"routes":[{"handle":"filesystem"}]}' > $O/config.json
sha256sum $O/static/index.html $O/functions/api/*.func/index.js
