#!/bin/bash
# hand-go.sh PREFIX desk|phone STATES...: builds ~/w/light-opus, sends it as dist-hand-opus, takes the stills.
cd ~/w/light-opus/yard; pnpm client:build --game mothlight > /tmp/hand-build.log 2>&1 || { tail -20 /tmp/hand-build.log; exit 1; }
rsync -a --delete packages/shell/dist/mothlight/ ~/dist-hand-opus/; ~/moth-tools/hand.sh hand-opus "$@"
