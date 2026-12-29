#!/bin/bash
# each.sh   reach.py for the lists as they are and for every single number of moves.py, on the same deals
set -eu
cd "$(dirname "$0")/../../.."; D=scripts/table/even; mkdir -p $D/picks $D/out
export CORE=$(mktemp -d /tmp/even-core-XXXXXX); cp -r src "$CORE/src"; tar xzf $D/core.tgz -C "$CORE"
python3 - <<Q
import json, sys, os
sys.path[:0] = [os.environ['CORE'], '$D']
from moves import NUMBERS
json.dump(dict(decks={}, numbers={}), open('$D/picks/0.json', 'w'))
for k, (card, served, *more) in NUMBERS.items():
    for v in more: json.dump(dict(decks={}, numbers={k: v}), open(f"$D/picks/{k.replace(' ', '_')}={v}.json", 'w'))
Q
for p in $D/picks/*.json; do n=$(basename "$p" .json); case " ${ONLY:-$n} " in *" $n "*) ;; *) continue;; esac
  echo "== $n"; nice -n 10 python3 $D/reach.py "$D/out/reach-$n.jsonl" --centre "$p" --deck "Quick Money" --n ${N:-600} --procs ${PROCS:-6} --seed ${SEED:-5000} --level ${LEVEL:-regular} | grep -E "^Quick"
done
