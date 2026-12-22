import re, pathlib
def sub(path, *pairs):
    p = pathlib.Path(path); s = p.read_text()
    for a, b in pairs:
        assert s.count(a) >= 1, (path, a)
        s = s.replace(a, b)
    p.write_text(s)
W = "src/cards/minecraft/world.py"
sub(W,
 ('text="Each morning you and your mobs heal {n}.", n=2, morning=_harvest', 'text="When your turn begins, you and your mobs heal {n}.", n=2, turn_begins=_harvest'),
 ('text="Each morning you draw a card.", morning=lambda', 'text="When your turn begins, you draw a card.", turn_begins=lambda'),
 ('text="Each evening it hits every enemy mob in its lane, and in that column of your base, for {n}.", n=2, evening=_tower', 'text="When your turn ends, it hits every enemy mob in its lane, and in that column of your base, for {n}.", n=2, turn_ends=_tower'),
 ('text="Each evening a {Zombie Child} comes onto a dark square in that column of the other base, or else into its lane, if that is dark.", evening=_spawner', 'text="When your turn ends, a {Zombie Child} comes onto a dark square in that column of the other base, or else into its lane, if that is dark.", turn_ends=_spawner'),
 ('"Each evening, for each mob of yours inside the other base, you take 1 of what the other player has most of.", evening=_loot', '"When your turn ends, for each mob of yours inside the other base, you take 1 of what the other player has most of.", turn_ends=_loot'),
 ('"Each evening it burns the first thing', '"When your turn ends, it burns the first thing'),
 ('n=2, evening=_burn_down', 'n=2, turn_ends=_burn_down'),
 ('"Each morning you lose {n} health.", n=1,\n     morning=lambda', '"When your turn begins, you lose {n} health.", n=1,\n     turn_begins=lambda'),
 ('text="Each morning you lose {n} health and get 1 of every material you have none of.", n=2, morning=_arena', 'text="When your turn begins, you lose {n} health and get 1 of every material you have none of.", n=2, turn_begins=_arena'),
 ("``{Zombie Child}`` is that token with its attack and health. A hook changes the world only through the core's helpers.\n",
  "``{Zombie Child}`` is that token with its attack and health. A hook changes the world only through the core's helpers.\n\n"
  "Asked for, 2026-12-22: what hangs on a turn says \"When your turn begins\" or \"When your turn ends\", never a word of the day.\n"
  "Those (\"at daybreak\", \"night\") are for what hangs on the sun and the moon.\n"),
)
C = "src/engine/minecraft_core.py"
sub(C,
 ("    morning: Optional[Callable] = None  # (w, m) your turn begins\n    evening: Optional[Callable] = None  # (w, m) your turn ends\n",
  "    turn_begins: Optional[Callable] = None  # (w, m) your turn begins\n    turn_ends: Optional[Callable] = None  # (w, m) your turn ends\n"),
 ("m.card.evening and", "m.card.turn_ends and"), ("m.card.evening(w, m)", "m.card.turn_ends(w, m)"),
 ("m.card.morning and", "m.card.turn_begins and"), ("m.card.morning(w, m)", "m.card.turn_begins(w, m)"))
sub("src/ai/minecraft/bot.py", ("if spec.evening:", "if spec.turn_ends:"))
sub("src/wiki/minecraft.py",
 ('        ("When do things happen that say “each morning”?", "When your turn begins. “Each evening” is when it ends."),\n', ''),
 ('"Does it leave in the morning?"', '"Does it leave at daybreak?"'))
G = "src/table/guides/minecraft/"
sub(G + "compleated.md",
 ("gives one of every material you have none of, each morning, for 2 health. So spend down to nothing before the morning: the turn", "gives one of every material you have none of when your turn begins, for 2 health. So spend down to nothing before you end your turn: the turn"),
 ("Carnophage takes 1 health a morning and an Arena 2.", "Carnophage takes 1 health a turn and an Arena 2."))
sub(G + "builder.md", ("hits everything of theirs in its lane and in that column of your base, every evening.", "hits everything of theirs in its lane and in that column of your base when your turn ends."))
sub(G + "raider.md", ("takes one material each evening for every mob you have in their base.", "takes one material when your turn ends for every mob you have in their base."),
 ("brings a child every evening. At night", "brings a child whenever your turn ends. At night"))
sub(G + "game.md", ("A torch lights its lane for both sides, or its base square and those beside it.", "A torch lights its lane for both sides, or its base square and those beside it. One strike, yours or a mob's, puts it out; in a lane, once no guard is awake there."))
sub("docs/cards/minecraft.md", ("buildings that pay every morning;", "buildings that pay every turn;"))
P = "src/ai/minecraft/port.py"
sub(P,
 ("""            out.append(Action(f"no:{cid}", f"Play {spec.name}", "play", source=cid, disabled_reason=why_not(w, seat, spec)))
""", """            why, torches = why_not(w, seat, spec)
            out.append(Action(f"no:{cid}", f"Play {spec.name}", "play", source=cid, targets=torches, disabled_reason=why))
"""),
 ("""| ``end``     |                                |                                                                 |

``sq`` and ``foe`` are as the mover sees them.
""", """| ``end``     |                                |                                                                 |

``sq`` and ``foe`` are as the mover sees them. A monster refused for the light of torches names them as its ``targets``.
"""),
 ('''def why_not(w: C.World, seat: int, spec: C.Card) -> str:
    """Why this card cannot be played now."""
    s = w.seats[seat]
''', '''def why_not(w: C.World, seat: int, spec: C.Card) -> tuple[str, tuple[str, ...]]:
    """Why this card cannot be played now, and the torches (``torch0..2``) that alone keep it out."""
    s = w.seats[seat]
    if spec.kind == C.MONSTER and C.affords(s, spec.cost):
        torches = [n for n in range(3) if C.torchlit(w, n) and C.room(w, seat, n)]
        if torches:
            guarded = not any("torch" in C.lane_targets(w, seat, n) for n in torches)
            how = "Their guard keeps you from the torch" if guarded else f"One strike puts {'a' if torches[1:] else 'the'} torch out"
            return f"Monsters need the dark. {how}", tuple(f"torch{n}" for n in torches)
    return _why_not(s, spec), ()


def _why_not(s: C.Seat, spec: C.Card) -> str:
'''))
sub(C, ('''def lit_for_folk(''', '''def torchlit(w: World, lane: int) -> bool:
    """Whether only its torch keeps this lane from the dark."""
    return w.torch[lane] and w.turn >= w.fog and (lane == CAVE or night(w))


def lit_for_folk('''))
