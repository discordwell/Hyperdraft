#!/bin/sh
# Look 3's fifth batch: the two whole runs, after the aim checks.
cd "$(dirname "$0")"
until grep -q "BATCH4 DONE" out/batch4.log; do sleep 15; done
echo "=== full run mouse 1440"; python3 fullrun.py 1440 900 mouse run-mouse-1440 2>&1
echo "=== full run touch 1024"; python3 fullrun.py 1024 768 touch run-touch-1024 rest,study,fence,study 2>&1
echo BATCH5 DONE
