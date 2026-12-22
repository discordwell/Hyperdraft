#!/bin/bash
cd ~/tools; rm -rf /tmp/shelf-looks
for s in 11 23 42; do SEED=$s SERVER=http://127.0.0.1:8131 node ~/wt/shelf/scripts/shelf/shoot.mjs --look /tmp/shelf-looks/$s hearthstone; done
SERVER=http://127.0.0.1:8131 node ~/wt/shelf/scripts/shelf/shoot.mjs --look /tmp/shelf-looks/7 draft
