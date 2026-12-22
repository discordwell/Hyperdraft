#!/bin/bash
# q.sh COPY LOG SCRIPT ARGS...   as r1.sh, but one after the other: waits for whatever this queue still runs
exec 9> /tmp/strong-clankers.queue; flock 9; exec ~/lab/strong-clankers/r1.sh "$@"
