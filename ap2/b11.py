from real import *
print("--- Unagi flashed in on their second draw")
r=Laid(dict(hand=["The Unagi of Kyoshi Island"],board=["Island"]*6),dict(hand=["Stock Up"],board=["Island"]*3+["Mountain"]),wants=["Cast Stock Up"],quiet=False,active="foe")
print(r.labels()); r.show(False)
print("--- Tersa / Burst; Mountain etc: taps")
r=Laid(dict(hand=["Island","Plains","Mountain"],board=[]),dict(),quiet=False)
print(r.labels())
for c in ("Island","Plains","Mountain"):
    r=Laid(dict(hand=[c],board=[]),dict()); r.do("Play "+c); print(r.labels(), r.m.board()["you"].get("mana"))
