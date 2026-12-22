import sys, os
exec(open(os.path.expanduser("~/lab/printed-draft/deep.py")).read().split("@do\ndef reflector")[0])
@do
def seer():
    s=Scene(hand=["Eyes in the Skies"], mine=["Mist-Syndicate Naga"], colours="WU").attack("Mist-Syndicate Naga"); g=s.g
    while g.ask.kind!="main": D.apply(g, D.PASS if g.ask.kind=="respond" else ("block",()))
    look(s,"Naga copied"); s.cast("Eyes in the Skies"); look(s,"eyes"); s.pick("Mist-Syndicate Naga"); look(s,"populated")
@do
def soul():
    s=Scene(mine=["Soulherder","Cloudblazer"]); g=s.g; D.apply(g,D.PASS); look(s,"ask"); s.pick("Cloudblazer"); look(s,"Soulherder: end")
@do
def bident():
    s=Scene(mine=["Edric, Spymaster of Trest","Slither Blade","Bident of Thassa"]).attack("Slither Blade"); g=s.g
    for _ in range(6):
        look(s,"edric+bident"); 
        if g.ask.kind=="main": break
        D.apply(g, D.PASS if g.ask.kind=="respond" else ("block",()) if g.ask.kind=="block" else ("pick",True) if g.ask.kind=="choice" else D.PASS)
