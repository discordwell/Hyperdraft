#!/bin/bash
while [ -z "$(cat /tmp/mce/x8c.log)" ]; do sleep 5; done
/tmp/mce/F play x8 1380 4 130000 compleated-horrors,miner-compleated,builder-miner /tmp/mce/mods/x8.py > /tmp/mce/x8d.log 2>&1
