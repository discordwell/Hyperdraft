#!/bin/bash
cd /tmp/kineven
SNAP=k1 PICK="-s /tmp/kineven/picks/m1.json" SET=4 ./cloudf.sh m1b --plain --centre /tmp/kineven/picks/m1.json --pairs "thieves+fen:12,thieves+orchard:12,thieves+storm:12,fen+dawn:7,storm+orchard:7,tent+storm:7" --procs 4 --secs 1080 --n 580 --level hard --seed 9500000
SNAP=k1 SET=4 ./cloudf.sh p3 --plain --procs 4 --secs 720 --n 300 --level hard --seed 9900000
