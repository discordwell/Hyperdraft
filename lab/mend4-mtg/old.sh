mkdir -p /tmp/mtg-old && rsync -a --delete --exclude node_modules --exclude .git --exclude /assets --exclude frontend/src --exclude shots ~/wt/mend2-mtg/ /tmp/mtg-old/ && ln -sfn ~/wt/mend2-mtg/assets /tmp/mtg-old/assets; du -sh /tmp/mtg-old
cd /tmp/mtg-old; export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures HYPERDRAFT_TABLE_DIR=/tmp/hd-table-8473 PYTHONPATH=~/lab/mend4-mtg:.
setsid nohup python -m uvicorn laidall:socket_app --host 127.0.0.1 --port 8473 --log-level warning > /tmp/mtg-old.log 2>&1 < /dev/null &
for i in $(seq 60); do curl -sfm3 -o /dev/null http://127.0.0.1:8473/api/table/games && echo up && break; sleep 1; done; tail -3 /tmp/mtg-old.log
