#!/bin/bash
# seeds with their decks, one after another
cd ~/tools
for s in 3 4 8 11 15; do
  mkdir -p ~/wt/kin/shots/shelf/$s
  SEED=$s SERVER=http://127.0.0.1:8291 timeout 110 node ~/wt/kin/scripts/shelf/shoot.mjs --look ~/wt/kin/shots/shelf/$s kindling 2>&1 | tail -1
done
