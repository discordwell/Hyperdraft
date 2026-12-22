import sys, pickle; src = open("/tmp/look9_cap2.py").read()
src = src.replace('g = m.game; print("ACT"', '''g = m.game; save(m, setup, a.id); print("ACT"''').replace("caps = []", '''
def save(m, setup, a):
    import json, dataclasses
    json.dump({"setup": dataclasses.asdict(setup), "log": m.log, "id": m.id}, open("/tmp/look9_cap.json", "w"), default=list); print("saved", len(m.log), a); sys.exit()
caps = []''',1)
exec(compile(src, "x", "exec"))
