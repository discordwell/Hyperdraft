cd ~/wt/cats && $LEAD/bin/far -w 3 bash -c 'cd frontend && (npx tsc --noEmit -p . 2>&1 | head -20 & npx vite build 2>&1 | grep -i "error\|built in"; wait)'; date -u
