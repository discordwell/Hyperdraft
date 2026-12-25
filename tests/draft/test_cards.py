"""The cards of the draft: each does what it prints, and what a match showed that one did not."""
from __future__ import annotations

import random

import pytest

from src.cards.cube import BENCH, CUBE
from src.engine import draft_core as D
from tests.draft.scene import Scene
from tests.magic_printed import Seen, Snapshot, missing, never_shown, thing

ZONES = {"bf": "battlefield", "lib": "library", "grave": "graveyard"}
MINE = ["Soul Warden", "Healer's Hawk", "Vorstclaw", "Alloy Myr", "Changeling Outcast", "Elvish Visionary", "Ravenous Baloth", "Typhoid Rats+1", "Mogg Fanatic"]
THEIRS = ["Vorstclaw", "Penumbra Spider", "Ornithopter", "Bonesplitter", "Impact Tremors", "Llanowar Elves"]


def seen(g: D.Game) -> Seen:
    return Seen(Snapshot(dict(enumerate(g.life)), {0: len(g.hand[0]), 1: len(g.hand[1])},
                         {i: thing(ZONES.get(o.zone, o.zone), o.owner, o.dmg, {"+1/+1": o.plus}) for i, o in g.obj.items()}),
                {i: (v.p, v.t, v.kw) for i, v in D.view(g).items()}, {i: g.obj[i].stamp for i in g.bf})


def play(name: str, seed: int) -> list[tuple[Seen, Seen]]:
    """Both sides move by chance for some thirty moves, who holds the card mostly with it; the steps in which it did something."""
    dice, card = random.Random(seed), D.card_named(name)
    where = dice.choice(["hand", "hand", "mine", "grave"] if "Instant" not in card.types and "Sorcery" not in card.types else ["hand", "hand", "hand", "grave"])
    colours = [c for c in "WUBRG" if any(c in pip for cost in [card.cost, *(act.cost for act in card.acts)] for pip in cost.pips)]
    side = {"hand": ["Lightning Bolt", "Gravedigger", "Island", "Raise the Alarm", "Doom Blade"], "mine": dice.sample(MINE, 6),
            "grave": ["Elvish Visionary", "Lightning Bolt", "Forest", "Ornithopter", "Soul Warden"]}
    side[where] = [name, *side[where]]
    s = Scene(**side, theirs=dice.sample(THEIRS, 5), their_hand=["Mogg Fanatic", "Lightning Bolt", "Island"], their_grave=["Alloy Myr", "Forest"],
              library=dice.choice([["Forest", "Bottle Gnomes", "Lightning Bolt", "Mountain"], ["Bottle Gnomes", "Ornithopter", "Forest", "Forest"]]),
              colours="".join(colours) + "RBW", lands=16, their_lands=4, life=dice.choice([20, 30]))
    g, out = s.g, []
    me = next(i for i, o in g.obj.items() if o.card.name == name and o.owner == 0)
    for _ in range(30):
        if g.ask is None:
            break
        moves = D.moves(g)
        own = [m for m in moves if len(m) > 1 and (m[1] == me or m[0] == "attack" and me in m[1])]
        if g.ask.seat == 0 or g.ask.kind not in ("main", "respond"):
            move = dice.choice(own) if own and dice.random() < .8 else dice.choice(moves) if dice.random() < .6 else moves[0]
        else:
            move = D.PASS if dice.random() < .7 else dice.choice(moves)
        g.log, was, asks = [], D.clone(g.ask.resume[0] if g.ask.resume else g), g.ask.source == me     # a question on the way is no step of its own
        D.apply(g, move)
        if asks or any(note[0] in ("resolve", "ability", "cast", "enters", "leaves", "attack", "trigger") and me in str(note) for note in g.log or ()):
            out.append((seen(was), seen(g)))
    return out


# As printed, 2026-12-22: 286 cards read line by line, and 22 did something else in a match.
@pytest.mark.parametrize("part", range(4))
def test_a_card_does_what_it_prints(part):
    assert never_shown([*CUBE, *BENCH][part::4], lambda name: D.card_named(name).text.replace("Exile that token at end of combat.", ""), play, 60) == []
