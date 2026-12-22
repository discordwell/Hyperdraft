#!/bin/bash
O=/tmp/pksure/out
python -m pytest -q -p no:cacheprovider tests/ai/pokemon 2>&1 | tail -3
python -c "import src.ai.pokemon.win as w; print(w.__file__)"
/tmp/pksure/jd.sh $O/nvo2.jsonl n2 330
python /tmp/pksure/late.py $O/nvo2.jsonl $O/n2.win.jsonl
python /tmp/pksure/bywho.py $O/nvo2.jsonl n2
python /tmp/pksure/duel.py $O/reg_new2.jsonl regular hard --seconds 240 --start 1200
