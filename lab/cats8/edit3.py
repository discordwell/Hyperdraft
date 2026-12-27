p = '~/wt/mend2-cats/frontend/src/table/games/cats/Board.tsx'
s = open(p).read()
def sub(a, b):
    global s
    assert a in s, a
    s = s.replace(a, b, 1)
sub("left: house.score.x - (mine && !above ? house.score.h * 0.7 : 0)", "left: house.score.x - (mine ? house.score.h * 0.7 : 0)")
sub("translate: `-50% ${!mine ? '2%' : above ? '-102%' : '-50%'}`", "translate: `-50% ${mine ? '-50%' : '2%'}`")
sub(" above={mine && at.phone} over={over}", " over={over}")
sub("s, mine, above, over }: {", "s, mine, over }: {")
sub("mine: boolean; above: boolean; over", "mine: boolean; over")
open(p, 'w').write(s)
