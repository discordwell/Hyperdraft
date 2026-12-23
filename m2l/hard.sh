#!/bin/bash
# hard.sh OUT SECS SEED MOD [PAIRS]   Hard as the table has it, with the soul's snapshot
export PATH=$HOME/venv/bin:$PATH MCROOT=/tmp/m2l/cc/soul
nice -n 10 python /tmp/m2l/lab.py play $1 $2 4 $3 ${5:-builder-horrors,miner-horrors,raider-horrors,compleated-horrors} /tmp/m2l/mods/$4.py hard; nice -n 10 python /tmp/m2l/stuck.py horrors $1=$4
