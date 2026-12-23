#!/bin/bash
cd ~/tools; export SERVER=http://127.0.0.1:8941; O=~/wt/check-shelf/scripts/shelf
one() { local d=/tmp/tryshelf-$1/scripts/shelf; mkdir -p $d /tmp/tryshelf-$1/frontend/src/shelf/pictures /tmp/looksD/$1; cp $O/*.mjs $d/
  sed -i "s|mtg: { seed: 11, pick: 'turn8',|mtg: { seed: $2, window: { width: $3, height: $4 }, decks: { deck: '$5', foe_deck: '$6' },|" $d/games.mjs
  TURNS=$7 timeout 200 node $d/shoot.mjs --look /tmp/looksD/$1 mtg; }
export -f one; export O
printf '%s\n' "ga 11 1000 640 sc32_2026_02_03_1st_mono_green_landfall_netdeck jeskai_control_netdeck 6,9" "gb 4 1728 934 sc32_2026_02_03_1st_mono_green_landfall_netdeck jeskai_control_netdeck 6,9" "gc 7 1000 640 simic_ouroboroid_netdeck jeskai_control_netdeck 7,9" | xargs -P 3 -I{} bash -c 'one {}'
mkdir -p /tmp/looksD/draft; timeout 100 node $O/shoot.mjs --look /tmp/looksD/draft draft
