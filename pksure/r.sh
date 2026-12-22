#!/bin/bash
# r.sh TAG command...: far on machine 2 with all of the scratch
cd ~/wt/pokemon; f=(); for x in /tmp/pksure/out/*.win.jsonl /tmp/pksure/out/*.death.jsonl /tmp/pksure/*.py /tmp/pksure/*.sh /tmp/pksure/out/a.jsonl; do f+=(-s $x); done
exec $LEAD/bin/far -w 2 "${f[@]}" -b /tmp/pksure/out /tmp/pksure/there.sh "$@"
