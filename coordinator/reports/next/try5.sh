#!/bin/bash
. ~/venv/bin/activate; export HANDS=/tmp/next-hands HYPERDRAFT_PICTURES=~/pictures SITE=http://127.0.0.1:8451; L=~/wt/next/scripts/table/lead
s=$(date +%s); python $L/goes_on.py open; echo "open: exit $? after $(( $(date +%s) - s )) s"
AT=$(cat /tmp/next-hands/serve/8451.at 2>/dev/null || ls -d /tmp/next-hands/serve/8626*) $L/serve.sh 8451; echo "restart: exit $?"
s=$(date +%s); python $L/goes_on.py check; echo "check: exit $? after $(( $(date +%s) - s )) s"
sed -i 's/"last": [0-9]*/"last": 3/' /tmp/next-hands/goes_on.json; python $L/goes_on.py check | tail -2; echo "check with a wrong step: exit $?"
