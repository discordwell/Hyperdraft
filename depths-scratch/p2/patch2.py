s=open('core.py').read()
# flares by side
s=s.replace("or d in self.flares for d in range(5))","or any(f[0] == d for f in self.flares) for d in range(5))")
s=s.replace("self.flares = frozenset(); self.relight()","self.flares = frozenset(f for f in self.flares if f[1] != self.active); self.relight()")
# price
s=s.replace('''        p = max(1, b.depth - self.light) + self.sides[b.side].jam
        return p''','''        p = max(1, b.depth - self.light)
        for o in self.boats.values():
            if o.side == b.side:
                if "jam" in o.card.keys and o is not b: p += 1
            elif "echo" in o.card.keys: p -= 1
        return max(0, p)''')
# quick, quiet, mite
s=s.replace('if b.side != me or b.card.kind != BOAT or b.fresh: continue','if b.side != me or b.card.kind != BOAT or (b.fresh and "quick" not in b.card.keys): continue')
s=s.replace("            if not (b.moved and R.one_move):","            if not b.fresh and not (b.moved and R.one_move):")
s=s.replace('((lo <= b.depth <= hi) or not R.path)]','((lo <= b.depth <= hi) or not R.path or "tether" in b.card.keys)] if not self.sides[self.active].free else []')
s=s.replace('''        if not was:
            self.log("found", b.side, b.card.name, b.depth)
            f = b.card.on.get("found")
            if f: f(self, b)
''','''        if not was:
            self.log("found", b.side, b.card.name, b.depth)
            f = b.card.on.get("found")
            if f: f(self, b)
            for o in list(self.boats.values()):
                if o.side != b.side and b.id in self.boats:
                    f = o.card.on.get("finds")
                    if f: f(self, o, b)
''')
s=s.replace('''        if b.id in self.boats:
            f = b.card.on.get("dive" if d > 0 else "rise")
            if f: f(self, b)
''','''        if b.id in self.boats:
            f = b.card.on.get("dive" if d > 0 else "rise")
            if f:
                for _ in range(1 + (d > 0) * sum("twice" in x.keys for x in self.sides[b.side].standing)): f(self, b)
''')
s=s.replace('''    def hide(self, b): b.found = False''','''    def hide(self, b, forget=False):
        b.found = False
        if forget and not self.lit(b.depth): b.known = False
    def reload(self, b): b.loaded = True
    def fix(self, target, n):
        if target[0] == "f": p = self.sides[int(target[1])]; p.hull = min(R.hull, p.hull + n)
        elif target in self.boats: b = self.boats[target]; b.damage = max(0, b.damage - n)''')
s=s.replace('''        if aim == "depth": return list(range(5))''','''        if aim == "depth": return list(range(5))
        if aim == "mend": return (["f%d" % side] if self.sides[side].hull < R.hull else []) + [b.id for b in self.boats.values() if b.side == side and b.damage]
        if aim == "spent": return [b.id for b in self.boats.values() if b.side == side and not b.loaded and b.card.kind == BOAT]
        if aim == "crush": return [b.id for b in self.boats.values() if b.side == side and b.depth == 4 and b.card.kind == BOAT]
        if aim == "own+seen": return [(a.id, b.id) for a in self.boats.values() if a.side == side and a.card.kind == BOAT for b in self.boats.values() if b.side != side and self.seen(b)]''')
s=s.replace('''            if over > 0 and "ram"''','''            if a.id in self.boats and "slip" in a.card.keys: self.hide(a)
            if over > 0 and "ram"''')
s=s.replace('''        a = self.boats[sh]; me = a.side
        if guard is None and''','''        a = self.boats[sh]; me = a.side
        if "oneshot" in a.card.keys: self.sink(a)
        if guard is None and''')
s=s.replace('''        self.hurt(t, n); self.hurt(a, back)
''','''        f = a.card.on.get("hit")
        self.hurt(t, n); self.hurt(a, back)
''')
open('core.py','w').write(s)
