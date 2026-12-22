#!/bin/bash
export PYTHONPATH=$HOME/tools/pypy/site
exec $HOME/tools/pypy/pypy3.10-v7.3.17-linux64/bin/pypy3 "$@" 2>&1 | grep -v ^Loaded
