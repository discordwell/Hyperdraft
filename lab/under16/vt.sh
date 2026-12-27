#!/bin/bash
# vt.sh <test files>: vitest of them on the machine with a place
cd ~/wt/wiki-frame/frontend; $LEAD/bin/far -w ${W:-1} npx vitest run "$@" 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -v "^$"
