. ~/venv/bin/activate
for r in 1 2 3; do for g in "$@"; do for x in "old 8677" "new 8676"; do read n p <<< "$x"; echo "$g $n $(cd ~/lab && timeout 60 node ~/tools/fps.mjs $p $g 2>&1 | tail -1 | sed 's/{.*//')"; done; done; done
