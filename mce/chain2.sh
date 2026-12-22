#!/bin/bash
while [ -z "$(cat /tmp/mce/base3.log)" ]; do sleep 5; done
/tmp/mce/F play base 330 4 50000 all > /tmp/mce/base4.log 2>&1
/tmp/mce/F play base 1400 4 50000 builder-compleated,builder-horrors,miner-raider > /tmp/mce/base5.log 2>&1
