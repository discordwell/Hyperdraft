#!/bin/bash
# dl.sh CMD...   in the compiled draft tree on worker 2; compiled files of an earlier build there are deleted first
cd /tmp/strong/dc || exit 1
(find . -name "*.so" | sort) > .sos
send=(); for f in /tmp/strong/*.py $LEAD/reports/strong/dlab.py $LEAD/reports/strong/klab.py; do send+=(-s "$f"); done
exec $LEAD/bin/far -w 2 "${send[@]}" bash -c 'cd /tmp/strong/dc; find . -name "*.so" | sort | comm -23 - .sos | xargs -r rm -v; exec "$@"' _ "$@"
