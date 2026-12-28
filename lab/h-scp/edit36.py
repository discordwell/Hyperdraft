p='~/wt/h-scp/docs/cards/ROAD.md'
s=open(p).read()
a="**Blocks, for Pokémon.**"
assert s.count(a)==1
s=s.replace(a,"""**SCP** is begun on the branch `cards/road-scp` and is not on the main line: the road stays in Nine Fires until its owner says otherwise (28 December 2026).

- What works: a thieves' road was walked from the door to its end at 1728x934, 1500x811 and 844x390. "They robbed The Night Shift" stands under
  each deck and says whose cards lie open. `road.json` is learned from 15,412 matches of Regular (usual error 0.0135, best card 0.09).
- What is missing: upright (390x844) the cards of the taking page can jump between two sizes without end. `Rows` in `road/Cards.tsx` measures
  how tall a card is at the width it has just set, and that changes with the width. A guards' road was looked at stage by stage and not walked.
  "Continue the road" on the door, taking by pulling and the client's tests are not checked.

"""+a)
open(p,'w').write(s)
