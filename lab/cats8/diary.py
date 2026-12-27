p = '$LEAD/reports/polish/cats.md'
s = open(p).read()
def sub(a, b):
    global s
    assert a in s, a
    s = s.replace(a, b, 1)
sub("- a small blue plate before a larger one: while you are behind", "- a small plate 3 before a larger 9 that stands behind the hedge: while you are behind")
sub("- cat with a bundle on a stick, coming: a friend comes.", "- a basket with a cat in it and a hop out of it: a friend comes.")
sub("Eye over the hedge: you see their hand.", "Eye over the hedge: you see their hand; eye over the quilt (Gary in their house): they see yours.")
sub("Cats running to the right: the others go on to the next place", "Three places in a ring with arrows: the others go on to the next place")
sub("Star patch crossed out: their power does nothing.", "A gold star crossed out: their power does nothing.")
end = "\n# Cats: the fourth look (23 December"
assert end in s
s = s.replace(end, """
## What was made (landed 21:35 b65face8f6, 21:52 d992a2c0a3, then eea9813aac)
- [x] Signs: `paint/marks.ts` paints them (cut out, cream edge, shadow), `Marks.tsx` sets them in a row or in a sentence. In the hand 46 px at the desk, 24 to 30 on a phone (24 on its side); under each cat on the sill; the house rule in a small frame beside its owner; the tickets at a score (rosette: you win, torn: they win, paw: somebody chooses); torn rosette "3/7" for by how many of those a cat is beaten; the brass with a bow at the corner of a plate: the next cat; arrow, signpost, tag in a rosette, "=" in the garden.
- [x] A fight: the paper is gone. The signs go as the two go at each other, come back after the blow, lit where they came true and pale where not. In the hand they are pale already when they would not come true with this answer.
- [x] Couch: all inside its couch, 1 to 10 cats, both houses, off the rule and the score (Stage.test.tsx).
- [x] The wiki: the sentences with their signs in them, 40 cats and 6 heads, and a section "The signs". test_cats_rules.py: every sign on a card can be painted and is told in the wiki.
- [x] The lead's word of 21:28: a full hand's rows on a phone stand under their own cats, one size for all, 7 px or more apart, 5 px from the window's edge (`rowsUnder`, Marks.test.tsx).
- [x] Found on the way: "+22 your couch" under a cat of theirs is "their couch". The front page's picture showed the slips: taken anew.
play.mjs counts what stands on the page in four words or more. Desk, seed 7, 12 moves: before 15 sentences, two of them at every move; now none; phone none. far-play desk and phone to the end, nothing wrong, previews 64 ms. pytest of the cats, wikis, lessons and guests 424 passed. (test_minecraft_rules.py's wiki test fails in this worktree because the sparse checkout leaves Minecraft's pictures out.)
Pictures, ~/lab/cats8: sheet.png all signs large and small; shots/wikid-0 to 2 and wikip-0 to 2 the cats beside each other; hands.png five full hands on a phone; b1, b1-held a blanket at the desk; ch9, ch10 a choice; f1-strip.jpg a fight; c3, c7, c10 the couches; l1 on its side; n1 to n3 the next cat.
Seen and not mended: on 360 by 640 the row under their cat covers the ears of your head cat. On its side a phone shows the desk's room at half size: hand and sill signs are 24 px, those in their house's frame about 14. With a cat taken up on a phone, a finger that rests on a sign says nothing and lets the cat go as it is lifted: in asks.md, it is the frame's.
""" + end, 1)
open(p, 'w').write(s)
