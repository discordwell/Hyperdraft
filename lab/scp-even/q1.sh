#!/bin/bash
cd ~/lab/scp-even; until grep -q "^done" out/f2.txt; do sleep 3; done
./screen.sh v7 40 1500 2006 v5.txt only:D9,D11,D12,T1,T2,T3,graves,S2,R1,W2
./screen.sh v8 50 1500 2006 v5.txt only:D8,secondchance,nightshift,C1,R8,R9,R10,R1
