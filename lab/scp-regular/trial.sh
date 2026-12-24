#!/bin/bash
# trial.sh NAME THIEVES-KNOBS : one trial, 208 matches of Regular guards against thieves "120,-1" with these knobs
cd ~/lab/scp-regular; ./L table ${N:-13} '120,0%n3.net!cover:.25!fix:1' "${T:-120,-1}%n3.net!fix:1$2" seed=${S:-6001} > out/$1.txt; python3 tally.py out/$1.txt
