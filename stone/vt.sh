#!/bin/bash
# page tests on the rented machine, only what counts of the output
cd ~/wt/clean-stone && $LEAD/bin/far bash -c "cd frontend && npx vitest run --maxWorkers=1 --minWorkers=1 $*" 2>&1 | grep -E "✓|×|→|❯ src|Tests |Duration|Error:|^\s+[-+] " | cut -c1-260 | head -${N:-70}
