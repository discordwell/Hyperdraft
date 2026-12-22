p='src/ai/depths/win.py'; s=open(p).read()
def r(a,b):
    global s
    assert a in s, a; s=s.replace(a,b)
r('''    sight = seen or side.sonar >= sea.price(flag) or any([name in hand for name in SHOWS_IT])
''','''    jammers = len([b for b in sea.boats.values() if b.side != me and "jammer" in b.card.keys])  # they may be sunk first
    sight = seen or side.sonar >= sea.price(flag) - jammers or any([name in hand for name in SHOWS_IT])
''')
r('''    order, blow, dark = hand.count("Dive Order"), hand.count("Emergency Blow"), "Whisper Below" in hand
''','''    order, blow, dark = hand.count("Dive Order"), hand.count("Emergency Blow"), "Whisper Below" in hand
    loads = hand.count("Quick Reload") + blow
''')
r('''            kills += times * (len(sea.boats) - len(boats))
''','''            kills += (times + loads) * (len(sea.boats) - len(boats))
''')
r("shots += [again] * (hand.count(\"Quick Reload\") + blow)","shots += [again] * loads")
open(p,'w').write(s)
