cd frontend && npx vite build 2>&1 | tail -1; node press.mjs dist/assets; cd ..
python -m uvicorn src.server.main:socket_app --port 8231 --log-level warning & s=$!
for i in $(seq 1 40); do curl -s -o /dev/null localhost:8231/api/table/games && break; sleep 0.5; done
js=$(cd frontend/dist/assets && ls -S *.js | head -1)
for e in "br" "gzip" ""; do curl -s -D - -o /tmp/br.out -H "Accept-Encoding: $e" localhost:8231/assets/$js | tr -d '\r' | grep -iE "^HTTP|content-(encoding|type|length)|vary|cache"; echo "-- $e $(stat -c %s /tmp/br.out)"; done
curl -s -H 'Accept-Encoding: br' localhost:8231/assets/$js | node -e 'const z=require("zlib"),fs=require("fs");const b=fs.readFileSync(0);console.log("same", z.brotliDecompressSync(b).equals(fs.readFileSync(process.argv[1])))' frontend/dist/assets/$js
kill $s
