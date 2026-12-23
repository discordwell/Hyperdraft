#!/bin/bash
# f.sh <scene> ms step size cols width crop : g in the background, says when done
bash ~/lab/draft2/g "$@" > /tmp/draft2-$1-${4:-desk}.log 2>&1; echo done >> /tmp/draft2-$1-${4:-desk}.log
