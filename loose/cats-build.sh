cd ~/wt/cats
$LEAD/bin/far bash -c "cd frontend && npx vite build 2>&1 | grep -v '^dist\|^$' | tail -2; pkill -f '[p]ort 8201'; true"; $LEAD/bin/far -k serve 8201 | tail -1
