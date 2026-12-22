#!/bin/bash
while [ -z "$(cat /tmp/mce/base5.log)" ]; do sleep 5; done
/tmp/mce/F play m1 1400 4 60000 builder-miner,builder-raider,builder-compleated,builder-horrors,miner-raider,raider-compleated,raider-horrors /tmp/mce/mods/m1.py > /tmp/mce/m1.log 2>&1
