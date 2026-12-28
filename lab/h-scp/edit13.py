from pathlib import Path
p = Path("~/wt/h-scp/frontend/src/table/hands.test.tsx"); s = p.read_text()
a = """targets: ['cub'] }] : [m])) });
    await sit();
"""
assert s.count(a) == 1
p.write_text(s.replace(a, a.replace("sit()", "sit('rock')")))
