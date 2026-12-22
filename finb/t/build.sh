cd ~/wt/finance; (cd frontend && npx tsc --noEmit -p . | head -20); $LEAD/bin/far bash -c 'cd frontend && npx vite build 2>&1 | grep -E "error|built" | head'
