#!/bin/sh
# Every hue.py run of B3, in one place, so the numbers can be rebuilt. Run from B3/.
set -e
H="python3 -I scripts/hue.py"
$H ref/covers --json measure/ref/covers_full.json --label "covers 1928-36, whole" > measure/ref/covers_full.txt
$H ref/covers --crop 0.25,0.95,0.03,0.97 --json measure/ref/covers_art.json --label "covers 1928-36, art zone" > measure/ref/covers_art.txt
$H ref/paperbacks --json measure/ref/paperbacks_full.json --label "paperbacks 1943-50, whole" > measure/ref/paperbacks_full.txt
$H ref/paperbacks --crop 0.25,0.95,0.03,0.97 --json measure/ref/paperbacks_art.json --label "paperbacks 1943-50, art zone" > measure/ref/paperbacks_art.txt
M=measure/old
$H $M/sheets --key auto --json $M/sheets.json --label "old sheets" > $M/sheets.txt
for k in sprites bgs cards relics busts mocks; do $H $M/$k --json $M/$k.json --label "old $k" > $M/$k.txt; done
python3 -I scripts/hue.py ../B2/mock/battle_cleared.png ../B2/mock/battle_cleared_office.png ../B2/mock/battle_cleared_rooftop.png --json measure/old/cleared_mocks.json --label "old cleared screens" > measure/old/cleared_mocks.txt
