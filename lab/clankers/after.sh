while pgrep -f "clankers_learn.py cards" >/dev/null; do sleep 2; done
~/venv/bin/python cc/c8/scripts/table/clankers_learn.py hand --matches 24000 --procs 8 > learn5.log 2>&1
cp cc/c8/src/ai/clankers/judge.json s10.json
LAB=c8 ~/venv/bin/python lab.py pairs hard 100 -p 8 -cards -s 60000 -o final.jsonl > final.log 2>&1
