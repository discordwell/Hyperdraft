cd ~/wt/bounds-2
for g in hearthstone kindling minecraft cats; do
  $LEAD/bin/far -w 2 -b $LEAD/reports/bounds/2/out python $LEAD/reports/bounds/2/run.py $g 240 $LEAD/reports/bounds/2/out/$g.jsonl 100
done
