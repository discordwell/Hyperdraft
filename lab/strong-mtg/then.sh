#!/bin/bash
# waits for the first pool, then plays the second on the same server
. ~/lab/strong-mtg/names.sh
while pgrep -f "^/bin/bash ./pool.sh final6.log" > /dev/null; do sleep 5; done
exec ~/lab/strong-mtg/pool.sh final6b.log "400 $golgari:$red" "410 $simic:$jeskai" "420 $izzet:$landfall" "430 $landfall:$azorius" "440 $azorius:$dimir" "450 $dimir:$golgari"
