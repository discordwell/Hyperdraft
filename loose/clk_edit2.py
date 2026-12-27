def edit(p, pairs):
    t=open(p).read()
    for a,b in pairs:
        assert t.count(a)==1,(p,t.count(a),a); t=t.replace(a,b)
    open(p,'w').write(t)
edit('src/table/games/clankers.py', [
('''                "workshop_if_they_all_strike_back": max(0, C.struck_back(s)) if s.active == i and s.phase == "main" else None}
''','''                "workshop_if_they_all_strike_back":
                    max(0, C.turn_ended(C.blow_back(s)).seats[i].life) if s.active == i and s.phase == "main" else None}
'''),
('''        """The rules' own log of the move, in order, sides as ``seat`` sees them. Two robots that trade hits are one beat,
        "clash", with what each lost and what went through."""
        out: list[dict[str, Any]] = []
        lane: Optional[dict[str, Any]] = None
''','''        """The rules' own log of the move, in order, sides as ``seat`` sees them. Two robots that trade hits are one beat,
        "clash", with what each lost and what went through. The parts one hit takes off a robot are one, and what is left of
        a card's hit and goes on into the workshop says so."""
        out: list[dict[str, Any]] = []
        lane: Optional[dict[str, Any]] = None
'''),
('''            else:
                lane = None
                out.append(told)
        return out
''','''            else:
                lane, last = None, out[-1] if out else {}
                if told["what"] == "off" == last.get("what") and told["robot"] == last["robot"]:
                    last["off"].append(told["part"])
                    continue
                if told["what"] == "off":
                    told["off"] = [told["part"]]
                elif told["what"] == "workshop" and last.get("what") == "hit" and told.get("by") and told["by"] == last.get("by"):
                    told["goes_on"] = True
                out.append(told)
        return out
'''),
('''    """The attack under way and what it does as the blocks stand now, fought out in a copy."""
    then = C.forecast(s)
''','''    """The attack under way and what it does as the blocks stand now, fought out in a copy."""
    then, hits = C.forecast(s), C.hits_for(s)
'''),
('''        lanes.append({"attacker": x, "blocker": b, "through": through.get(x, 0),
''','''        lanes.append({"attacker": x, "blocker": b, "through": through.get(x, 0),
                      "attacker_hits_for": hits.get(x), "blocker_hits_for": hits.get(b),
'''),
('''            "workshop_after": max(0, then.seats[1 - s.active].life), "ends_the_match": then.phase == "over"}
''','''            "workshop_after": max(0, then.seats[1 - s.active].life),
            "workshop_at_the_end_of_the_turn": max(0, C.turn_ended(then).seats[1 - s.active].life), "ends_the_match": then.phase == "over"}
'''),
('''whoever is ready then blocks, the workshop is at {back}")''','''whoever is ready then blocks, the workshop is at {back} when that turn ends")'''),
('''            against = f"blocked by {name(lane['blocker'])}" if lane["blocker"] else "not blocked"
''','''            against = f"blocked by {name(lane['blocker'])}{hitting(lane['blocker_hits_for'])}" if lane["blocker"] else "not blocked"
'''),
('''            out.append(f"  {name(lane['attacker'])}, {against}: {'; '.join(ends)}")
        out.append(f"  the workshop attacked is at {val(fight['workshop_after'])} after it")
''','''            out.append(f"  {name(lane['attacker'])}{hitting(lane['attacker_hits_for'])}, {against}: {'; '.join(ends)}")
        after, ended = fight["workshop_after"], fight["workshop_at_the_end_of_the_turn"]
        out.append(f"  the workshop attacked is at {val(after)} after it" + (
            f", and at {val(ended)} when the turn ends, by what the attacking side has standing now" if ended != after else ""))
'''),
('''    you, foe = board["you"], board["foe"]
    active = you if''','''    def hitting(n: Any) -> str:
        return "" if n is None else f", which hits for {val(n)}"

    you, foe = board["you"], board["foe"]
    active = you if'''),
])
edit('src/cards/clankers/CLAN/data/forge.py', [
('''    if pick in C.SEATS:
        C.hurt(s, 1 - i, n, r.card.name)
    else:
        C.hurt(s, 1 - i, C.strike(s, 1 - i, C.find(s, pick)[1], n, (i, r)), r.card.name)
''','''    if pick not in C.SEATS:
        n = C.strike(s, 1 - i, C.find(s, pick)[1], n, (i, r))
    C.hurt(s, 1 - i, n, r.card.name, r.id)
'''),
('''"A robot of yours hits a robot or the workshop with all its power. Nothing hits back.",''','''"A robot of yours hits a robot or the workshop with all its power. What is left goes on into the "
            "workshop. Nothing hits back.",'''),
])
edit('src/wiki/clankers.py', [
('''"Nothing. Only what is left of an attack does."''','''"Nothing, unless the card says so. Big Swing does."'''),
])
