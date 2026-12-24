#!/bin/bash
# waits for this worktree's build, then takes the pictures of the held Ranger on both sizes, in one place
d=~/wt/evening-frame/frontend/dist/index.html; until [ -n "$(find $d -newer ~/lab/unsure/look.mjs 2>/dev/null)" ] && ! pgrep -f "vite build" -u $USER -a | grep -q evening-frame; do pgrep -f "heavy npx vite build" > /dev/null || [ -n "$(find $d -newer ~/lab/unsure/look.mjs)" ] || { echo "no build"; tail -5 /tmp/ef-build.txt; exit 1; }; sleep 2; done
cd ~/lab/unsure; HEAVY_FIRST=1 ~/bin/heavy bash -c 'timeout 80 node look.mjs 8461 look-draft "Jadelight Ranger" desk ~/lab/unsure/desk; timeout 80 node look.mjs 8461 look-draft "Jadelight Ranger" phone ~/lab/unsure/phone'
