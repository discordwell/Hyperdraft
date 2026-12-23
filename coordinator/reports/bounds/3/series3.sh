#!/bin/bash
# The draft again after its second mend, one process: full boards, then the same 220 matches, then the first 30 of Magic.
M=$LEAD/reports/bounds/3/measure.py; F=$LEAD/reports/bounds/3/full_boards.py; N=/tmp/b3/out3; mkdir -p $N
cd /tmp/b3/new
python $F draft 0 200 $N/full-new-draft.jsonl
python $M run draft hard 0 110 $N/draft.jsonl 1
python $M run draft mixed 100 110 $N/draft.jsonl 1
python $M run mtg hard 0 30 $N/mtg.jsonl 1
echo done
