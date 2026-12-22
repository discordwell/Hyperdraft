#!/bin/bash
# screen.sh OUT N TRIES SEED DECKFILE only:...   one table of variants, in the background
cd ~/lab/scp-even; ./L table $2 "$3,4%n3.net!fix:1" "$3,4%n3.net!fix:1" seed=$4 cards decks:$5 $6 > out/$1.txt 2>&1
