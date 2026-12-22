#!/bin/bash
cd ~/tools
for s in ${SEEDS:-7}; do SEED=$s SERVER=http://127.0.0.1:8131 node ~/wt/shelf/scripts/shelf/shoot.mjs --look /tmp/shelf-looks/$s "$@"; done
