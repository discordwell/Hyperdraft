#!/bin/bash
# build the client on the far machine, then take pictures: go.sh [--] look args...
cd ~/wt/cats
$LEAD/bin/far bash -c 'cd frontend && npx vite build 2>&1 | grep -i "error\|built in"'
