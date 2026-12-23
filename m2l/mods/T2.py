swap("horrors", "The Old Watcher", "Lost Soul", 2)
swap("horrors", "Herobrine", "The Man from the Fog", 1)
C.CARDS["Lost Soul"] = dataclasses.replace(C.CARDS["Lost Soul"], gone=lambda w, m: C.draw(w, m.owner))
B.HELD["Lost Soul"] = 0.7
B.retune()
