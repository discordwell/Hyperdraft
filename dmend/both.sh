#!/bin/bash
cd ~/wt/depths
(node /tmp/dmend/see.mjs phone $1 > /tmp/dmend/phone-$1.txt 2>&1) & (node /tmp/dmend/see.mjs desk $1 > /tmp/dmend/desk-$1.txt 2>&1) & wait
tail -n 22 /tmp/dmend/phone-$1.txt /tmp/dmend/desk-$1.txt | cut -c1-230
