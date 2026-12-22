#!/bin/bash
# trip.sh: the one table test on the compiled core
src=$PWD; d=/tmp/pkme/cc-v4; . ~/venv/bin/activate
rsync -a --exclude __pycache__ --exclude '*.so' $src/src $src/scripts $src/tests $src/docs $src/pytest.ini $src/Dockerfile $d/; rsync -a $src/data/ $d/data/ 2>/dev/null
cd $d; find . -name '*.so' | wc -l
python -m pytest -q -x tests/table/test_match.py -k "trips and pokemon" --tb=short 2>&1 | tail -${1:-150}
