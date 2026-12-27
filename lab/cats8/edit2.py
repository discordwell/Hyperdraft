p = '~/wt/mend2-cats/frontend/src/table/games/cats/Board.tsx'
s = open(p).read()
a = "style={{ left: house.score.x, top: house.score.y + house.score.h * (above ? -0.5 : 0.5), translate: `-50% ${above ? '-102%' : '2%'}`, zIndex"
assert a in s
s = s.replace(a, "style={{ left: house.score.x - (mine && !above ? house.score.h * 0.7 : 0), top: house.score.y + house.score.h * (mine ? -0.5 : 0.5), translate: `-50% ${!mine ? '2%' : above ? '-102%' : '-50%'}`, zIndex")
s = s.replace("      {next > 0 && board.phase !== 'over' && <span className=\"cats-next\"", "      {/* At the corner of your plate: under it hangs the rule. */}\n      {next > 0 && board.phase !== 'over' && <span className=\"cats-next\"")
open(p, 'w').write(s)
