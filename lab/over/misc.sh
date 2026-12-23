#!/bin/bash
# misc.sh <desk|phone> <game>...: misc.mjs for each of these games
. ./ids.sh
size=$1
shift
for g in "$@"
do
  echo "$g"
  node misc.mjs 8671 "${ID[$g]}" "$size" "x-$g"
done
