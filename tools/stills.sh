#!/bin/bash
# stills.sh NAME=FILE...: adds pictures to the branch moth/stills (nothing but pictures of the game), and says where each can be opened.
set -e
export GIT_CONFIG_COUNT=2 GIT_CONFIG_KEY_0=gc.auto GIT_CONFIG_VALUE_0=0 GIT_CONFIG_KEY_1=maintenance.auto GIT_CONFIG_VALUE_1=false
cd ~/w/foes
export GIT_INDEX_FILE=$(mktemp -u)
if git fetch -q origin moth/stills 2>/dev/null; then old=$(git rev-parse FETCH_HEAD); git read-tree "$old"; parent="-p $old"; else parent=""; fi
for a in "$@"; do n=${a%%=*}; f=${a#*=}; j=$(mktemp --suffix=.jpg); ffmpeg -v error -y -i "$f" -q:v 3 "$j"; b=$(git hash-object -w --no-filters "$j"); git update-index --add --cacheinfo 100644,"$b","$n.jpg"; done
c=$(git commit-tree $(git write-tree) $parent -m "Mothlight: stills")
git push -q origin "$c:refs/heads/moth/stills"
for a in "$@"; do echo "https://github.com/discordwell/Hyperdraft/blob/moth/stills/${a%%=*}.jpg"; done
