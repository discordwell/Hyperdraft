cd ~/wt/mend2-kindling; . ~/venv/bin/activate; mapfile -t D < /tmp/decks.txt
for m in "${D[@]}"; do F=(); for f in "${D[@]}"; do [ "$f" != "$m" ] && [ "$f" != "Greg's Diary" ] && F+=("$f"); done; echo "## $m"; nice python ~/lab/lessons14/cats_find.py 1 600 "$m" "${F[@]}" | grep PLAIN; done; echo alldone
