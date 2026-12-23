#!/bin/bash
# fill.sh <id>: every picture, letter and script the copied files name, from the live site.
cd ~/lab/front-pub/m/$1 || exit 1; H=https://hyperdraft.discordwell.com/roguelike/$1
for round in 1 2 3; do
  grep -rhoE "(assets/)?[A-Za-z0-9_/.-]+-[A-Za-z0-9_-]{8}\.(webp|png|js|css|woff2|json)" --include=*.js --include=*.html --include=*.css . | sed -E 's,^\./,,; s,^assets/,,' | sort -u | while read f; do [ -f "assets/$f" ] || echo "assets/$f"; done > /tmp/fill-$1
  [ -s /tmp/fill-$1 ] || break
  xargs -P 6 -I{} sh -c 'mkdir -p "$(dirname "{}")"; curl -sf -m 20 -o "{}" "'$H'/{}"' < /tmp/fill-$1
done
cd ~/wt/frame; NODE_PATH=~/tools/node_modules node scripts/shelf/shoot.mjs --build ~/lab/front-pub/m/$1 --out ~/lab/front-pub/t $1 | tail -1; cp ~/lab/front-pub/t/shelf.webp ~/lab/front-pub/t/$1.webp
