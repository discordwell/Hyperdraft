#!/bin/bash
# then.sh NAME ARGS..: waits until no more than one of my counts runs, then until.sh
cd "$(dirname "$0")"
while [ "$(pgrep -cf 'bash scripts/own/until.sh')" -gt 1 ]; do sleep 5; done
cd ../..; exec scripts/own/until.sh "$@"
