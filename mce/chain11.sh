#!/bin/bash
P=builder-miner,builder-horrors,miner-compleated,miner-horrors,miner-raider,builder-compleated,builder-raider
/tmp/mce/F play x17 1380 4 160000 $P /tmp/mce/mods/x17.py > /tmp/mce/x17a.log 2>&1
/tmp/mce/F play x17 900 4 160000 $P /tmp/mce/mods/x17.py > /tmp/mce/x17b.log 2>&1
