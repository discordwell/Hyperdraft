#!/bin/bash
# TREE=play build-only.sh NAME: builds a checkout into ~/dist-NAME and serves nothing.
cd ~/w/${TREE:-foes}/yard && npx tsc --noEmit -p games/mothlight/client | head; pnpm client:build --game mothlight > /tmp/b-$1.txt 2>&1 || tail -20 /tmp/b-$1.txt
[ -d ~/dist-$1 ] && mv ~/dist-$1 /tmp/dist-$1.$(date +%s); cp -r packages/shell/dist/mothlight ~/dist-$1; echo built $1
