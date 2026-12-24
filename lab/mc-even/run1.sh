#!/bin/bash
# the first count: is any pairing outside 60 to 40 on Hard at the table's time?
cd ~/lab/mc-even; mkdir -p out; ./snap.sh base; export MCROOT=$PWD/cc/base
nice -n 5 python lab.py play smoke 20 4 5000 builder-raider - regular
nice -n 5 python lab.py play h0a 600 4 1200000 builder-raider - hard
nice -n 5 python lab.py play h0 4200 4 1200000 builder-miner,builder-compleated,builder-horrors,miner-raider,raider-compleated,raider-horrors - hard
