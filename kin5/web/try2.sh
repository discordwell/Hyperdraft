cd ~/wt/mend2-kindling/frontend && npx tsc --noEmit 2>&1 | tail -5; npx vitest run src/table/games/kindling 2>&1 | tail -6; npx vite build 2>&1 | grep -E 'error|built'; bash /tmp/kin5/web/go.sh; cd ..; export PORT=8391
A="node /tmp/kin5/web/act.mjs"; S="$HOME/venv/bin/python /tmp/kin5/web/sheet.py"
$A desk 920006 s calm=1 drag="Stormchaser>Fenwarden" go=calmkill,5000 up=0 cut=1; $S shots/s-calmkill 200 --cols 6 --w 330
bash /tmp/kin5/web/scn.sh v kill bench
