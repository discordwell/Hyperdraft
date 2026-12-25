#!/bin/bash
# t.sh <paths>: run and show only what matters
cd ~/wt/clean-steel; timeout ${T:-110} ~/venv/bin/python -m pytest -q --durations=${D:-8} "$@" > /tmp/clean-steel/last.txt 2>&1; grep -E "^E  |Error|passed|failed|^tests.*:[0-9]+|s call" /tmp/clean-steel/last.txt | cut -c1-400 | head -60
