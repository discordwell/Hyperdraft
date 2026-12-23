#!/bin/bash
# After the mend: the same matches again from /tmp/b3/new, the worst decisions by the table's clock before and after, full boards before and after.
M=$LEAD/reports/bounds/3/measure.py; F=$LEAD/reports/bounds/3/full_boards.py; O=/tmp/b3/out; N=/tmp/b3/out2; mkdir -p $N
while pgrep -f "bounds/3/series.sh" > /dev/null; do sleep 5; done
cd /tmp/b3/old
python $M again mtg $O/mtg.jsonl 10 $N/again-old-mtg.jsonl 2
python $M again draft $O/draft.jsonl 10 $N/again-old-draft.jsonl 2
python $M again pokemon $O/pokemon.jsonl 10 $N/again-old-pokemon.jsonl 2
(cd /tmp/b3/new; python $F mtg 0 150 $N/full-new-mtg.jsonl; python $F draft 0 200 $N/full-new-draft.jsonl; python $M again mtg $O/mtg.jsonl 10 $N/again-new-mtg.jsonl 1) &
(cd /tmp/b3/old; python $F mtg 0 150 $N/full-old-mtg.jsonl; python $F draft 0 200 $N/full-old-draft.jsonl; python $F pokemon 0 300 $N/full-old-pokemon.jsonl) &
wait
cd /tmp/b3/new
python $M run draft hard 0 110 $N/draft.jsonl 2
python $M run draft mixed 100 110 $N/draft.jsonl 2
python $M run mtg hard 0 108 $N/mtg.jsonl 2
python $M run mtg mixed 108 108 $N/mtg.jsonl 2
echo done
