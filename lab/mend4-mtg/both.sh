for p in $(ss -ltnpH "sport = :8473" | grep -o 'pid=[0-9]*' | cut -d= -f2 | sort -u); do kill $p; done; sleep 1
cd /tmp/mtg-old; export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures HYPERDRAFT_TABLE_DIR=/tmp/hd-table-8472 PYTHONPATH=~/lab/mend4-mtg:.
setsid nohup python -m uvicorn laidall:socket_app --host 127.0.0.1 --port 8473 --log-level warning > /tmp/mtg-old.log 2>&1 < /dev/null &
for i in $(seq 60); do curl -sfm3 -o /dev/null http://127.0.0.1:8473/api/table/games && break; sleep 1; done
export TABLES=/tmp/hd-table-8472; cd /tmp; uptime
R=5 ONLY=turn timeout 220 node ~/lab/smooth/cost.mjs mtg old=8473 new=8472 2>&1 | grep -v long | cut -c1-170; uptime
