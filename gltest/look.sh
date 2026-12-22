#!/bin/bash
cd $LEAD/looks/yugioh/opus && python3 src/build.py && rm -f shot.log && touch want && for i in $(seq 285); do [ -e shot.log ] && { cat shot.log; exit 0; }; sleep 2; done; echo "still queued"
