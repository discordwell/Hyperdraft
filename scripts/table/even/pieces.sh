#!/bin/bash
# pieces.sh LOG TIMES COMMAND   the same command so many times, one after another: a count goes on from its own rows. AWAY: what runs it elsewhere
cd "$(dirname "$0")/../../.."; log=$1 n=$2; shift 2
for k in $(seq "$n"); do HEAVY_LONG=1 ${AWAY:-bash -c} "$*" >> "$log" 2>&1; done
