#!/bin/bash
# The whole series, one game after the other, two matches at a time, from the frozen code in /tmp/b3/old.
cd /tmp/b3/old; M=$LEAD/reports/bounds/3/measure.py; O=/tmp/b3/out; mkdir -p $O
python $M run draft hard 0 110 $O/draft.jsonl 2
python $M run draft mixed 100 110 $O/draft.jsonl 2
python $M run mtg hard 0 108 $O/mtg.jsonl 2
python $M run mtg mixed 108 108 $O/mtg.jsonl 2
python $M run pokemon hard 0 110 $O/pokemon.jsonl 2
python $M run pokemon mixed 110 110 $O/pokemon.jsonl 2
echo done
