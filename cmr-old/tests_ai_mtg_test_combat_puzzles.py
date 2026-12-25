"""Combat puzzles with known answers (MTG-10 step 7), answered by the combat solver.

Fifteen pure snapshots, each with its answer, why, and its source (a line of the MTG
notes or a rule). Each answer is the only right one: every puzzle is also asked under
two other sensible scores, one counting each point of life the same and one weighing
life three times as much as the default, and gets the same answer.

Then the three combat positions of ``tests/ai/mtg/puzzles.yaml``, built by its loader
and read by ``snapshot_of``: the solver's answer, put in the loader's action shape, is
one of the legal actions, matches each ``expect`` and no ``avoid``.
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Callable, Optional

import pytest

from src.ai.mtg.combat import (
    WIN,
    Snapshot,
    Unit,
    best_attack,
    best_blocks,
    default_score,
    life_value,
    resolve,
    snapshot_of,
)
from tests.ai.mtg.puzzle_setup import _action, build, legal_now, load_positions, matches


def unit(uid: str, seat: str, power: int, toughness: int, *keywords: str, mv: int = 0,
         attack: bool = True, block: bool = True, attacks_next_turn: bool = True) -> Unit:
    return Unit(uid, seat, power, toughness, 0, frozenset(keywords), attack, block, mv + power + toughness,
                attacks_next_turn)


def snap(*units: Unit, life=(20, 20), walkers=()) -> Snapshot:
    """``A`` attacks, ``D`` defends."""
    return Snapshot("A", "D", units, (("A", life[0]), ("D", life[1])), walkers)


# ---------------------------------------------------------------------------
# Two other sensible scores
# ---------------------------------------------------------------------------

def _life_term(outcome, seat: str, worth: Callable[[int], float]) -> Optional[float]:
    other = outcome.snapshot.defender if seat == outcome.snapshot.attacker else outcome.snapshot.attacker
    if outcome.lost:
        return None
    life = dict(outcome.life)
    return worth(life[seat]) - worth(life[other])


def flat_life_score(outcome, seat: str) -> float:
    """The default score with every point of life worth 1."""
    default = default_score(outcome, seat)
    term = _life_term(outcome, seat, life_value)
    return default if term is None else default - term + _life_term(outcome, seat, float)


def heavy_life_score(outcome, seat: str) -> float:
    """The default score with its life term tripled."""
    default = default_score(outcome, seat)
    term = _life_term(outcome, seat, life_value)
    return default if term is None else default + 2 * term


SCORES = {"default": default_score, "flat life": flat_life_score, "heavy life": heavy_life_score}


# ---------------------------------------------------------------------------
# The fifteen puzzles
# ---------------------------------------------------------------------------

@dataclass(frozen=True)
class Puzzle:
    why: str
    source: str
    snapshot: Snapshot
    attacks: Optional[tuple] = None     # a block puzzle: the attack to answer; None for an attack puzzle
    answer: Optional[tuple] = None      # the exact answer, when one is right
    check: Optional[Callable] = None    # else what any right answer holds


def _blocked_by(answer: tuple) -> dict:
    out: dict = {}
    for blocker, attacker in answer:
        out.setdefault(attacker, set()).add(blocker)
    return out


PUZZLES = {
    "no-chump-at-18": Puzzle(
        "At 18 life a 5/5 is far from lethal; chumping with the 1/2 only loses it.",
        "docs/draft-door/games/mtg.md:58, \"Chump-block only to stay out of lethal range.\"",
        snap(unit("five", "A", 5, 5, mv=5), unit("one-two", "D", 1, 2, mv=1), life=(20, 18)),
        attacks=(("five", "D"),), answer=()),
    "chump-at-4": Puzzle(
        "At 4 life the 5/5 kills you; the 1/2 must chump it.",
        "docs/draft-door/games/mtg.md:58, the same line's other side",
        snap(unit("five", "A", 5, 5, mv=5), unit("one-two", "D", 1, 2, mv=1), life=(20, 4)),
        attacks=(("five", "D"),), answer=(("one-two", "five"),)),
    "chump-at-10": Puzzle(
        "At 10 life a 4/6 and a 4/4 leave you at 2, and the next blow kills: the 1/1 token stands in the way of one.",
        "Izzet against Golgari, played by the bot itself: it took all eight and died the turn after",
        snap(unit("six", "A", 4, 6, mv=4), unit("four", "A", 4, 4, mv=1), unit("otter", "D", 1, 1), life=(23, 10)),
        attacks=(("six", "D"), ("four", "D")), check=lambda answer: [b for b, _ in answer] == ["otter"]),
    "regent-blocks-the-lynx": Puzzle(
        "1, 2 and 5 make 8 against 4 life; only the 6/7 on the 5/4 keeps you alive, at 1.",
        "docs/draft-door/games/mtg.play.md:262-265 (the bot blocked the 1/2 and died)",
        snap(unit("claw", "A", 1, 2, mv=1), unit("squelcher", "A", 2, 2, mv=2), unit("lynx", "A", 5, 4, mv=4),
             unit("regent", "D", 6, 7, "flying", mv=6), life=(9, 4)),
        attacks=(("claw", "D"), ("squelcher", "D"), ("lynx", "D")), answer=(("regent", "lynx"),)),
    "attack-past-a-1-1": Puzzle(
        "Their 1/1 cannot block your 3/3 profitably and is not facing lethal, so the 3 damage is free.",
        "docs/draft-door/games/mtg.md:57, \"Attack when the opponent's best block loses them more than you lose.\"",
        snap(unit("three", "A", 3, 3, mv=3), unit("one", "D", 1, 1, mv=1), life=(20, 10)),
        answer=(("three", "D"),)),
    "no-1-1-into-a-first-striker": Puzzle(
        "Their untapped 1/1 first striker kills your attacking 1/1 and survives.",
        "docs/draft-door/games/mtg.md:38, \"attacking a 1/1 into an untapped first striker\"",
        snap(unit("one", "A", 1, 1, mv=1), unit("striker", "D", 1, 1, "first_strike", mv=1)),
        answer=()),
    "no-5-5-into-deathtouch": Puzzle(
        "Their 1/1 deathtouch trades for your 5/5, and 5 damage at 20 life decides nothing.",
        "docs/draft-door/games/mtg.md:59, \"Count trample, first strike and deathtouch in every trade.\"",
        snap(unit("five", "A", 5, 5, mv=5), unit("toucher", "D", 1, 1, "deathtouch", mv=1)),
        answer=()),
    "first-striker-blocks-a-2-2": Puzzle(
        "Your 2/2 first striker kills their 2/2 before it strikes back.",
        "docs/draft-door/games/mtg.md:59, first strike",
        snap(unit("two", "A", 2, 2, mv=2), unit("striker", "D", 2, 2, "first_strike", mv=2)),
        attacks=(("two", "D"),), answer=(("striker", "two"),)),
    "double-block-the-trampler": Puzzle(
        "At 2 life the 5/5 trampler kills you through either blocker alone; together they let only 1 through.",
        "docs/draft-door/games/mtg.md:59, trample",
        snap(unit("trampler", "A", 5, 5, "trample", mv=5), unit("one", "D", 1, 1, mv=1),
             unit("three", "D", 3, 3, mv=3), life=(20, 2)),
        attacks=(("trampler", "D"),),
        check=lambda answer: _blocked_by(answer) == {"trampler": {"one", "three"}}),
    "two-2-2s-kill-a-3-3": Puzzle(
        "Two 2/2s on a 3/3 kill it and lose one; either alone only chumps.",
        "CR 509.1a (several creatures may block one attacker); CR 510.1c",
        snap(unit("three", "A", 3, 3, mv=3), unit("left", "D", 2, 2, mv=2), unit("right", "D", 2, 2, mv=2)),
        attacks=(("three", "D"),),
        check=lambda answer: _blocked_by(answer) == {"three": {"left", "right"}}),
    "no-lone-block-on-menace": Puzzle(
        "A menace attacker needs two blockers: the 4/4 alone may not block it, so it blocks with the 1/1.",
        "CR 702.110b; CombatManager.check_blocks",
        snap(unit("menace", "A", 3, 3, "menace", mv=3), unit("four", "D", 4, 4, mv=4), unit("one", "D", 1, 1, mv=1)),
        attacks=(("menace", "D"),),
        check=lambda answer: _blocked_by(answer) == {"menace": {"four", "one"}}),
    "reach-blocks-the-flyer": Puzzle(
        "Only the reach creature may block the flyer, and it kills it and lives.",
        "CR 702.9b (flying), CR 702.17b (reach)",
        snap(unit("flyer", "A", 2, 2, "flying", mv=2), unit("ground", "D", 3, 3, mv=3),
             unit("reacher", "D", 3, 3, "reach", mv=3)),
        attacks=(("flyer", "D"),), answer=(("reacher", "flyer"),)),
    "keep-the-blocker-home": Puzzle(
        "At 3 life, attacking with your only untapped creature leaves their 3/3 a lethal crack-back.",
        "docs/draft-door/PLAN.md §1.10, \"keeps the one blocker back when the opponent's clock is faster\"",
        snap(unit("two", "A", 2, 2, mv=2), unit("three", "D", 3, 3, mv=3, block=False), life=(3, 20)),
        answer=()),
    "vigilance-attacks-and-holds": Puzzle(
        "At 2 life your 3/3 can attack only because vigilance keeps it untapped to block their 2/2.",
        "CR 702.20b (vigilance); docs/draft-door/PLAN.md §1.6, the crack-back",
        snap(unit("vigil", "A", 3, 3, "vigilance", mv=3), unit("two", "D", 2, 2, mv=2, block=False), life=(2, 10)),
        answer=(("vigil", "D"),)),
    "indestructible-attacks-into-anything": Puzzle(
        "Their deathtouch wall cannot kill your indestructible 2/2: it either loses the wall or takes 2.",
        "CR 702.12b (indestructible)",
        snap(unit("unkillable", "A", 2, 2, "indestructible", mv=2),
             unit("wall", "D", 1, 1, "deathtouch", mv=2, attacks_next_turn=False), life=(20, 6)),
        answer=(("unkillable", "D"),)),
    "block-to-save-the-planeswalker": Puzzle(
        "Their 2/2 on your 2-loyalty planeswalker kills it; your 2/2 trades evenly and keeps it.",
        "CR 506.2, 509.1a (blocks against an attack on a planeswalker; MTG-19)",
        snap(unit("two", "A", 2, 2, mv=2), unit("guard", "D", 2, 2, mv=2), walkers=(("walker", "D", 2),)),
        attacks=(("two", "walker"),), answer=(("guard", "two"),)),
}


def _answer(puzzle: Puzzle, score) -> tuple:
    if puzzle.attacks is None:
        return best_attack(puzzle.snapshot, score)
    return best_blocks(puzzle.snapshot, puzzle.attacks, score)


def test_there_are_fifteen_puzzles_or_more_each_with_a_source():
    assert len(PUZZLES) >= 15
    assert all(p.source and p.why and (p.answer is not None or p.check) for p in PUZZLES.values())


@pytest.mark.parametrize("score", SCORES)
@pytest.mark.parametrize("name", PUZZLES)
def test_puzzle(name, score):
    puzzle = PUZZLES[name]
    answer = _answer(puzzle, SCORES[score])
    if puzzle.answer is not None:
        assert answer == puzzle.answer
    else:
        assert puzzle.check(answer), answer


def test_without_vigilance_the_3_3_stays_home():
    """The vigilance puzzle's twin: the same attack, tapped, dies to the crack-back."""
    puzzle = PUZZLES["vigilance-attacks-and-holds"]
    tapped = [u if u.id != "vigil" else Unit("vigil", "A", 3, 3, 0, frozenset(), True, True, 9)
              for u in puzzle.snapshot.units]
    assert best_attack(snap(*tapped, life=(2, 10))) == ()


def test_the_scores_are_zero_sum_and_win_on_a_loss():
    puzzle = PUZZLES["regent-blocks-the-lynx"]
    for blocks in ((), (("regent", "lynx"),)):
        outcome = resolve(puzzle.snapshot, puzzle.attacks, blocks)
        for score in SCORES.values():
            assert score(outcome, "A") == pytest.approx(-score(outcome, "D"))
    lost = resolve(puzzle.snapshot, puzzle.attacks, ())
    assert lost.lost == {"D"} and all(score(lost, "A") == WIN for score in SCORES.values())


# ---------------------------------------------------------------------------
# The puzzle file's combat positions
# ---------------------------------------------------------------------------

YAML = ("mtg-blocks-the-lynx-at-four-life", "mtg-attacks-when-free", "mtg-no-chump-out-of-lethal")
BY_ID = {p["id"]: p for p in load_positions()}


def _solved(position: dict, score) -> tuple:
    """(built, the solver's answer as the loader's normalized action)."""
    built = build(position)
    game = built.game
    if position["decision"] == "block":
        attacker = next(pid for pid in built.seats.values() if pid != built.seat)
        attacks = tuple((d.attacker_id, d.defending_player_id) for d in game.combat_manager.combat_state.attackers)
        blocks = best_blocks(snapshot_of(game, attacker), attacks, score)
        return built, _action("declare_blockers", blocks=dict(blocks))
    attacks = best_attack(snapshot_of(game, built.seat), score)
    return built, _action("declare_attackers", attackers=frozenset(a for a, _ in attacks))


@pytest.mark.parametrize("score", SCORES)
@pytest.mark.parametrize("position_id", YAML)
def test_puzzle_file_combat_position(position_id, score):
    position = BY_ID[position_id]
    built, action = _solved(position, SCORES[score])
    legal = legal_now(built)
    assert any(a["kind"] == action["kind"] and a["blocks"] == action["blocks"] and a["attackers"] == action["attackers"]
               for a in legal), action
    for pattern in position.get("expect", []):
        assert matches(action, pattern, built), (pattern, action)
    for pattern in position.get("avoid", []):
        assert not matches(action, pattern, built), (pattern, action)
