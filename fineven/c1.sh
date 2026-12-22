#!/bin/bash
cd /tmp/fineven
P=Bull+Bear+Old+Vulture+Quick:3,End+Bull:2,End+Bear:2,End+Old:2,End+Vulture:2,End+Quick:2
L=hard:tries=16,nodes=160,worlds=1,ahead=3,lines=6,sure=1500
./cloud.sh cm1 --seed 2200000 --secs 1300 --level $L --pairs $P
./cloud.sh cm2 --seed 2300000 --secs 1300 --level $L --pairs $P
