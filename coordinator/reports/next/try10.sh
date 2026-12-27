#!/bin/bash
# check.sh with two faults planted, in a small copy: one of the three guarded test files gone, one server test red
. ~/venv/bin/activate; export HANDS=/tmp/next-hands-red; T=/tmp/next-red
mkdir -p $T/tests/server $HANDS
cp -r ~/wt/next/src ~/wt/next/scripts ~/wt/next/pytest.ini $T/; cp ~/wt/next/.git $T/.git
for f in test_client_pages test_no_agents_for_visitors; do echo "def test_x(): pass" > $T/tests/server/$f.py; done
echo "def test_planted(): assert 1 == 2, 'planted'" > $T/tests/server/test_planted.py
cd $T; env -u HEAVY_IN ONLY="gone server" scripts/table/lead/check.sh; echo "exit $?"
