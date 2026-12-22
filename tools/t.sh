#!/bin/bash
# t.sh <file of commands> [lines to show from the end]: replays the commands and shows the last screens
cd ~/wt/${WT:-told}/yard && node packages/protocol/bin/play.ts --game pelagic --seed ${SEED:-11} --hard < $1 2>&1 | tail -n ${2:-60}
