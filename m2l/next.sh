#!/bin/bash
while ! grep -q "Lost Soul played" <(sed -n '/^== - hard/,$p' /tmp/m2l/h1.log); do sleep 3; done
cd ~/wt/mend2-minecraft; $LEAD/bin/far -w 3 -s /tmp/m2l -b /tmp/m2l-out /tmp/m2l/screen.sh regular 45 builder-horrors,miner-horrors,raider-horrors,compleated-horrors 500000 n2 w1h2 h2m2 w1h2s > /tmp/m2l/r2.log 2>&1
