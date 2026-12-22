#!/bin/bash
# go.sh [-n] <size> <scene>...  : build there (not with -n), take pictures
cd ~/wt/minecraft
if [ "$1" == "-n" ]; then shift; else $LEAD/bin/far bash -c 'cd frontend && npx vite build --minify false 2>&1 | grep -E "built in|rror"'; fi
size=$1; shift
$LEAD/bin/far node /tmp/mcm/see.mjs 8311 $size "$@"
