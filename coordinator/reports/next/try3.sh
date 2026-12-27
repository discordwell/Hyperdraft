#!/bin/bash
. ~/venv/bin/activate; export HANDS=/tmp/next-hands HYPERDRAFT_PICTURES=~/pictures; L=~/wt/next/scripts/table/lead
s=$(date +%s); $L/serve.sh 8451; echo "exit $? after $(( $(date +%s) - s )) s"; cat /tmp/next-hands/serve/*/cores.said
