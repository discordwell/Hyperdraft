. ~/venv/bin/activate; cd ~/lab/stale/$1; export HYPERDRAFT_TABLE_DIR=/tmp/stale-$2 PORT=8811; mkdir -p $HYPERDRAFT_TABLE_DIR
uvicorn src.server.main:socket_app --host 127.0.0.1 --port 8811 --log-level warning > /dev/null 2>&1 & P=$!; for i in $(seq 40); do curl -sf -m2 http://127.0.0.1:8811/health > /dev/null && break; sleep .5; done; python ~/lab/stale/keep.py open > /dev/null; kill $P
cd ~/lab/stale/$3; timeout 60 python ../diffpos.py /tmp/stale-$2 2>&1 | cut -c1-420
