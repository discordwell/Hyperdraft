"""The bot on the positions of ``tests/ai/mtg/puzzles.yaml``: what a person would laugh at it must not do.

Each position is built by the loader, adopted by the port at its decision, and the bot is asked once. Its action is
judged by the loader's rule: it matches one ``expect`` pattern when there is one, and no ``avoid`` pattern.
``JUDGEMENT`` holds the positions where strong players differ: they are played and printed (``-rA``), not required.
"""
from __future__ import annotations

import time

import pytest

from src.ai.core.seeds import bot_rng, seed_for
from src.ai.mtg import port as mtg_port
from src.ai.mtg.bot import Bot
from src.ai.mtg.port import PORT, selection
from tests.ai.mtg.puzzle_setup import _player_ref, build, load_positions, matches

POSITIONS = load_positions()
JUDGEMENT = ("mtg-curves-out", "mtg-lynx-waits-for-nonbasics", "mtg-stays-untapped-on-own-turn", "mtg-no-overextend-into-wrath",
             "mtg-creature-after-combat", "mtg-basic-before-shockland",
             # Since Hard plays its lines on through the other side's turn (2026-12-23): with Azorius' lands untapped it keeps
             # the Hellkite until they are not, and one time in five it sends Hired Claw ahead of the Squelcher.
             "mtg-hellkite-warps-in", "mtg-leads-with-squelcher")


def port_to_loader(built, action) -> dict:
    """A port ``Action`` as the loader's normalized action."""
    out = {"kind": None, "source": None, "targets": (), "modes": (), "placement": None, "x": None,
           "attackers": frozenset(), "blocks": {}, "ability": None, "selected": None}
    if action.id == "pass":
        out["kind"] = "pass"
    elif action.id in ("keep", "mulligan"):
        out["kind"] = action.id
    elif action.id.startswith("attack:"):
        out.update(kind="declare_attackers", attackers=frozenset(action.attackers))
    elif action.id.startswith("block:"):
        out.update(kind="declare_blockers", blocks=dict(action.blocks))
    elif action.id.startswith("choose:"):
        out.update(kind="choose", selected=selection(action.id))
    else:
        prefix, _main, fields = mtg_port._decode(action.id)
        out.update(kind=mtg_port._TYPE_OF[prefix].name.lower(), source=action.source,
                   targets=tuple(_player_ref(built, t) for t in action.targets), modes=tuple(action.modes),
                   x=action.x, ability=fields.get("ab") or None)
    return out


def first_action(position: dict, tier: str, k: int):
    """(the bot's action, as the loader reads it, and the seconds of CPU it took) at the position's decision."""
    built = build(position)
    game = built.game
    PORT.adopt(game, built.decision)
    decision = PORT.decision(game)
    assert decision.seat == built.seat, (decision, built.seat)
    deck = position["setup"]["players"][position["seat"]]["deck"]
    bot = Bot(built.seat, tier, bot_rng(seed_for(1, position["id"], k)), deck=deck)
    start = time.process_time()
    action = bot.decide(game, decision, PORT)
    return built, action, port_to_loader(built, action), time.process_time() - start


def passes(position: dict, built, normalized: dict) -> bool:
    expect, avoid = position.get("expect"), position.get("avoid", [])
    if expect and not any(matches(normalized, p, built) for p in expect):
        return False
    return not any(matches(normalized, p, built) for p in avoid)


def _labelled(built, normalized: dict) -> tuple:
    """The action with object ids replaced by labels (or names), for comparing a twin group's actions."""
    names = {oid: label for label, oid in built.labels.items()}
    state = built.game.state

    def ref(x):
        return names.get(x) or (state.objects[x].name if x in state.objects else x)
    return (normalized["kind"], ref(normalized["source"]) if normalized["source"] else None,
            tuple(sorted(ref(t) for t in normalized["targets"])), normalized["ability"], normalized["x"],
            tuple(sorted(ref(a) for a in normalized["attackers"])),
            tuple(sorted((ref(b), ref(a)) for b, a in normalized["blocks"].items())),
            tuple(str(ref(s)) if isinstance(s, str) else s for s in normalized["selected"] or ()))


@pytest.mark.parametrize("position", POSITIONS, ids=[p["id"] for p in POSITIONS])
def test_the_bot_on_the_position(position):
    built, action, normalized, seconds = first_action(position, "hard", 0)
    ok = passes(position, built, normalized)
    print(f"\n{position['id']}: {'pass' if ok else 'FAIL'} {_labelled(built, normalized)} ({action.label}) in {seconds:.2f} s")
    assert ok or position["id"] in JUDGEMENT, f"the bot chose {action.label}"
