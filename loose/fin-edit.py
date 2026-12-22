import re,sys
def sub(path, pairs):
    s=open(path).read()
    for a,b in pairs:
        assert s.count(a)==1,(path,s.count(a),a[:60])
        s=s.replace(a,b)
    open(path,'w').write(s)
sub('src/engine/finance_core.py',[('''def ready_again(f: Floor, p: Piece) -> None:''','''def reckon(f: Floor, seat: int) -> tuple[int, int]:
    """What the Rate takes from ``seat`` when its turn ends (the one running, or its next), and the Capital it has then, if
    nobody does anything more. By the same code that ends a turn; an attack that is lined up is left out (``forecast``)."""
    if f.winner is not None or f.phase == "deal":
        return 0, f.seats[seat].capital
    g = f.copy()
    g.quiet, g.ask, g.phase, g.sent, g.blocks = True, None, "main", [], {}
    s = g.seats[seat]
    while g.winner is None:
        last, paid = g.active == seat, s.paid
        _finish(g)
        if last:
            return s.paid - paid, s.capital
    return 0, s.capital


def ready_again(f: Floor, p: Piece) -> None:''')])
sub('src/ai/finance/port.py',[('''    bill = f.rate(seat) * f.seats[seat].debt
''','''    bill, _ = C.reckon(f, seat)
''')])
sub('src/table/games/finance.py',[
('''        def side(i: int) -> dict[str, Any]:
            s, own = f.seats[i], i == me
            debt, day = s.debt, f.bill_day(i)
            rate = f.rate(i, day)
            return {"id": SEATS[i], "capital": max(0, s.capital), "cash": s.cash, "cash_each_turn": s.cash_most,
                    "cash_next_turn": min(C.CASH_MOST, s.cash_most + 1),
                    "debt": debt, "rate": rate, "bill": debt * rate, "bill_day": day + 1, "capital_after_bill": s.capital - debt * rate,
''','''        def side(i: int) -> dict[str, Any]:
            s, own = f.seats[i], i == me
            return {"id": SEATS[i], "cash": s.cash, "cash_each_turn": s.cash_most,
                    "cash_next_turn": min(C.CASH_MOST, s.cash_most + 1), **self._purse(f, i),
'''),
('''                "goes_first": who[f.first], "tape": [self._day(f, d, me) for d in range(f.day, f.day + C.TAPE_SHOWN)],
''','''                "goes_first": who[f.first], "tape": self._tape(f, me),
'''),
('''    @staticmethod
    def _day(f: Floor, day: int, me: int) -> dict[str, Any]:
        """A day of the tape: its Rate, and what each side would pay on it with the floor as it stands (None: it has
        paid that day already)."""
        yours, theirs = (f.rate(i, day) if day >= f.bill_day(i) else None for i in (me, 1 - me))
        return {"day": day + 1, "rate": f.tape[day], "your_rate": yours, "their_rate": theirs}

    @staticmethod
    def _attack(f: Floor, me: int) -> dict[str, Any] | None:
        """The attack lined up or being blocked, and how it ends as it stands (no face-down order springing)."""
''','''    @staticmethod
    def _purse(f: Floor, i: int) -> dict[str, Any]:
        """A side's Capital, and what its next bill does to it if nobody does anything more: played on a copy."""
        day = f.bill_day(i)
        bill, after = C.reckon(f, i)
        return {"capital": max(0, f.seats[i].capital), "debt": f.seats[i].debt, "rate": f.rate(i, day), "bill": bill,
                "bill_day": day + 1, "capital_after_bill": after}

    @staticmethod
    def _tape(f: Floor, me: int) -> list[dict[str, Any]]:
        """The days shown: the Rate of each, and each side's own Rate and bill on it with the floor as it stands (None: it
        has paid that day already)."""
        def pays(i: int, day: int) -> tuple[int | None, int | None]:
            if day < f.bill_day(i):
                return None, None
            rate = f.rate(i, day)
            stays = sum(p.debt for p in f.seats[i].floor if C.ONE_DAY not in p.words)
            return rate, C.reckon(f, i)[0] if day == f.bill_day(i) else rate * stays

        days = []
        for day in range(f.day, f.day + C.TAPE_SHOWN):
            (yours, you), (theirs, they) = pays(me, day), pays(1 - me, day)
            days.append({"day": day + 1, "rate": f.tape[day], "your_rate": yours, "their_rate": theirs, "your_bill": you, "their_bill": they})
        return days

    def _attack(self, f: Floor, me: int) -> dict[str, Any] | None:
        """The attack lined up or being blocked, and both sides as it leaves them if it stands so (no face-down order
        springing)."""
'''),
('''                "as_it_stands": {"your_capital": end.seats[me].capital, "their_capital": end.seats[1 - me].capital,
                                 "die": [p.id for p in f.traders() if p.id not in alive]}}
''','''                "as_it_stands": {"you": self._purse(end, me), "foe": self._purse(end, 1 - me), "tape": self._tape(end, me),
                                 "die": [p.id for p in f.traders() if p.id not in alive]}}
'''),
('''            if isinstance(end, dict) and "your_capital" in end:
                dead = ", ".join(called(c) for c in listed(end["die"])) or "nobody"
                lines.append(f"As it stands you end at {value(end['your_capital'])} Capital, they at "
                             f"{value(end['their_capital'])}, and {dead} dies.")
''','''            if isinstance(end, dict) and "die" in end:
                dead = ", ".join(called(c) for c in listed(end["die"])) or "nobody"
                then = [f"{value(end[k]['capital'])} Capital ({value(end[k]['capital_after_bill'])} after the next bill of "
                        f"{value(end[k]['bill'])})" for k in ("you", "foe")]
                lines.append(f"As it stands you end at {then[0]}, they at {then[1]}, and {dead} dies.")
'''),
])
