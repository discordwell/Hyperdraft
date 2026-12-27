from pathlib import Path

p = Path("~/wt/next/scripts/table/lead/check.sh")
t = p.read_text()


def put(a, b):
    global t
    assert t.count(a) == 1, a
    t = t.replace(a, b)


put("exit 1 if one is red. Half an hour on eight cores.", "exit 1 if one is red. Nine minutes with two games, one part at a time.")
put("""|names gone|"wrong"|cut' |""", """|names gone|"wrong"|cut|^/.*/serve/' |""")
put("""    sed 's/\\x1b\\[[0-9;]*m//g' "$told" | grep -E '^(FAILED|ERROR|E  )|FAIL |error TS|is gone|: error:|not a function' | sort -u | head -8 | cut -c1-240 | sed 's/^/         /'
    [ -n "$last" ] || tail -4 "$told" | cut -c1-240 | sed 's/^/         /'
""", """    why=$(sed 's/\\x1b\\[[0-9;]*m//g' "$told" | grep -E '^(FAILED|ERROR|E  )|FAIL |error TS|is gone|: error:|not a function' | sort -u | head -8)
    [ -n "$why$last" ] || why=$(tail -4 "$told")
    [ -z "$why" ] || cut -c1-240 <<< "$why" | sed 's/^/         /'
""")
p.write_text(t)
