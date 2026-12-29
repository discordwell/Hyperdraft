#!/bin/bash
# last.sh   the new Quick Money against Old Money as it is served, Regular and Hard with 60 tries
set -eu
cd "$(dirname "$0")/../../.."
PROCS=4 SECS=200 PAIRS='Quick+Old' scripts/table/even/cand.sh p5r regular 3000 2400000 new
PROCS=4 SECS=480 PAIRS='Quick+Old' scripts/table/even/cand.sh p5h hard:tries=60 300 2500000 new
