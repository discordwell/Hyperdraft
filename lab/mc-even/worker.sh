#!/bin/bash
# worker.sh   does what lies in q/ on this machine, oldest name first, one after the other; ends when nothing new has come for a minute and a half
cd ~/lab/mc-even; mkdir -p q done; export MCROOT=$PWD/cc/base; idle=0
while [ $idle -lt 90 ]; do j=$(ls q | head -1); if [ -z "$j" ]; then sleep 1; idle=$((idle+1)); continue; fi; idle=0; mv "q/$j" "done/$j"; bash "done/$j" > "done/$j.log" 2>&1; done
