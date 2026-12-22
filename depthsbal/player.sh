#!/bin/bash
# player.sh NAME JUDGE.json : snapshot of the worktree's thinking with this judge
cd /tmp/depthsbal; ./snap.sh $1; cp $2 s/$1/src/ai/depths/judge.json
