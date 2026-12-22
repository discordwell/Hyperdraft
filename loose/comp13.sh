set -e
T=$1; B=$(mktemp -d /tmp/cores-XXXX); L=$(mktemp -d /tmp/hosted-XXXX)
cd "$T"
awk '/^FROM .* AS cores/{on=1;next} /^FROM/{on=0} on&&/^COPY/{print}' Dockerfile > $B/list
while read -r _ line; do set -- $line; to=${@: -1}; for f in "${@:1:$#-1}"; do mkdir -p $B/$to; if [ -d $f ]; then mkdir -p $B/$to; cp -r $f/. $B/$to/; else cp $f $B/$to; fi; done; done < $B/list
cd $B; mkdir -p compiled; export PATH=/tmp/mypyc-venv/bin:$PATH; time { for g in hearthstone yugioh draft finance minecraft; do python scripts/compile_cores.py $B/compiled $g > $B/$g.said 2>&1 & done; wait; }; tail -qn 1 $B/*.said
find compiled -name '*.so' | sort
cd "$T"; cp -r src tests data scripts docs pytest.ini Dockerfile $L/ ; cp -r $B/compiled/. $L/
cd $L; export PATH=${PATH#/tmp/mypyc-venv/bin:}; ~/venv/bin/python scripts/compile_cores.py --try; echo "try $?"
~/venv/bin/python -c "import src.engine.minecraft_core as m, src.engine.finance_core as f, src.engine.hearthstone_core as h; print(m.__file__, f.__file__, h.__file__)"
timeout 500 ~/venv/bin/python -m pytest -q -n 6 tests/table 2>&1 | tail -12 | cut -c1-240
echo $L $B
