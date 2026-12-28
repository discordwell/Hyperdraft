#!/bin/bash
# walkall.sh   the other three sizes, one after the other
cd ~/lab/h-scp/walk
for s in desk side up; do echo "== $s"; node walk.mjs 8414 scp $s wwlwwww 2>&1 | tail -14; done
