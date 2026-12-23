def edit(p,pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
    open(p,'w').write(s)
edit('Blows.tsx',[
("""It is there after `ms`. */""","""It is there after `ms`; where nothing may move it only shows there. */"""),
("""    fly(box, it, [
      { translate: from, scale: String(as), rotate""","""    fly(box, it, still() ? [{ translate: to, opacity: 0 }, { translate: to, opacity: 1, offset: 0.2 }, { translate: to, opacity: 1, offset: 0.75 }, { translate: to, opacity: 0 }] : [
      { translate: from, scale: String(as), rotate"""),
("""    if (still() || !draw || typeof""","""    if (!draw || typeof"""),
("""      const card = outOfCard(draw,""","""      const card = still() ? undefined : outOfCard(draw,"""),
])
