#!/bin/bash
# run.sh SCRIPT args...   (there) PyPy on the frozen copy
exec ~/tools/pypy/pypy3.10-v7.3.17-linux64/bin/pypy3 /tmp/depths-sim/"$@"
