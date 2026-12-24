p='~/wt/pokemon/frontend/src/table/play.tsx'
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
r('''    if (got.kind === 'move') {
      setAim(spot);
      make(got.move);''','''    if (got.kind === 'move' && hold?.source && laysOn(got.move.targets[0] ?? null)) { // a card of the question itself: it lies there until all is made
      lay(got.move.targets[0]);
      drop();
    } else if (got.kind === 'move') {
      setAim(spot);
      make(got.move);''')
r("  }, [moves, hold, nowhere, sole, make, unseen, el]);","  }, [moves, hold, nowhere, sole, make, unseen, el, lay, laysOn, drop]);")
r('''        laidAt.current = { id, at };
        lay(id);
      }''','''        laidAt.current = { id, at };
        lay(id);
        if (s.hold) drop();
      }''')
open(p,'w').write(s)
