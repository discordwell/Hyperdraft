#!/bin/bash
# a build with a fault planted in its page: does the driver turn red; then the whole check once
. ~/venv/bin/activate; export HANDS=/tmp/next-hands HYPERDRAFT_PICTURES=~/pictures PLAYWRIGHT_FROM=~/tools; L=~/wt/next/scripts/table/lead
at=$(ls -d /tmp/next-hands/serve/8626* | head -1); bad=/tmp/next-hands/serve/planted; [ -d $bad ] || cp -r $at $bad
cat > /tmp/next-plant.py <<'PY'
from pathlib import Path
p = Path('/tmp/next-hands/serve/planted/frontend/dist/index.html'); t = p.read_text()
if 'planted' not in t:
    p.write_text(t.replace('</head>', '<script>setTimeout(()=>{throw Error("planted")},2500)</script><style>.t-controls{position:fixed!important;left:1700px!important}</style></head>'))
PY
python /tmp/next-plant.py; AT=$bad $L/serve.sh 8452; mkdir -p /tmp/next-play; cd /tmp/next-play
WHY=1 node $L/play.mjs scp desk 8452 6; echo "with a planted fault: exit $?"; $L/serve.sh stop 8452; $L/serve.sh stop 8451
curl -s -m 2 -o /dev/null http://127.0.0.1:8452/ || echo "8452 is down"
