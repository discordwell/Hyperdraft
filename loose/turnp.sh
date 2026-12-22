#!/bin/bash
cd ~/wt/cats; $LEAD/bin/far node ~/lab/cats-board/turn.mjs phone 8201 "$1" "$2" "$3" "$4"
bash ~/lab/cats-board/film.sh sheet-$4 5 380 $4-held.png $4-f0.png $4-f1.png $4-f2.png $4-now.png
