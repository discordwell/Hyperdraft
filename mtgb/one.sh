#!/bin/bash
. ~/venv/bin/activate; cd /tmp/mtgb; l=${4%@*}; TREE=/tmp/mtgb-snap/$1 LISTS=/tmp/mtgb/lists/$l.json exec python field.py /tmp/mtgb/f/t_$l.jsonl $2 $3 ${4#*@} 2 > f/t_$l.log 2>&1 < /dev/null
