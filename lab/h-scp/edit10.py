from pathlib import Path
g = Path("~/wt/h-scp/src/table/games/scp.py")
s = g.read_text()
a = '''    for zone in (s.deck[GUARDS], s.hand[GUARDS], *(cell.doors for cell in s.cells)):
'''
b = '''    way = [] if s.run is None else [s.run.path, s.run.passed_by]
    for zone in (s.deck[GUARDS], s.hand[GUARDS], *(cell.doors for cell in s.cells), *way):
'''
assert s.count(a) == 1
g.write_text(s.replace(a, b))
