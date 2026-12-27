import pathlib
D=pathlib.Path('$LEAD/reports/next')
def sub(name,pairs):
    p=D/name; t=p.read_text()
    for a,b in pairs:
        assert t.count(a)==1,(name,a,t.count(a)); t=t.replace(a,b)
    p.write_text(t)
sub('minecraft.md',[
 ("and the same two lists gave 47 of 116 and 62 of 87.","and one pairing with the very same lists stood at 47 of 100 in one run (116 matches) and at 62 in the next (87)."),
 ("When there was one, 20 were built in a match and it did not end. The Bed has 6 health since one TNT took a Bed of 4 on the first turns.","When there was one, Beds were built by the score (20 counted) and matches stalled. The Bed has 6 health, since one TNT took a Bed of 4 by itself."),
 ("When it was worth more alive, it stood beside the player for four turns and waited.","When it was worth more alive, it waited: on Regular a ready one inside a base struck 116 times of 214, with these numbers 99 of 113."),
 ("in each match the bot over-valued ten cards drawn at random, or a card it never plays never gets a worth;","in each match ten cards drawn at random were given another worth, mostly a higher one, or a card the bot never plays never gets one;"),
 ("An old painting jumps when the real land comes.","Else the painting no longer fits what is laid over it."),
 ("**A third Strip Mine left out of the Miner for a third Explore Map**: he then wins","**A third Explore Map in the Miner in place of his third Strip Mine**: he then wins"),
 ("minecraft-balance.notes.md or minecraft.notes.md, \"Mend","minecraft.notes.md, \"Mend"),
 ("with ten cards over-valued at random in each","with the worth of ten cards changed at random in each"),
])
sub('pokemon.md',[
 ("is taken for a picture that fills the card, and printed words show under its attacks.","is taken for a picture that fills the card, and is cut and laid out as one."),
 ("It plays thousands of matches in a minute,","Compiled it plays 2,000 matches in 40 seconds on one core,"),
])
for n in ('finance','minecraft','pokemon'):
    t=(D/f'{n}.md').read_text(); a,b=t.split('## B.')[0],t.split('## B.')[1].split('## C.')[0]
    print(n,a.count('\n- '),b.count('\n- '),[w for w in ('/home','~/','/tmp','user','machine 1') if w in a+b])
