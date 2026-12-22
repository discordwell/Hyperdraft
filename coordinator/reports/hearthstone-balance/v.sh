#!/bin/bash
# v.sh NEW OLD   a copy of the compiled lab OLD with the cards, decks and judge as the worktree has them now
W=~/wt/hearthstone-balance; mkdir -p ~/lab/hs-$1; rsync -a --delete --exclude __pycache__ ~/lab/hs-$2/ ~/lab/hs-$1/
rsync -a --delete --exclude __pycache__ $W/src/cards/hearth/ ~/lab/hs-$1/src/cards/hearth/; cp $W/src/ai/hearthstone/{judge.json,port.py} ~/lab/hs-$1/src/ai/hearthstone/
