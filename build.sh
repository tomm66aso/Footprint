#!/bin/sh
# Lo lancia Vercel dopo aver copiato il repo in ./repo: prepara la pagina e la funzione /api/oggi
set -e
O=.vercel/output
mkdir -p $O/static $O/functions/api/oggi.func
sh repo/pagina.sh repo $O/static/index.html
cp repo/storia/oro-m15.bin.gz $O/static/oro-m15.bin
cp repo/api/oggi.js $O/functions/api/oggi.func/index.js
echo '{"runtime":"nodejs22.x","handler":"index.js","launcherType":"Nodejs","shouldAddHelpers":true,"maxDuration":20}' > $O/functions/api/oggi.func/.vc-config.json
echo '{"version":3,"routes":[{"handle":"filesystem"}]}' > $O/config.json
sha256sum $O/static/index.html $O/functions/api/oggi.func/index.js
