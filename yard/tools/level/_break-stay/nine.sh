#!/bin/bash
# nine.sh: Down Number Nine on the boards that came to it, what a turn more brings, on Regular.
cd "$(dirname "$0")/../../.." || exit 1
mkdir -p /tmp/break-stayers-nine-r
for d in a23:2 a23:16 a23:34 a23:41 a23:123 a23:165; do echo "$d"; done | xargs -P 4 -I{} bash -c 'timeout 230 node tools/level/_break-stay/stay.ts {} down_number_nine regular nodes=120 beam=8 more=3 day=5 2>/dev/null > /tmp/break-stayers-nine-r/$(echo {} | tr : -).txt'
cat /tmp/break-stayers-nine-r/*.txt | cut -c1-110
