p='$LEAD/reports/polish/critic.md'; s=open(p).read()
a="Half a card higher, or the two numbers at the top.\n"
assert s.count(a)==1
s=s.replace(a,a+"5. **Boats at one depth grow into one hull.** Three of theirs at periscope depth are one long black thing with three sets of numbers, two of yours stick in each other, while two thirds of the sea are empty (by hand: S/px.jpg, all four pictures; S/pr.jpg, the second row and the fifth). A fleet should be seen as a fleet: a little higher and lower, a little nearer and further, water between them.\n")
b="What landed after that commit I have not seen.\n"
assert s.count(b)==1
s=s.replace(b,b+"By hand, with the mouse, on the build of 09:24: Cats a whole match (lost 0 to 26), Kindling to the third turn, Depths to the third round, the draft's first two packs, and single moves of Finance, SCP and Yu-Gi-Oh!. The ends of Magic and of the draft I have not seen; I heard nothing, I read which sound was played when.\n")
c="1. **The fight is hidden behind its own notes.** It is what comes ten times a match"
assert s.count(c)==1
s=s.replace("(S/cat3.jpg, 31344 to 32694; S/catend.jpg, the whole of mark 6)","(S/cat3.jpg, 31344 to 32694; S/catend.jpg, the whole of mark 6; by hand, S/pd.jpg, first row)")
open(p,'w').write(s)
