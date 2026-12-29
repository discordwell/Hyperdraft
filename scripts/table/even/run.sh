#!/bin/bash
# run.sh OUT.jsonl ARGS..   cloud.py on compiled rules (core.tgz of pack.sh), on whatever machine this is
set -eu
cd "$(dirname "$0")/../../.."
export CORE=$(mktemp -d /tmp/even-core-XXXXXX)
cp -r src "$CORE/src"; tar xzf scripts/table/even/core.tgz -C "$CORE"
python3 - <<Q
import sys,os; sys.path.insert(0, os.environ['CORE'])
import src.engine.finance_core as C, src.ai.finance.mind as M, src.cards.finance.floor as F
print(os.uname().nodename, C.__file__.rsplit('/',1)[1], M.__file__.rsplit('/',1)[1], F.__file__.rsplit('/',1)[1])
Q
prog=${PROG:-cloud.py}; [ $prog = cloud.py ] && set -- scripts/table/even/finance.py "$@"
nice -n 10 python3 scripts/table/even/$prog "$@"
