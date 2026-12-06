#!/bin/sh
# Look 3's third batch: drinking in the two cases that pour, sound and motion at normal speed, the two whole runs.
cd "$(dirname "$0")"
until grep -q "BATCH2 DONE" out/batch2.log; do sleep 10; done
echo "=== drink: two drunks"; python3 play3.py save:out/saves/drunks-drinks.json 1440 900 mouse drink drunks-drink-1440 2>&1 | grep -v "^      ("
echo "=== drink: jungle"; python3 play3.py save:out/saves/jungle-drinks.json 1280 720 mouse drink jungle-drink-1280 2>&1 | grep -v "^      ("
echo "=== drink: two drunks as dealt"; python3 play3.py two_drunks_swinging_act1 1024 768 touch drink drunks-drinkplain-1024t 2>&1 | grep -v "^      ("
echo "=== sound: cellar"; SOUND=1 SPEED=normal NOSWEEP=1 python3 play3.py wine_cellar 1440 900 mouse crack sound-cellar-1440 2>&1
echo "=== sound: sal grown"; SOUND=1 SPEED=normal NOSWEEP=1 python3 play3.py save:out/saves/big_sals_back_office.json 1440 900 mouse crack sound-sal-1440 2>&1
echo "=== motion"; python3 motion.py 2>&1
echo "=== full run mouse 1440"; python3 fullrun.py 1440 900 mouse run-mouse-1440 2>&1
echo "=== full run touch 1024"; python3 fullrun.py 1024 768 touch run-touch-1024 rest,study,fence,study 2>&1
echo BATCH3 DONE
