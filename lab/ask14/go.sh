#!/bin/bash
# go.sh game : from the committed files, the patch, the wiki, what is found
cd ~/wt/wiki-frame && git checkout -q ${3:-3d75e3511b} -- src/wiki/$1.py src/wiki/hints/$1.json && cd ~/lab/ask14 && ~/venv/bin/python g_$1.py && ~/venv/bin/python make.py $1 && ~/venv/bin/python run.py now $1 | paste - - | cut -c1-${2:-230}
