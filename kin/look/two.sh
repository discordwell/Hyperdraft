#!/bin/bash
# two.sh deskseed deskdeck deskfoe phoneseed deck foe [moves]
cd ~/wt/kin
timeout 580 $LEAD/bin/far node /tmp/kin/look/hard.mjs kindling desk 8291 ${7:-70} $1 $2 $3 > /tmp/kin/look/play.log 2>&1 &
timeout 580 $LEAD/bin/far node /tmp/kin/look/hard.mjs kindling phone 8291 ${7:-70} $4 $5 $6 > /tmp/kin/look/playp.log 2>&1 &
wait; tail -n +4 /tmp/kin/look/play.log | head -30; tail -n +4 /tmp/kin/look/playp.log | head -30
