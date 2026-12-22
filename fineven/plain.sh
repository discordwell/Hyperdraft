#!/bin/bash
cd /tmp/fineven
./cloud.sh plainfast --plain --n 1050 --seed 1000000 --level hard:tries=16,nodes=160,worlds=1,ahead=3,lines=6,sure=1500
./cloud.sh plainmid --plain --n 600 --seed 1010000 --level hard:tries=24,nodes=250,worlds=2,lines=6,sure=2000
