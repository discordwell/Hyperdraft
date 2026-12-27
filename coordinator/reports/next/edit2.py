from pathlib import Path
p = Path('~/wt/next/scripts/table/lead/check.sh')
t = p.read_text()
def put(a, b):
    global t
    assert t.count(a) == 1, a
    t = t.replace(a, b)
put('''      sizes=(desk phone) n=0 plays=()
      wanted play && for g in "${games[@]}"; do said "play-$g" node "$here/play.mjs" "$g" "${sizes[n++ % 2]}" "$port" & done
      wait $(jobs -p | tail -n $((${#games[@]} + 1)))
      wait
''', '''      sizes=(phone desk) n=0
      wanted play && for g in "${games[@]}"; do size=${sizes[++n % 2]}; said "play-$g" node "$here/play.mjs" "$g" "$size" "$port" & done
      wait
''')
p.write_text(t)
