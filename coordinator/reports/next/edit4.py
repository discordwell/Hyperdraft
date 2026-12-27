from pathlib import Path
p = Path('~/wt/next/scripts/table/lead/serve.sh')
t = p.read_text()
def put(a, b):
    global t
    assert t.count(a) == 1, a
    t = t.replace(a, b)
put('''cd "$at"
''', '''was=$(cat "$H/serve/$port.at" 2> /dev/null || true)
[ ! -d "$was/frontend/dist/assets" ] || cp -rn "$was/frontend/dist/assets/." "$at/frontend/dist/assets/"  # a page still open asks for the files of its own build
echo "$at" > "$H/serve/$port.at"
cd "$at"
''')
p.write_text(t)
