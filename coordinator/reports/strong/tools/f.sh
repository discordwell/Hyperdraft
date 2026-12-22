#!/bin/bash
# f.sh args...  run python in the compiled tree on worker 2
cd /tmp/strong/cy && exec $LEAD/bin/far -w 2 -s /tmp/strong/gen.sh -s /tmp/strong/ridge.sh "$@"
