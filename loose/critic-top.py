p='$LEAD/reports/polish/critic.md'; s=open(p).read()
old="The order of the twelve and what all share come at the top when the last game is watched. Written game by game; the worst first.\n"
assert s.count(old)==1
top='''## The twelve, from the most finished to the least
1. **Depths**: a place and not a table; light, sound and the sinking at the end belong together. It only stays too far away.
2. **Nine Fires**: glass, lead and fire in one hand, and the window that bursts at the end is the best moment of all twelve; their turn is a slide show.
3. **Kindling**: a look of its own one knows from a single picture, the best death of a creature; but the giant turns to glass, and their card is there twice.
4. **The draft**: the drafting is finished work; in the match after it the table jumps and signs stand where something should happen.
5. **SCP: Subvert**: the corridor and the torn curtain are cinema, the house around them is a plan on which nobody moves.
6. **Clankers**: one robot, one weld, one blow are as good as bought; ten robots are a heap that shuffles.
7. **Cats**: the most lovable figures, hidden behind notes, numbers and rules.
8. **Minecraft**: a beautiful land, but the figures all strike and fall alike, and the Creeper does not explode.
9. **Finance**: a bright idea (a street full of balloons), but what one holds vanishes and what strikes stands in a heap.
10. **Magic**: the cloth is beautiful and swallows the creatures; order of cause and effect is wrong in the commonest spell.
11. **Yu-Gi-Oh!**: heavy stone and good falls, on a grid of grey boxes with effects from a drawing program.
12. **Pokemon**: the clearest to read and the least of a place: half blank cards on a lawn, a message box at the beginning, crumbs at the end.

## What all of them share
1. **Their turn is a slide show.** A card of theirs stands for 2 to 2.5 seconds, still and mostly silent, over the half of the table where something is about to happen; then it is gone, and what it was comes from somewhere else, small. So in Nine Fires, Finance, Yu-Gi-Oh!, Clankers, Cats, Pokemon, Magic, Kindling, the draft and Minecraft. Half of every match is that. It is not enough that the card comes in better (the frame has that in hand since 10:03): **the thing one has read must be the thing that acts**. One object, from their hand to the eye, from the eye to its place or its victim, and never a second one beside it.
2. **It is told, taken back, and told again.** While one aims, it has already happened (27 instead of 30, the dragon black, the torch in pieces, the skull); one lets go, everything is whole again; then it happens a second time. No blow can be felt that one has already seen. What is foreseen must look different from what is (a crack, a tremble, a small number beside the large one), stay until the blow, and the blow alone breaks it. The numbers are in hand (foreseen.md); the pictures are not: Kindling 4, Minecraft 2, the draft 3, the thing that flies home and out again in Depths 1.
3. **Every finale ends in the same message box.** Ten endings, ten worlds, and over each after two to three seconds the same sheet of cream paper with rounded corners in the middle of a darkened picture: "You won", a sentence out of the log, "last match, Regular, streak 1, best 1", a bar to press, two small grey buttons (S/ends.jpg). The same paper lies under the pointer and under every card of theirs. It is the first thing by which one sees that these are web pages. The last picture belongs to the game: winner and loser stay in the light, "You won" is made of its own stuff in its own place (cut in glass, hung on the banner, stamped on the crate, painted on the hull), and what one can press waits small at the edge until one wants it.

## The games
Written game by game while I watched, the worst first.
'''
s=s.replace(old,top); open(p,'w').write(s)
