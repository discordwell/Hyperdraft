cd ~/wt/server-look-2
echo "mine still there:"; pgrep -af 'uvicorn src.server.main:socket_app --host 127.0.0.1 --port 8207' | cut -c1-120
pkill -f 'uvicorn src.server.main:socket_app --host 127.0.0.1 --port 8207'; pkill -f /tmp/look2/probe3.py; sleep 2
python /tmp/look2/short.py > /tmp/look2-server.log 2>&1 & S=$!
for i in $(seq 60); do curl -s -m2 127.0.0.1:8207/api/health >/dev/null && break; sleep 1; done
sed -i "s/uvicorn.\*8207/look2.short.py/" /tmp/look2/probe.py
timeout 330 python /tmp/look2/probe3.py
echo ---log; grep -vE "INFO|emitting" /tmp/look2-server.log | tail -12
kill $S
