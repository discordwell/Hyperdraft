cd ~/wt/minecraft && $LEAD/bin/far bash -c 'cd frontend && npx vite build --outDir /tmp/mcdist --emptyOutDir 2>&1 | tail -1 && rsync -a /tmp/mcdist/ dist/'
