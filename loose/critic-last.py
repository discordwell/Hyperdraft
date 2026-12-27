p='$LEAD/reports/polish/critic.md'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
r("swallows the creatures; order of cause and effect is wrong in the commonest spell.","swallows the creatures, and a life is lost twice.")
r("but what one holds vanishes and what strikes stands in a heap.","but who strikes whom is a heap in the middle, and the winning blow comes from nobody.")
r("Half of every match is that.","In Nine Fires that is five or six of the seven to nine seconds their turn takes.")
r("under the pointer and under every card of theirs.","under the pointer in Depths, Kindling and Minecraft and under most cards of theirs.")
r("Every point was seen in two films. The machine","Every point was seen twice, in two films or in a film and by hand; only Depths 5 was seen twice by hand and in no film. The machine")
r("## The twelve, from the most finished to the least\n","## The twelve, from the most finished to the least\nAs they were at 09:24; my judgment, not a measurement.\n")
open(p,'w').write(s)
