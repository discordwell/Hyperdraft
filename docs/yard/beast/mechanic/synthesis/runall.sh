#!/bin/sh
# Every reading the document reports, for one seed pool. Usage: sh runall.sh dev 20 [jobs at once, default 3]
# Each job is one process. Set LEASE to the command that runs one job under one slot of the yard's worker lock
# (packages/lock, withSlots); with LEASE unset the jobs run bare. Results land in out-<pool>/.
P=$1; N=$2; J=${3:-3}; D=out-$P; mkdir -p $D; LEASE=${LEASE:-}
S="python3 -B sim.py"
{
echo "$S players --pool $P --seeds $N --out $D/players.json > $D/players.txt"
echo "$S decks --pool $P --seeds $N --act 2 --size 17 --players search,everything --random-decks 30 --out $D/decks-a2-17.json > $D/decks-a2-17.txt"
echo "$S decks --pool $P --seeds $N --act 3 --size 24 --players search,everything --random-decks 30 --out $D/decks-a3-24.json > $D/decks-a3-24.txt"
echo "$S acts --pool $P --seeds 40 --act 2 --size 17 --out $D/acts-a2-17.json > $D/acts-a2-17.txt"
echo "$S acts --pool $P --seeds 40 --act 3 --size 24 --out $D/acts-a3-24.json > $D/acts-a3-24.txt"
echo "$S slow --pool $P --seeds $N --out $D/slow.json > $D/slow.txt"
echo "$S finds --pool $P --seeds $N --out $D/finds.json > $D/finds.txt"
echo "$S draws --pool $P --seeds $N --out $D/draws.json > $D/draws.txt"
echo "LONG_ACT=3 REFILL=each $S routes --pool $P --seeds $N --player search --out $D/routes-each.json > $D/routes-each.txt"
echo "LONG_ACT=3 REFILL=clear $S routes --pool $P --seeds $N --player search --out $D/routes-clear.json > $D/routes-clear.txt"
# the long room at round 4's Act 3 size, so it stands beside round 4's reading (the document's 16.7)
echo "G3=2.6 LONG_ACT=3 REFILL=each $S routes --pool $P --seeds $N --player search --out $D/routes-each-big.json > $D/routes-each-big.txt"
echo "G3=2.6 LONG_ACT=3 REFILL=clear $S routes --pool $P --seeds $N --player search --out $D/routes-clear-big.json > $D/routes-clear-big.txt"
# the findings of round 4's referee, each beside round 4's rule
echo "$S read --pool $P --seeds $N --act 2 --size 17 --decks 'plain mix|prize 1|prize 2|prize 4, cover 3' --players search,stall --out $D/t2-prize-a2.json > $D/t2-prize-a2.txt"
echo "PRIZE=kept COUNTS=0 $S read --pool $P --seeds $N --act 2 --size 17 --decks 'prize 2|prize 4, cover 3' --players search,stall --out $D/t2-prize-a2-kept.json > $D/t2-prize-a2-kept.txt"
echo "$S read --pool $P --seeds $N --act 3 --size 24 --decks 'plain mix|prize 2|prize 4, cover 3' --players search,stall --out $D/t2-prize-a3.json > $D/t2-prize-a3.txt"
echo "PRIZE=kept COUNTS=0 $S read --pool $P --seeds $N --act 3 --size 24 --decks 'prize 2|prize 4, cover 3' --players search,stall --out $D/t2-prize-a3-kept.json > $D/t2-prize-a3-kept.txt"
echo "$S named --pool $P --seeds $N --act 2 --size 17 --decks 'prize 2|prize 4, cover 3' --players search,stall --out $D/t2-prize-acts.json > $D/t2-prize-acts.txt"
echo "PRIZE=kept COUNTS=0 $S named --pool $P --seeds $N --act 2 --size 17 --decks 'prize 2|prize 4, cover 3' --players search,stall --out $D/t2-prize-acts-kept.json > $D/t2-prize-acts-kept.txt"
for h in cage half three; do
echo "HUNDRED=$h $S read --pool $P --seeds $N --act 2 --size 17 --decks 'mix, 1 Hundred Days|mix, 2 Hundred Days' --players search --out $D/t3-hundred-a2-$h.json > $D/t3-hundred-a2-$h.txt"
echo "HUNDRED=$h $S read --pool $P --seeds $N --act 3 --size 24 --decks 'mix, 1 Hundred Days|mix, 2 Hundred Days' --players search --out $D/t3-hundred-a3-$h.json > $D/t3-hundred-a3-$h.txt"
done
echo "BIGLOUD=0 HORN_BASE=0 HORNX=3 $S acts --pool $P --seeds 40 --act 2 --size 17 --only volume --out $D/t4-volume-allnoise-a2.json > $D/t4-volume-allnoise-a2.txt"
echo "BIGLOUD=0 HORN_BASE=0 HORNX=3 $S decks --pool $P --seeds $N --act 3 --size 24 --players search --only volume --out $D/t4-volume-allnoise-a3.json > $D/t4-volume-allnoise-a3.txt"
echo "$S read --pool $P --seeds $N --act 1 --size 5 --decks 'kept only|kept only, round 4' --players everything,search,slow --out $D/t8-kept-a1.json > $D/t8-kept-a1.txt"
echo "$S read --pool $P --seeds $N --act 2 --size 5 --decks 'kept only' --players everything,search --out $D/t8-kept-a2.json > $D/t8-kept-a2.txt"
echo "HYPE0=3 $S named --pool $P --seeds $N --act 1 --decks 'starter, Megaphone|starter, blank' --players search --out $D/t9-megaphone-turn.json > $D/t9-megaphone-turn.txt"
echo "HYPE0=3 MEGA=power $S named --pool $P --seeds $N --act 1 --decks 'starter, Megaphone|starter, blank' --players search --out $D/t9-megaphone-power.json > $D/t9-megaphone-power.txt"
echo "$S named --pool $P --seeds $N --act 2 --decks 'no finds but two|five blanks|three draws|five draws' --players search --out $D/t1-places.json > $D/t1-places.txt"
echo "LOOT=none $S named --pool $P --seeds $N --act 2 --decks 'three draws|five draws' --players search --out $D/t1-places-freedraw.json > $D/t1-places-freedraw.txt"
echo "R5=0 G2=1.7 DRAWFIRST=1 $S acts --pool $P --seeds 40 --act 2 --size 17 --only 'plain mix,plain draw,hype 17,volume 17' --out $D/t1-round4-at-1.7.json > $D/t1-round4-at-1.7.txt"
# each rule tried the other way
for arm in "BASE=1" "HOLD=0" "HOLDX=1" "PANIC=0" "LEFTOVER=need" "LEFTOVER=1" "CORNER=riled" "CORNER=both" "LEFT=1" "HYPE_RULE=aimed" "WMUL=1" "HAND=half" "LOOT=none" "C2=1" "B2=1.5"; do
echo "$arm $S variants --pool $P --seeds $N --acts 1 --out '$D/arm-$arm.json' > '$D/arm-$arm.txt'"
done
} > $D/jobs.txt
tr '\n' '\0' < $D/jobs.txt | xargs -0 -P $J -I{} $LEASE sh -c "{} 2>&1"
echo done > $D/DONE
