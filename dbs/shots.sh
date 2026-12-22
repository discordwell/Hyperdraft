cd ~/wt/draft-balance; . ~/venv/bin/activate
(cd frontend && npx vite build > /tmp/db/vite.log 2>&1 || tail -5 /tmp/db/vite.log)
rm -rf /tmp/hd-table-8377; python /tmp/dbs/runs.py /tmp/hd-table-8377 || exit 1
$LEAD/bin/serve 8377 > /tmp/db/serve.log 2>&1 & S=$!
for i in $(seq 60); do curl -s -o /dev/null http://127.0.0.1:8377/ && break; sleep 1; done
node /tmp/dbs/runshots.mjs 8377; kill $S
