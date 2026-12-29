#!/bin/bash
# cand.sh PREFIX LEVEL N SEED NAME..   the lists of cand/NAME.json, Quick Money against the five others, the same seeds for each
set -eu
cd "$(dirname "$0")/../../.."; D=scripts/table/even; pre=$1 level=$2 n=$3 seed=$4; shift 4
export CORE=$(mktemp -d /tmp/even-core-XXXXXX); cp -r src "$CORE/src"; tar xzf $D/core.tgz -C "$CORE"
for c in "$@"; do
  nice -n 10 python3 $D/cloud.py $D/finance.py $D/$pre-$c.jsonl --plain --centre $D/cand/$c.json --n $n --secs ${SECS:-500} --procs ${PROCS:-6} --level $level --seed $seed --pairs "${PAIRS:-Quick+Bull,Quick+Bear,Quick+Old,Quick+Vulture,Quick+Deep}" | tail -1 | sed "s/^/$c: /"
done
