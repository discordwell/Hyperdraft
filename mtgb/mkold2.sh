#!/bin/bash
# mkold2.sh snap : the bot of that snapshot as the package oldbot
d=/tmp/mtgb/oldbot; rm -rf $d; mkdir -p $d; cd /tmp/mtgb-snap/$1/src/ai/mtg
for f in bot worth combat opening; do sed -E 's/from src\.ai\.mtg import (combat|worth|opening)/from oldbot import \1/; s/from src\.ai\.mtg import combat, opening/from oldbot import combat, opening/; s/from src\.ai\.mtg\.(worth|combat|opening) import/from oldbot.\1 import/' $f.py > $d/$f.py; done; touch $d/__init__.py
