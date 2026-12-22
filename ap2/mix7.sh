#!/bin/bash
export PYTHONHASHSEED=0
for r in 1 2 3; do (TREE=/tmp/ap2/old python /tmp/ap2/pace3.py) & (TREE=/tmp/ap2/base python /tmp/ap2/pace3.py) & (TREE=/tmp/ap2/snap3 python /tmp/ap2/pace3.py) & wait; done
