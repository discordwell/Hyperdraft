#!/bin/bash
cd ~/wt/finance; $LEAD/bin/far -b frontend/src/shelf/pictures bash -c "export SERVER=http://127.0.0.1:8301 NODE_PATH=~/tools/node_modules; node scripts/shelf/shoot.mjs $* 2>&1 | tail -12"
