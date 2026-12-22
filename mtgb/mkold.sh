#!/bin/bash
# mkold.sh rev : the bot of that commit as the package oldbot
d=/tmp/mtgb/oldbot; rm -rf $d; mkdir -p $d; cd ~/wt/mtg-balance
for f in bot worth combat opening; do git show $1:src/ai/mtg/$f.py | sed -E 's/from src\.ai\.mtg import (combat|worth|opening)/from oldbot import \1/; s/from src\.ai\.mtg import combat, opening/from oldbot import combat, opening/; s/from src\.ai\.mtg\.(worth|combat|opening) import/from oldbot.\1 import/' > $d/$f.py; done; touch $d/__init__.py; grep -n "src.ai.mtg\|oldbot" $d/*.py
