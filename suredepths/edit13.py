p='src/ai/depths/win.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1, a; s=s.replace(a,b)
r('''        self.hand = {held.id for held in sea.sides[self.me].hand}  # what is drawn later is a blank
''','''        self.deck = {held.id for held in sea.sides[self.me].library}  # what it draws from here on is a blank
''')
r("mine.hand = [held if held.id in self.hand else Held(held.id, BLANK) for held in mine.hand]","mine.hand = [Held(held.id, BLANK) if held.id in self.deck else held for held in mine.hand]")
open(p,'w').write(s)
p='/tmp/suredepths/steps.py'; s=open(p).read()
r("((0,1),(1,1),(1,2),(1,3),(2,1),(2,3),(3,2),(4,1))","((0,1),(0,3),(1,6),(1,10),(1,20),(2,20),(1,3))")
open(p,'w').write(s)
