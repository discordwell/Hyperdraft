P=$(ls -d ~/tools/pypy/pypy3*/bin/pypy3 | head -1); [ -x "$P" ] || P=python; export PYTHONPATH=~/tools/pypy/site; cd ~/wt/cats; nice -n 10 $P ~/lab/cats15/same.py
