#!/bin/bash
# four.sh: each of the four cases on real decks, closed as soon as it can be and held open for up to six turns more.
T=tools/level/_try; O=/tmp/try-stay-harrow; mkdir -p $O; H="nice -n 5 timeout 270 node $T/hold.ts"
LL="e=>e.enemy==='lamplighter'"
( env JOB=lesson PAY=1 W="0" $H nobody_touches_him $T/a1.boards 3 6 > $O/les-a.log 2>&1; env JOB=lesson OF=5 W="0" $H knock_three_times $T/strong.boards 3 6 > $O/les-s.log 2>&1 ) &
( env OF=5 W="-6*st(run)+8*(cnt(run)-st(run))+(enc.enemies.some($LL)?14:0)" WHEN="enc.turn>=1" $H the_reading_room $T/strong.boards 3 6 > $O/rr-s.log 2>&1; env $H the_reading_room $T/a23.boards 2 5 > $O/rr-a.log 2>&1 ) &
( env OF=5 W="4*((enc.player.statuses||{}).grit||0)" $H ring_the_bell $T/strong.boards 3 6 > $O/bell-s.log 2>&1; env W="4*((enc.player.statuses||{}).grit||0)" $H ring_the_bell $T/a1.boards 3 6 > $O/bell-a.log 2>&1 ) &
( env W="1.2*enc.piles.exhausted.length" $H too_heavy $T/a23.boards 3 6 > $O/hv-a.log 2>&1; env OF=6 W="1.2*enc.piles.exhausted.length" $H too_heavy $T/strong.boards 3 6 > $O/hv-s.log 2>&1 ) &
wait; echo done > $O/done; wc -c $O/*
