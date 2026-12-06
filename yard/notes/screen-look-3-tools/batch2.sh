#!/bin/sh
# Look 3's second batch: the elites and bosses with a grown deck (grown.ts), resumed by CONTINUE.
cd "$(dirname "$0")"
run() { echo "=== $*"; python3 play3.py "$@" 2>&1 | grep -v "^  sweep\|^      (" ; }
run save:out/saves/big_sals_back_office.json 1440 900 mouse crack sal-grown-1440
run save:out/saves/twelve_dollars_and_a_watch.json 1280 720 mouse crack twelve-grown-1280
run save:out/saves/the_ledger_cage.json 1440 900 mouse crack cage-grown-1440
run save:out/saves/sorkins_vault.json 1280 720 mouse crack vault-grown-1280
run save:out/saves/the_roofs.json 1024 768 touch crack roofs-grown-1024t
echo BATCH2 DONE
