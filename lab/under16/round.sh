#!/bin/bash
cd ~/lab/under16; rm -f ids-8717.json
node mid.mjs 8717 make 22 clankers:11 depths:11 draft:11 finance:11 kindling:11 mtg:11 pokemon:11 scp:12 yugioh:12
node mid.mjs 8717 make 5 cats:11; node mid.mjs 8717 make 14 hearthstone:11; node mid.mjs 8717 make 6 minecraft:11
node ref.mjs 8717 > ref.txt
./desk.sh 8717 desk a2; ./desk.sh 8717 phone a2
