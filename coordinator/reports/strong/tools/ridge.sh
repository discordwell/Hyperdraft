cd /tmp/strong/cy; P=/tmp/strong/venv/bin/python
for r in 100 600 3000; do $P scripts/table/hearth_learn.py fit /tmp/strong/g1 /tmp/strong/g2 /tmp/strong/g3 --to r$r.json --ridge $r | tail -2; done
for r in 100 600 3000; do python scripts/table/hearth_learn.py duel r$r.json j2.json --deals 800 --procs 4; done
