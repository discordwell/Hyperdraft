#!/bin/bash
cd ~/lab/scp-even
./study.sh h1 80 4000 3006 v8.txt only:D12,graves,R1,W2,S3
./screen.sh h2 80 4000 3006 v8.txt only:C1,T3,R1,S3
./L table 200 "120,0%n3.net!cover:.25!fix:1" "120,-1%n3.net!fix:1" seed=3007 decks:v8.txt only:C1,D12,T3,nightshift,graves,R1,W2,S3 > out/reg.txt 2>&1
for t in 8 30; do ./L table 400 "120,0%n3.net!cover:.25!fix:1" "$t,-1%n3.net!fix:1" seed=3008 decks:v8.txt only:C1,D12,T3,nightshift,graves > out/new$t.txt 2>&1; done
echo done > out/q4.txt
