p='$LEAD/reports/polish/yugioh.md'; t=open(p).read()
t=t[:t.index("12. Phone")]+"""12. [08:20, f78bc38a8487] Seen on the phone, on fast pace, with reduced motion. At the end the light goes over the side that stands and the page comes out 0.7 s sooner. Your hand sinks away when you are asked. The flood has a crest; a cloud's shadow goes over the court.
13. far-play, fps, the phone's question.
"""
open(p,'w').write(t)
