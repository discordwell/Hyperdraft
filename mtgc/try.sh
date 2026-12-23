#!/bin/bash
cd ~/wt/mtg-control; . ~/venv/bin/activate; python -m pytest -q -x tests/ai/mtg/test_bot.py 2>&1 | tail -5
