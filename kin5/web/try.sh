cd ~/wt/mend2-kindling/frontend && npx vite build 2>&1 | grep -E 'error|built'; bash /tmp/kin5/web/go.sh; cd ..
K=8 bash /tmp/kin5/web/scn.sh g feed lay start
FILM=1 node /tmp/kin5/web/play2.mjs kindling desk 8391 8 7 storm fen 2>&1 | tail -30
