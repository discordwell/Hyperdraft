#!/bin/bash
# The last run on machine 4: builds B and C one after the other, then A to B and B to C in the page, two games' pages at a time.
nice bash ~/lab/survive/build.sh /tmp/survive/B > /tmp/survive/last-build.log 2>&1; nice bash ~/lab/survive/build.sh /tmp/survive/C >> /tmp/survive/last-build.log 2>&1
cd ~/lab/survive; rm -rf /tmp/survive/f[0-9]* /tmp/survive/last-*.log
for w in "A B 1" "B C 2"; do set -- $w; n=0
  for g in cats,hearthstone,mtg yugioh,draft,depths scp,clankers,pokemon finance,minecraft,kindling; do n=$((n+1)); timeout 900 node prove.mjs /tmp/survive/$1 /tmp/survive/$2 837$3 /tmp/survive/f$3$n $g >> /tmp/survive/last-$1$2.log 2>&1; done & done; wait
timeout 1500 node kills.mjs /tmp/survive/B /tmp/survive/C 8375 /tmp/survive/f9 > /tmp/survive/last-kills.log 2>&1; echo done >> /tmp/survive/last-kills.log
