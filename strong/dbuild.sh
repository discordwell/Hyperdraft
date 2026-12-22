#!/bin/bash
# dbuild.sh   the worktree's draft with combat and value compiled, in /tmp/strong/dc
mkdir -p /tmp/strong/dc && cd /tmp/strong/dc && rsync -a --delete --exclude '*.so' --exclude /build ~/wt/strong/src ~/wt/strong/data ~/wt/strong/scripts . ; find . -name "*.so" -delete
nice /tmp/strong/cc.sh "$@" 2>&1 | grep "error:"; rm -rf build; find . -name "*.so" | wc -l
