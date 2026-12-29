#!/bin/bash
# reaches.sh N SEED NAME..   reach.py for the lists of cand/NAME.json, Quick Money, the same seeds
set -eu
cd "$(dirname "$0")/../../.."; D=scripts/table/even; n=$1 seed=$2; shift 2
export CORE=$(mktemp -d /tmp/even-core-XXXXXX); cp -r src "$CORE/src"; tar xzf $D/core.tgz -C "$CORE"
for c in "$@"; do echo "$c $(nice -n 10 python3 $D/reach.py $D/reach-$c.jsonl --centre $D/cand/$c.json --deck "Quick Money" --n $n --procs ${PROCS:-6} --seed $seed | grep '^Quick')"; done
