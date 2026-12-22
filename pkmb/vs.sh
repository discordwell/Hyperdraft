#!/bin/bash
# vs.sh A B SECONDS : policy A against policy B, no thinking
cd ${LAB:-/tmp/pkmb/cc}; . ~/venv/bin/activate; python scripts/pokemon_lab.py duel /tmp/pkmb/vs.$$.jsonl --bot hard:policy=/tmp/pkmb/in/$1.bin,deals=0 --other hard:policy=/tmp/pkmb/in/$2.bin,deals=0 --mirrors --procs ${VP:-1} --seconds ${3:-12} | tail -1; rm -f /tmp/pkmb/vs.$$.jsonl
