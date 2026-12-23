#!/bin/bash
while ! grep -q "decks" /tmp/mce/x7a.log; do sleep 5; done
/tmp/mce/F play x7 720 4 170000 builder-miner,miner-raider,builder-horrors /tmp/mce/mods/x7.py > /tmp/mce/x7b.log 2>&1
