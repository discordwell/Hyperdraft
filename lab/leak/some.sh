#!/bin/bash
# some.sh <seconds> <game>...   two at a time, seeds of their own
s=$1; shift
printf '%s\n' "$@" | xargs -P 2 -I{} sh -c "python ~/lab/leak/leak.py {} $s 1000 2>&1 | grep -A12 '^==\|broke on'" | cut -c1-300
