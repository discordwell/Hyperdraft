from pathlib import Path
t = Path("~/wt/h-scp/tests/table/test_scp_promises.py")
s = t.read_text()
mark = "# 23: The Burning Elevator named the hidden door it wrecked, and Undo gave"
new = '''def differs(shown, is_, path="") -> list[str]:
    """Where a preview says something else than what is, leaving out what it calls unsure."""
    if shown == {"unsure": True}:
        return []
    if isinstance(shown, dict) and isinstance(is_, dict):
        return [d for key in shown for d in (differs(shown[key], is_[key], f"{path}.{key}") if key in is_ else [f"{path}.{key} is gone"])]
    if isinstance(shown, list) and isinstance(is_, list) and len(shown) == len(is_):
        return [d for i, v in enumerate(shown) for d in differs(v, is_[i], f"{path}.{i}")]
    return [] if shown == is_ else [f"{path}: {shown} is {is_}"]


# 28: with The Broken Curfew over a closed curtain the page said "2 points", and before a break-in which card would burn: three deals of what is hidden had
# agreed by chance, and a guess stood there as a fact.
def test_what_a_preview_calls_sure_is_so():
    wrong, met = [], 0
    for seed in range(12):
        guards, thieves = PAIRS[seed * 5 % 16]
        match, rng = Match("0" * 16, Setup("scp", (thieves, guards), 0, "regular", seed)), random.Random(seed)
        while match.ended is None:
            if match.now.mover != "thieves":
                match.act(PORT.action(match.now.game.site, quick.pick(match.now.game.site, rng)).id, match.now.mover)
                continue
            moves = [a for a in match.legal("thieves") if not a.disabled_reason]
            for a in moves:
                if a.chance and rng.random() < .3:
                    shown = match.preview(a.id, "thieves")["board"]
                    world = match.now.game.copied()
                    assert HAND.apply(world, a).ok
                    wrong += [(seed, a.label, d) for d in differs(shown["you"], GAME.board(world, "thieves")["you"])]
                    met += 1
            match.act(rng.choice(moves).id, "thieves")
    assert met > 200 and wrong == []


'''
assert s.count(mark) == 1
s = s.replace(mark, new + mark)
s = s.replace("from src.table.games.scp import GAME, across\n", "from src.table.game import Setup\nfrom src.table.games.scp import GAME, across\nfrom src.table.match import Match\n")
t.write_text(s)
