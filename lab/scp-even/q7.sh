#!/bin/bash
cd ~/lab/scp-even; until grep -q done out/q6.txt; do sleep 2; done
./screen.sh n3 100 4000 3030 v12.txt only:C1,T3,X1,R14,S3
