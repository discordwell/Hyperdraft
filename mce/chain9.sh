#!/bin/bash
while [ -z "$(cat /tmp/mce/x8b.log)" ]; do sleep 5; done
/tmp/mce/F play x8 1380 4 130000 builder-miner,miner-raider,miner-compleated,miner-horrors,builder-compleated,raider-compleated,compleated-horrors /tmp/mce/mods/x8.py > /tmp/mce/x8c.log 2>&1
