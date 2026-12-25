#!/bin/bash
# vt.sh files...: run, print only failures and sums
cd ~/wt/clean-frame/frontend
timeout ${T:-100} npx vitest run "$@" --reporter=verbose > /tmp/cf/vt.out 2>&1
grep -E "^ × |^(AssertionError|TypeError|TestingLibraryElementError|Error|ReferenceError)|^- |^\+ |^      Tests|^   Duration|❯ src/.*test.tsx?:[0-9]" /tmp/cf/vt.out | cut -c1-190 | head -${N:-60}
