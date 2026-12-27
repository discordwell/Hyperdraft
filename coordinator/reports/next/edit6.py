from pathlib import Path
p = Path('$LEAD/reports/next/keep_scripts.py')
t = p.read_text()
a = '''"depths": [('''
assert t.count(a) == 1
t = t.replace(a, '''"mtg": [("lab/sure-mtg", ["copies.py"]), ("lab/m15", ["laid.py"])],
    "draft": [("lab/dr15", ["klass.py"])],
    "yugioh": [("lab/ygo15/bot", ["match.py", "stands.py"])],
    "depths": [(''')
p.write_text(t)
