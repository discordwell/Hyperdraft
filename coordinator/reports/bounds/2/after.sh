#!/bin/bash
# after.sh: what is left to measure once the matches are played, two processes at a time, on the rented machine. ``base`` is the tree as it was,
# ``new`` the mended one, both on the same decks.
cd $LEAD/reports/bounds/2; N=$PWD/new; mkdir -p $N
(
  BOUNDS_TREE=/tmp/bounds-2/base python lucky.py 2000 3000 60 > $N/lucky-base1.txt 2>&1
  BOUNDS_TREE=/tmp/bounds-2/new python pair.py 1000 250 $N/lines-mended.jsonl
  python full.py cats 200 1 hard,regular,clock,guest $N/full-cats.jsonl
) &
(
  BOUNDS_TREE=/tmp/bounds-2/base python lucky.py 6000 3000 60 > $N/lucky-base2.txt 2>&1
  BOUNDS_TREE=/tmp/bounds-2/base python pair.py 1000 250 $N/lines-base.jsonl
  python again.py cats out/cats.jsonl $N/clock-cats.jsonl 10 > $N/clock-cats.txt 2>&1
  python again.py minecraft out/minecraft.jsonl $N/clock-minecraft.jsonl 10 > $N/clock-minecraft.txt 2>&1
) &
wait
echo all measured
