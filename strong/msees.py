p='src/engine/minecraft_core.py'; s=open(p).read()
s=s.replace('def deal_hidden(w: World, seat: int, rng: random.Random) -> None:\n','class Lab:\n    sees: bool = False\n\n\nLAB = Lab()\n\n\ndef deal_hidden(w: World, seat: int, rng: random.Random) -> None:\n',1)
a=s.index('    mine, theirs = w.seats[seat], w.seats[1 - seat]\n    own = sorted'); s=s[:a]+'    if LAB.sees:\n        return\n'+s[a:]; open(p,'w').write(s)
