# one.sh file 'old' 'new' tests...   plant, run with a fresh bytecode cache, restore
cd ~/wt/clean-stone-read; f=$1 a=$2 b=$3; shift 3
F=$f A=$a B=$b python3 -c "
import os;p=os.environ['F'];s=open(p).read();a=os.environ['A'];assert s.count(a)==1,('count',s.count(a));open(p,'w').write(s.replace(a,os.environ['B']))" || exit
c=$(mktemp -d); PYTHONPYCACHEPREFIX=$c ~/venv/bin/python -m pytest -q -p no:xdist -p no:cacheprovider "$@" 2>&1 | grep -E "^FAILED|passed|failed" | cut -c1-200; rm -r $c; git checkout -q -- $f; git status -s
