#!/bin/bash
cd ~/lab/scp-even
./study.sh n1 100 4000 3020 v12.txt only:X1,graves,R14,W2,S3
./study.sh n2 100 4000 3020 v12.txt only:C1,T3,nightshift,R14
./L table 200 "120,0%n3.net!cover:.25!fix:1" "120,-1%n3.net!fix:1" seed=3007 decks:v12.txt only:C1,X1,T3,nightshift,graves,R14,W2,S3 > out/reg.txt 2>&1
for t in 8 30; do ./L table 400 "120,0%n3.net!cover:.25!fix:1" "$t,-1%n3.net!fix:1" seed=3008 decks:v12.txt only:C1,X1,T3,nightshift,graves > out/new$t.txt 2>&1; done
echo done > out/q6.txt
