#!/bin/bash
# Regular, every pairing
cd ~/lab/mc-even; export MCROOT=$PWD/cc/base MIN=1000 MAX=1500
nice -n 5 python lab.py play r0 600 4 2200000 all - regular
