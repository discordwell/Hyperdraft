def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a[:70],s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
edit('src/engine/yugioh_core.py',[('GUESS_COST = 1000\n','GUESS_COST = 1500\n'),
 ('''    if not d.flag("guessed", seat):
        out += [("guess", b.id, (what,)) for b in d.back[1 - seat] if b is not None and not b.up and b.id not in d.known
                and any(kind in GUESSES for kind, _ in b.seen) for what in GUESSES]
''','''    if not d.flag("guessed", seat):
        out += [("guess", cid, (what,)) for cid in guessable(d, 1 - seat) for what in GUESSES]
'''),
 ('''def guessed_right(''','''def guessable(d: Duel, seat: int) -> list[str]:
    """The face-down cards of ``seat`` that have let an attack or a summon pass, so that the other side may guess at them."""
    return [b.id for b in d.back[seat] if b is not None and not b.up and b.id not in d.known
            and any(kind in GUESSES for kind, _ in b.seen)]


def guessed_right('''),
])
edit('src/table/games/yugioh.py',[('''                "asks": self._asks(d, me, face),''','''                "guess": {"at": Y.guessable(d, foe), "cost": Y.GUESS_COST, "done": you["guessed"]},
                "asks": self._asks(d, me, face),'''),
 ('''    out.append("Cards of theirs not seen yet: "''','''    if b["active"] == "you" and (at := _known(_known(b.get("guess"), dict).get("at"), list)) and b["guess"].get("done") is not True:
        out.append(f"You may guess at {', '.join('[' + telling.short(c) + ']' for c in at if isinstance(c, str))}: wrong costs "
                   f"{say(b['guess']['cost'])}")
    out.append("Cards of theirs not seen yet: "'''),
])
edit('src/ai/yugioh/bot.py',[('HARD = Mind(tries=600, ahead=4)','HARD = Mind(tries=1200, ahead=2)')])
edit('docs/cards/yugioh.md',[('Wrong: you lose 1000 and it stays hidden.','Wrong: you lose 1500 and it stays hidden.'),
 ('''that it may now be guessed at. (`cards[id].live`, `let_pass`; the `guess` moves name it as their source and the three answers as `modes`)''','''that it may now be guessed at, for how much. (`cards[id].live`, `let_pass`, `guess.at`, `guess.cost`; the `guess` moves have the card as their source and the three answers as `modes`)''')])
edit('src/table/guides/yugioh/game.md',[('wrong costs you 1000.','wrong costs you 1500.'),('Below 2000 life do not.','Below 3000 life do not.')])
edit('tests/test_yugioh_core_rules.py',[('and the guess costs 1000. Once a turn.','and the guess costs life. Once a turn.')])
