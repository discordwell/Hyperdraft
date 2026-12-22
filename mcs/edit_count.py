p='/tmp/mcs/count.py'; s=open(p).read()
i=s.index("LOOK, SHORT"); j=s.index("def look(x)")
s=s[:i]+'''LOOK = 100000
def win(w, seat, room=LOOK):
    """Does ``seat``, to move, win this turn for sure by what it sees? (line, tried, all seen, hope)"""
    st = O.blind(w, seat)
    return (*O.sure(st, seat, room), round(O.hope(st, seat), 2))
def holds(st, seat, line):
    """Whether this very line wins from here too."""
    c = st.copy()
    for a in line:
        if a not in C.legal(c): return False
        C.apply(c, a)
        if c.over is not None: return c.over == seat
    return False
def escapes(w, seat, kill, was, most=300, wide=60):
    """Another way to play this turn after which no win in plain sight is found. (line, how many were looked at, all seen).
    ``kill``: how they win as it was played; ``was``: the key of that end, which is no way out by itself."""
    st = O.blind(w, seat); foe = 1 - seat
    n, met, kills = 0, {was}, [kill]
    for v, line, end in B._lines(st, seat, wide, lambda: 0.0):
        c = end.copy(); C.apply(c, ("end",))
        if c.over == seat: return line, n, True
        if c.over is not None: continue
        k = O.key(c)
        if k in met or any(a[0] == "play" and a[1][0] == "?" for a in line): continue
        met.add(k); n += 1
        if n > most: break
        b = O.blind(c, foe)
        if any(holds(b, foe, x) for x in kills): continue
        x, _, full = O.sure(b, foe, 4000)
        if x is None and not full: x, _, full = O.sure(b, foe, LOOK)
        if x is None: return line, n, full
        kills.insert(0, x); kills = kills[:12]
    return None, n, True
'''+s[j:]
s=s.replace('l2, t2, f2, h2 = dead_end(after, me)','l2, t2, f2, h2 = win(after, 1 - me)')
s=s.replace('r["escape"], r["looked"] = escapes(w, me)','r["escape"], r["looked"], r["sound"] = escapes(w, me, l2, O.key(O.blind(after, 1 - me)))')
s=s.replace('"of them hope>=.8", sum(not r["sure"] and not r["full"] and r["hope"] >= .8 for r in rows))','"of the ends", sum(r.get("dfull") is False and not r["dead"] for r in rows))')
s=s.replace('"with a way out", len(e),','"with a way out", len(e), "of them sound", sum(r["sound"] for r in e), "| lost to it at once", sum(r["lost_next"] for r in e),')
open(p,'w').write(s)
