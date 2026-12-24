#!/bin/bash
# the Builder with a third Scout for one Iron Door: Regular again on fresh deals, then Hard at the table's time
cd ~/lab/mc-even; export MCROOT=$PWD/cc/base; P=builder-raider,builder-compleated,builder-horrors,builder-miner
MIN=2000 MAX=2000 nice -n 5 python lab.py play b_ds 900 4 2400000 $P ds regular
MIN=100 MAX=240 nice -n 5 python lab.py play h_ds 3600 4 1300000 $P ds hard
