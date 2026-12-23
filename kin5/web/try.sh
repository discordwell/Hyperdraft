cd ~/wt/mend2-kindling/frontend && npx vite build 2>&1 | grep -E 'error|built'; bash /tmp/kin5/web/go.sh; cd ..
DECKS=storm,fen node /tmp/kin5/web/act.mjs desk 7 t board moves "eval=[...document.querySelectorAll('.t-hand-card')].map(e=>[e.dataset.can,e.dataset.thing])" "eval=[...document.querySelectorAll('[data-place]')].map(e=>e.dataset.place)"
K=5 bash /tmp/kin5/web/scn.sh p win lose
