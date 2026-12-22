#!/bin/bash
# mend.sh SNAP : lays the mender's present cards and core changes over snapshot SNAP
cd ~/wt/depths; base=$(git merge-base HEAD origin/cards/main)
git diff HEAD -- src/engine/depths_core.py src/cards/depths > /tmp/depthsbal/mender.patch; cd /tmp/depthsbal/s/$1 && patch -p1 -s < /tmp/depthsbal/mender.patch && grep -c "free dives" src/engine/depths_core.py
