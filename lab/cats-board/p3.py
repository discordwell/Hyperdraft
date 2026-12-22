import os
p=os.path.expanduser('~/wt/cats/src/engine/cat_house.py'); t=open(p).read()
def sub(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a); t=t.replace(a,b)
sub('''    """The cats on the floor. ``winner`` and the rest are set once it is answered."""

    __slots__ = ("lead", "place", "answer", "winner", "best", "other", "numbers", "why")''','''    """The cats on the floor. ``winner`` and the rest are set once it is answered; ``parts``, what each number is made of,
    only while events are kept."""

    __slots__ = ("lead", "place", "answer", "winner", "best", "other", "numbers", "why", "parts")''')
sub("        self.numbers = self.why = None","        self.numbers = self.why = self.parts = None")
sub("        t.best, t.other, t.numbers, t.why = self.best, self.other, self.numbers, self.why\n","        t.best, t.other, t.numbers, t.why, t.parts = self.best, self.other, self.numbers, self.why, self.parts\n")
sub('''    if h.events is not None:
        h.tell("fight",''','''    if h.events is not None:
        t.parts = ([], [])
        number(h, t.lead, h.leader, t.place, True, t.answer, why=t.parts[0])
        number(h, t.answer, 1 - h.leader, t.place, False, t.lead, why=t.parts[1])
        h.tell("fight",''')
open(p,'w').write(t)
p=os.path.expanduser('~/wt/cats/src/table/games/cats.py'); t=open(p).read()
sub('''        parts: tuple[list, list] = ([], [])
        E.number(h, t.lead, h.leader, t.place, True, t.answer, why=parts[0])
        E.number(h, t.answer, 1 - h.leader, t.place, False, t.lead, why=parts[1])
        return out''','''        parts = t.parts or ([], [])
        return out''')
open(p,'w').write(t)
