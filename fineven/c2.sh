#!/bin/bash
cd /tmp/fineven
while pgrep -f "cloud.sh cm1 " > /dev/null; do sleep 3; done
P=Bull+Bear+Old+Vulture+Quick:3,End+Bull:1,End+Bear:1,End+Old:1,End+Vulture:1,End+Quick:1
L=hard:tries=16,nodes=160,worlds=1,ahead=3,lines=6,sure=1500
H="Golden Goose's cost,Hyena's Health,Black Swan's cost"
./cloud.sh rg1 --seed 5000000 --secs 220 --level regular
./cloud.sh cn1 --seed 2400000 --secs 1300 --level $L --pairs $P --hold "$H"
