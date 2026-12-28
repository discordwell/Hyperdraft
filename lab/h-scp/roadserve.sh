#!/bin/bash
# roadserve.sh PORT   my worktree's server, with /lab/end and /lab/choose for walking a road
cd ~/wt/h-scp || exit 1
. ~/venv/bin/activate
export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures
exec python ~/lab/road/serve.py "$1"
