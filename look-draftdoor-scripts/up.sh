cd /tmp/look-draftdoor
HYPERDRAFT_TABLE_DIR=/tmp/look-draftdoor-data nohup ~/venv/bin/python -m uvicorn src.server.main:socket_app --host 127.0.0.1 --port 8179 >> /tmp/look-draftdoor-data/server.log 2>&1 &
echo $! > /tmp/look-draftdoor-data/pid
for i in $(seq 40); do curl -s -m2 http://127.0.0.1:8179/api/table/quiet > /dev/null && break; sleep 0.5; done
