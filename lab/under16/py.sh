#!/bin/bash
cd ~/wt/wiki-frame; $LEAD/bin/far -w 4 python -m pytest -q -n 5 tests/wiki tests/table/test_wikis.py tests/table/test_why_not.py tests/table/test_lies.py tests/table/test_match.py > /tmp/under16-py.txt 2>&1; echo "exit $?" >> /tmp/under16-py.txt
