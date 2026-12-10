#!/bin/sh
# Renders every illustration to ../img/<name>.png at 2x. Usage: sh render.sh [name ...]
set -e
cd "$(dirname "$0")"
names="$*"
[ -z "$names" ] && names=$(ls *.html | sed 's/\.html$//')
for n in $names; do
  npx -y playwright@1.65.2 screenshot --full-page --viewport-size=3200,800 --wait-for-timeout=800 \
    "file://$PWD/$n.html" "../img/$n.png" >/dev/null
  echo "../img/$n.png"
done
