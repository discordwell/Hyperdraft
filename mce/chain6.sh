#!/bin/bash
P=builder-horrors,miner-horrors,raider-horrors,compleated-horrors,builder-compleated,miner-compleated,raider-compleated,builder-miner,miner-raider
/tmp/mce/F play r5 1380 4 70000 $P /tmp/mce/mods/r5.py > /tmp/mce/r5a.log 2>&1
/tmp/mce/F play r5 1380 4 70000 $P /tmp/mce/mods/r5.py > /tmp/mce/r5b.log 2>&1
