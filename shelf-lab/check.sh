cd ~/wt/shelf/frontend; npx tsc --noEmit -p . && echo TSC-OK
npx vitest run src/shelf src/draft src/table 2>&1 | grep -E "✓|×|FAIL|Tests|Files"
npx vite build --outDir /tmp/shelf-dist --emptyOutDir 2>&1 | tail -1; rm -rf dist.old; [ -d dist ] && mv dist dist.old; cp -r /tmp/shelf-dist dist; rm -rf dist.old
