#!/bin/sh
# Look 3's fourth batch: the aim tag held over every killing blow on the last one standing in eight plays.
cd "$(dirname "$0")"
until grep -q "BATCH3 DONE" out/batch3.log; do sleep 15; done
export BRAIN_PORT=4837
for spec in "fulton-fight-1440 fulton_street_at_dawn 1440 900" "ninth-fight-1024t ninth_street_shakedown 1024 768" "cart-fight-1024t the_ragmans_cart_act1 1024 768" "coffee-fight-1280 coffee_in_the_jungle_act1 1280 720" "anchor-fight-1440 closing_time_at_the_anchor 1440 900" "dips-fight-1440 dips_on_the_trolley_act1 1440 900" "cage-grown-1440 save:out/saves/the_ledger_cage.json 1440 900" "sal-grown-1440 save:out/saves/big_sals_back_office.json 1440 900"; do
  set -- $spec
  echo "=== aim $1"; python3 aim3.py "$1" "$2" "$3" "$4" 2>&1
done
echo "=== drawers"; python3 drawers.py 2>&1
echo BATCH4 DONE
