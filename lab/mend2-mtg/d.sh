#!/bin/bash
cd ~/wt/mend2-mtg; z=$1; shift; timeout 118 $LEAD/bin/far -w 2 -s ~/lab/mend2-mtg node ~/lab/mend2-mtg/see_draft.mjs $z 8472 "$@" 2>&1 | grep -v "MEMORY\|If one" | cut -c1-500
