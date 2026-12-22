#!/bin/bash
# type-check and build the client on the far machine
cd ~/wt/cats; $LEAD/bin/far bash -c 'cd frontend && npx tsc --noEmit -p . 2>&1 | head -20; npx vite build 2>&1 | grep -i "error\|built in"'
