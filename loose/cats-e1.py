import re
def edit(f, pairs):
    t=open(f,encoding='utf-8').read()
    for a,b in pairs:
        assert t.count(a)==1,(f,t.count(a),a[:90]); t=t.replace(a,b)
    open(f,'w',encoding='utf-8').write(t)
edit('src/engine/cat_house.py',[
('''    brings = None  # brings(h, trick, side): it won, and both cats have lain down
''','''    brings = None  # brings(h, trick, side) -> the cat that came along or None: it won, and both cats have lain down
'''),
('''    lands = None  # lands(h, side, place, cat): it has just lain down there
''','''    lands = None  # lands(h, side, place, cat): it lay down there, though another may have sent it on since
'''),
('''    def visit(self, side: int, place: int) -> None:
        """The next cat of the side's library lies down there."""
        if self.library[side]:
            cat = self.library[side].pop(0)
            self.lay(cat, side, place)
            self.tell("visits", cat=cat, side=side, place=place)
''','''    def visit(self, side: int, place: int) -> Optional[int]:
        """The next cat of the side's library lies down there."""
        if not self.library[side]:
            return None
        cat = self.library[side].pop(0)
        self.lay(cat, side, place)
        self.tell("visits", cat=cat, side=side, place=place)
        return cat
'''),
('''        lain.append((other, op, o_quiet, at))
''','''        if not o_quiet:
            lain.append((other, at))
'''),
('''        lain.append((best, bp, b_quiet, at))
    if bp.brings is not None and not b_quiet:
        bp.brings(h, t, winner)
    for cat, power, still, (side, where) in lain:
        if power.lands is not None and not still and cat in h.lie[side][where]:
            power.lands(h, side, where, cat)
''','''        if not b_quiet:
            lain.append((best, at))
    if bp.brings is not None and not b_quiet:
        friend = bp.brings(h, t, winner)
        if friend is not None:
            lain.append((friend, (winner, place)))
    for cat, (side, where) in lain:  # whoever lay down does what it does then, wherever the one before has sent it
        lands = h.cats[cat].power.lands
        if lands is not None:
            lands(h, side, where, cat)
'''),
])
edit('src/cards/cats/house.py',[
('''        h.visit(side, t.place)
''','''        return h.visit(side, t.place)
'''),
('''BREED_TEXT = {''','''BREED_SHORT = {  # the same in a few words, for the label of a cat that fights
    SLEEK: f"Leads: {SLEEK_LEADS} better",
    FLUFFY: "Loses: stays with its owner",
    SCRAPPY: "Leads: the smaller number wins",
    SNEAKY: "Leads under a blanket",
}
BREED_TEXT = {'''),
('''offers = ("Send them to their bowl", "Take them home")''','''offers = ("Send {both} to their bowl", "Take them home")'''),
])
