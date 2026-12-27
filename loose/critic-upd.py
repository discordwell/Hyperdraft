p='$LEAD/reports/polish/critic.md'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
r("## The games\nWritten game by game while I watched, the worst first.\n","""## The games
Written game by game while I watched, the worst first. At 10:08 I filmed seven of them again on 8a44ea5237 (runs 23-100436, 23-100812, 23-100814); what I found mended there is marked **mended**, the rest stands as written. What landed after that commit I have not seen.
""")
r("2. **Shock: the bat dies before the fire has left your hand.**","2. **Mended** (S/nm3.jpg: the card stays where it was let go, burns, and the bat unravels under it). **Shock: the bat dies before the fire has left your hand.**")
r("1. **What you hold vanishes from your hand.**","1. **Mended** (S/nf1.jpg: the cactus hangs in colour on the pointer and is hung up from there). **What you hold vanishes from your hand.**")
r("3. **The match begins behind the door.**","3. **Mended for the most part** (S/ns1.jpg: the moves are told when the house stands; the first card of theirs still comes over the first cell at once). **The match begins behind the door.**")
r("Writ","Writ") if False else None
open(p,'w').write(s)
