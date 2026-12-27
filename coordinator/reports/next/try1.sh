#!/bin/bash
# the light tools once
. ~/venv/bin/activate; export HANDS=/tmp/next-hands; mkdir -p $HANDS; L=~/wt/next/scripts/table/lead
cd ~/wt/next
echo "== names_gone"; time python $L/names_gone.py; echo "exit $?"
echo "== reads_client"; python $L/reads_client.py scp depths | head -5; echo "== reads_client without a game"; python $L/reads_client.py | head -3
echo "== types"; time $L/types.sh; echo "exit $?"
echo "== kinds"; time python $L/kinds.py; echo "exit $?"
echo "== heavy: three at a time, a fourth waits"; for i in 1 2 3 4; do ( s=$(date +%s); $L/heavy.sh bash -c "sleep 3; exit $i"; echo "$i ended with $? after $(( $(date +%s) - s )) s" ) & done; wait
echo "== heavy: in itself"; time $L/heavy.sh $L/heavy.sh $L/heavy.sh echo inside
