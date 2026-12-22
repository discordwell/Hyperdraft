cd ~/wt/server-look-2
python -m uvicorn src.server.main:socket_app --host 127.0.0.1 --port 8207 > /tmp/look2-server.log 2>&1 & S=$!
for i in $(seq 60); do curl -s -m2 127.0.0.1:8207/api/health >/dev/null && break; sleep 1; done
timeout 600 python "$1"
echo ---log; grep -vE "INFO|emitting" /tmp/look2-server.log | tail -30
kill $S
