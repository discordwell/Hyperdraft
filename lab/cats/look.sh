cd ~/wt/cats/frontend && npx vite build > ~/lab/cats/build.txt 2>&1
cd ~/wt/cats; $LEAD/bin/serve 8201 > ~/lab/cats/serve.txt 2>&1 & s=$!
for i in $(seq 60); do curl -s -m2 http://127.0.0.1:8201/api/table/games >/dev/null && break; sleep 1; done
cd ~/lab/cats; timeout 200 node look.mjs > look.txt 2>&1; echo done >> look.txt
kill $s
