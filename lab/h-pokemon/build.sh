#!/bin/bash
# the client built on a worker and brought back; with an argument the tests of Cats as well
cd ~/wt/h-pokemon
t='true'; [ -n "$1" ] && t='python -m pytest -q -n 6 tests/table -k "pokemon or wiki or lesson" tests/wiki 2>&1 | tail -15'
$LEAD/bin/far -b ~/wt/h-pokemon/frontend/dist bash -c "cd frontend && npx tsc --noEmit -p . && npx vite build 2>&1 | tail -3 && cd .. && $t"
echo "done $?"
