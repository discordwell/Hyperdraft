#!/bin/bash
# The last run on machine 4: B and C are built, then A to B and B to C in the page, two groups of games at a time, each with a port of its own.
L=/tmp/survive; cd ~/lab/survive
nice bash build.sh $L/B > $L/last-build.log 2>&1; nice bash build.sh $L/C >> $L/last-build.log 2>&1; echo built >> $L/last-build.log
go() { timeout 900 node prove.mjs $L/$1 $L/$2 $3 $L/f$3 $4 > $L/last-$1$2-$3.log 2>&1; }
go A B 8411 cats,hearthstone,mtg & go A B 8412 yugioh,draft,depths & wait
go A B 8413 scp,clankers,pokemon & go A B 8414 finance,minecraft,kindling & wait
go B C 8421 cats,hearthstone,mtg & go B C 8422 yugioh,draft,depths & wait
go B C 8423 scp,clankers,pokemon & go B C 8424 finance,minecraft,kindling & wait
timeout 1500 node kills.mjs $L/B $L/C 8431 $L/f8431 > $L/last-kills.log 2>&1; echo done >> $L/last-kills.log
