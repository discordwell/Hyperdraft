from real import *
r=Laid(dict(board=["Island"]*5,hand=["The Unagi of Kyoshi Island"]),dict(board=["Island"]*5,hand=["Quantum Riddler"]),active="foe",at="draw",wants=["Cast Quantum Riddler"],quiet=False)
r.do("Cast The Unagi")
for st in r.m.steps[-14:]:
    if st.board and st.board.get("stack"): print(st.kind, "|", st.label, "|", st.board["stack"][0]["name"], "|", st.board["stack"][0]["text"][:120])
r=Laid(dict(board=["Mountain"]*3,hand=["Tersa Lightshatter"]),dict(),quiet=False)
r.do("Cast Tersa"); 
for _ in range(6):
    l=r.labels()
    if r.m.board()["ask"]["kind"]=="main": break
    r.do(next((x for x in l if "nothing" in x.lower() or x.startswith("Done")),l[0]))
r.do(next(l for l in r.labels() if l.startswith("Attack")))
if any(l.startswith("Declare") for l in r.labels()): r.do("Declare")
for st in r.m.steps[-14:]:
    print(st.kind, "|", st.label, "|", [(i["name"], i["text"][:100]) for i in (st.board or {}).get("stack") or []])
