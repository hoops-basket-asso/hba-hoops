#!/bin/bash
# Lance les tests en parallèle, les plus longs d'abord.
#   bash tests/run.sh            suite complète (≈ 15 min sur 2 cœurs, 3 navigateurs à la fois)
#   bash tests/run.sh --express  série express (≈ 3 min)
#   J=2 bash tests/run.sh        changer le nombre de tests simultanés
# Résultat : une ligne « rc <code> <test> <durée s> » par test dans $OUT (par défaut /tmp/hoops-tests.txt), puis « FIN » et le total.
# Les journaux de chaque test vont dans /tmp/hoops-logs/. Ne pas reconstruire index.html pendant que ça tourne.
cd "$(dirname "$0")/.." || exit 1
J=${J:-3}; OUT=${OUT:-/tmp/hoops-tests.txt}; LOGS=/tmp/hoops-logs; mkdir -p $LOGS; : > "$OUT"
(curl -s -o /dev/null http://127.0.0.1:8099/index.html || (nohup python3 -m http.server 8099 >/dev/null 2>&1 &)); sleep 1
if [ "$1" = "--express" ]; then LIST=$(grep -v '^#' tests/express.txt | grep .); else
  LIST=$( (grep -v '^#' tests/durees.txt | awk '{print $2}'; ls tests/*.js | xargs -n1 basename) | awk '!s[$0]++' | grep -v '^fake-firebase.js$' | while read f; do [ -f tests/$f ] && echo $f; done ); fi
T0=$(date +%s); export OUT LOGS
echo "$LIST" | xargs -P "$J" -I{} bash -c 's=$(date +%s); APP=index.html NODE_PATH=$(npm root -g) timeout 900 node tests/{} > $LOGS/{}.txt 2>&1; echo "rc $? {} $(( $(date +%s)-s ))" >> $OUT'
echo "FIN $(grep -c '^rc 0 ' $OUT)/$(grep -c '^rc ' $OUT) verts en $(( $(date +%s)-T0 )) s" >> "$OUT"
