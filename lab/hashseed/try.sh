cd ~/wt/server-look
seq 1 160 | xargs -P 6 -I{} sh -c 'PYTHONHASHSEED={} ~/venv/bin/python -m pytest -q -x tests/table/test_hearthstone.py -k do_not_hang_on > /tmp/hs-{}.txt 2>&1 || echo "seed {} fails: $(grep -m2 "^E  " /tmp/hs-{}.txt | cut -c1-300 | tr "\n" " ")"'
echo done
