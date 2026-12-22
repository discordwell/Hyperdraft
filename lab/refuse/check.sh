#!/bin/bash
# check.sh <log name> "<test paths>" "<far-play words>" ...   Everything for one landing, on the commit the check worktree stands at.
cd ~/wt/refuse-check; git merge -q --no-edit cards/refuse; export PATH=$LEAD/bin:$PATH; n=$1; tests=$2; shift 2; O=~/lab/refuse/log-$n; mkdir -p "$O"
far-tests $tests tests/table tests/server > "$O/tests" 2>&1 &
client-tests ~/wt/refuse-check > "$O/client" 2>&1 &
hosted-tests ~/wt/refuse-check > "$O/hosted" 2>&1 &
wait
far-play "$@" > "$O/play" 2>&1
grep -h "^FAILED\|^ERROR\|passed\|failed\|dealt" "$O/tests"; grep -h "FAIL\|error TS\|Assertion\|Tests \|type check" "$O/client"; grep -h "^FAILED\|^ERROR\|^E  \|passed\|failed" "$O/hosted"; cut -c1-900 "$O/play"
