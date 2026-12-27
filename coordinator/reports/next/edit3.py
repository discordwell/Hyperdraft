from pathlib import Path
p = Path('~/wt/next/scripts/table/lead/check.sh')
t = p.read_text()
def put(a, b):
    global t
    assert t.count(a) == 1, a
    t = t.replace(a, b)
put('''draft)
        for g in "${every[@]}"; do
          page=$g; [[ $g = mtg || $g = draft ]] && page="$g/|frontend/src/table/magic"
          grep -qE "^(frontend/src/table/games/$page/|src/(ai|cards|engine)/_?$g|src/table/games/_?$g)" <<< "$files" && games+=("$g")
''', '''draft)
        declare -A also=([cats]='|src/(ai|engine)/cat_house' [hearthstone]='|src/cards/hearth/' [mtg]='|src/decks/|frontend/src/table/magic/' [draft]='|src/cards/cube/|frontend/src/table/magic/')
        for g in "${every[@]}"; do
          grep -qE "^(frontend/src/table/games/$g/|src/(ai|cards|engine)/$g|src/table/games/_?$g${also[$g]:-})" <<< "$files" && games+=("$g")
''')
p.write_text(t)
