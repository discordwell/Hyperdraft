#!/bin/bash
# s.sh TAG LAB SECS OFF WORDS...   run3.sh with a player between Regular and Hard (tries 16, lines 4, nodes 200, width 6): 6 times as many matches; it orders the
# decks differently from Hard, but what a change does to a pairing came out as on Hard and on Regular
LV=hard:tries=16,lines=4,nodes=200,width=6 N=400 exec $(dirname $0)/run3.sh "$@"
