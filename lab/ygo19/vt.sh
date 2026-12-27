#!/bin/bash
# vt.sh <vitest files...>: page tests on machine ${M:-4}, only what matters of it
cd ~/wt/yugioh; $LEAD/bin/far -w ${M:-4} bash -c "cd frontend && npx vitest run $* 2>&1" 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -E "^ FAIL|^ +Tests|^ +Test Files|^AssertionError|^Error:|^TypeError|^- |^\+ " | grep -v "Not painted" | cut -c1-260 | sort -u | head -30
