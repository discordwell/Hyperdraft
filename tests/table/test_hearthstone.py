"""Hearthstone's own rules, played through its port: the hearth, what works there, and what the other seat may know."""
from __future__ import annotations

import json
import random
from math import inf
from pathlib import Path

import pytest

from src.ai.hearthstone.bot import Bot
from src.ai.hearthstone.port import HAND, PORT, SEATS, Hearth, deal, move_id
from src.ai.hearthstone.win import Eyes
from src.cards.hearth.decks import CLASSES
from src.engine.hearthstone_core import CARDS, FIRE, HEARTH_MAX, KEYWORDS, LIFE, SHIELD, TAUNT, Card, Game, Minion, Move, Stone
from src.table.game import Dealt, Setup
from src.table.games.hearthstone import COUNTS, GAME, Hearthstone, _cheaper, _stronger
from src.table.guest import Guest, Seat, new_code
from src.table.match import Match
from src.table.thinking import look_twice, think, weigh


def table(mine: str = "Mage", theirs: str = "Warrior") -> tuple[Hearth, int, int]:
    """A match past the mulligan with empty hands and hearths, ``mine`` to move: the match, its seat, the other."""
    game = next(m for m in (deal(mine, theirs, seed) for seed in range(99)) if m.core.first == 0)
    g = game.core
    while g.phase == "mulligan":
        g.do(Move("done"))
    for s in g.sides:
        s.hand, s.hearth = [], []
    return game, 0, 1


def hold(game: Hearth, seat: int, *keys: str) -> list[int]:
    cards = [game.core.make(k) for k in keys]
    game.core.sides[seat].hand += cards
    return [c.id for c in cards]


def lay(game: Hearth, seat: int, *keys: str, down: bool = False) -> list[int]:
    stones = [Stone(game.core.make(k), down) for k in keys]
    game.core.sides[seat].hearth += stones
    return [s.id for s in stones]


def stand(game: Hearth, seat: int, key: str) -> int:
    m = Minion(game.core.new_id(), CARDS[key])
    m.sick = False
    game.core.sides[seat].board.append(m)
    return m.id


def make(game: Hearth, id: str) -> None:
    listed = {a.id: a for a in HAND.legal(game, HAND.decision(game))}
    done = HAND.apply(game, listed[id])
    assert done.ok, done.reason


def refused(game: Hearth, id: str) -> str | None:
    return next((a.disabled_reason for a in HAND.legal(game, HAND.decision(game)) if a.id == id), None)


def test_a_burned_card_is_mana_now_and_every_turn_after():
    game, me, foe = table()
    s = game.core.sides[me]
    first, second = hold(game, me, "ember_mountain", "old_river")
    before = s.mana
    make(game, f"burn:{first}")
    assert s.mana == before + 1
    assert refused(game, f"burn:{second}") and refused(game, f"take:{first}"), "the hearth is tended once a turn"
    make(game, "end")
    make(game, "end")
    assert s.mana == FIRE + 1
    make(game, f"take:{first}")
    assert [c.id for c in s.hand if c.id == first] and not s.hearth and s.mana == FIRE
    assert refused(game, f"burn:{second}")


def test_a_trap_waits_face_down_springs_once_and_stays_as_a_stone():
    game, me, foe = table("Hunter", "Hunter")
    keg = hold(game, me, "powder_keg")[0]
    make(game, f"burn:{keg}")
    make(game, "end")
    wolf = stand(game, foe, "pack_mother")
    hero = game.core.sides[me].hero_id
    make(game, f"attack:{wolf}:{hero}")
    health = lambda: game.core.minion(wolf)[1].hp
    assert health() == CARDS["pack_mother"].hp - 2
    assert [(s.id, s.down) for s in game.core.sides[me].hearth] == [(keg, False)]
    make(game, "end")
    make(game, "end")
    make(game, f"attack:{wolf}:{hero}")
    assert health() == CARDS["pack_mother"].hp - 2


def test_nothing_of_the_enemys_hidden_cards_reaches_the_player():
    """Neither the board, the words of a step, its beats nor a preview says what was burned face down or is held."""
    game, foe, me = table("Hunter", "Mage")
    seat = ("p1", "p2")[me]
    game.core.sides[foe].deck = [c for c in game.core.sides[foe].deck if c.key != "jaws"]
    game.core.sides[me].deck = [c for c in game.core.sides[me].deck if c.key != "jaws"]
    jaws, other = hold(game, foe, "jaws", "jaws")
    burn = next(a for a in PORT.legal(game, PORT.decision(game)) if a.id == f"burn:{jaws}")
    before = Hearth(game.core.clone())
    PORT.apply(game, burn)
    seen = [burn.label, GAME.board(game, seat), GAME.beats(before, game, burn, seat), GAME.tell(GAME.board(game, seat)),
            GAME.heard(before, burn)]
    # Which traps are unseen is no secret (their deck is known); which one lies there is.
    assert {t["name"]: t["left"] for t in seen[1]["foe"].pop("traps_unseen")}["Jaws"] == 2
    assert "Jaws" not in json.dumps(seen)
    assert str(other) not in GAME.board(game, seat)["cards"]


def test_a_trap_that_never_sprang_shows_what_it_was_when_the_match_is_over():
    game, foe, me = table("Hunter", "Mage")
    seat, jaws = ("p1", "p2")[me], hold(game, foe, "jaws")[0]
    make(game, f"burn:{jaws}")
    assert str(jaws) not in GAME.board(game, seat)["cards"]
    end = GAME.at_end(game, seat)
    assert end["cards"][str(jaws)]["name"] == "Jaws" and str(jaws) in end["foe"]["face_down"]
    assert str(jaws) not in GAME.board(game, seat)["cards"]


def test_dealing_the_unseen_again_keeps_all_that_is_known():
    game, foe, me = table("Hunter", "Mage")
    seat = ("p1", "p2")[me]
    keys = {"jaws", "snare", "ambush", "powder_keg"}
    trap = next(c for c in game.core.sides[foe].deck if c.key in keys)
    game.core.sides[foe].deck.remove(trap)
    game.core.sides[foe].hearth.append(Stone(trap, True))
    game.core.draw(foe, 4)
    held = lambda g: sorted(c.key for s in (g.sides[foe],) for c in [*s.deck, *s.hand, *(x.card for x in s.hearth)])
    seen, was, guesses = GAME.board(game, seat), held(game.core), set()
    for i in range(20):
        fork = Hearth(game.core.clone())
        PORT.redeal(fork, seat, random.Random(i))
        assert GAME.board(fork, seat) == seen
        assert held(fork.core) == was
        guesses.add(fork.core.sides[foe].hearth[0].card.key)
        assert guesses <= keys, "a face-down stone is some trap"
    assert len(guesses) > 1


def test_a_card_that_melts_a_stone_asks_which():
    game, me, foe = table("Warrior", "Mage")
    game.core.sides[me].mana = 5
    dear, cheap = lay(game, me, "old_river", "coal_thrower")
    pour = hold(game, me, "pour")[0]
    hero = game.core.sides[foe].hero_id
    make(game, f"play:{pour}:{hero}")
    assert HAND.decision(game).kind == "choice"
    assert {a.targets for a in HAND.legal(game, HAND.decision(game))} == {(str(dear),), (str(cheap),)}
    make(game, f"pick:{dear}")
    assert game.core.sides[foe].life == 20
    assert [s.id for s in game.core.sides[me].hearth] == [cheap]


def test_a_question_moves_no_card_on_the_board():
    """The page takes the first place a card is named in for where it stands."""
    game, me, foe = table("Warrior", "Mage")
    game.core.sides[me].mana = 5
    lay(game, me, "old_river", "coal_thrower")
    before = {id: at for at, id in enumerate_places(GAME.board(game, "p1"))}
    make(game, f"play:{hold(game, me, 'pour')[0]}:{game.core.sides[foe].hero_id}")
    board = GAME.board(game, "p1")
    assert board["ask"]["cards"]
    after = {id: at for at, id in enumerate_places(board)}
    assert {id: after[id] for id in before} == before


def enumerate_places(board: dict) -> list[tuple[str, str]]:
    """Every place and the card named there, the last place first."""
    out = []

    def walk(value, path):
        if isinstance(value, str) and value in board["cards"]:
            out.append((path, value))
        elif isinstance(value, list):
            for v in value:
                walk(v, path)
        elif isinstance(value, dict):
            for key, v in value.items():
                if key != "cards" or path:
                    walk(v, f"{path}.{key}")

    walk(board, "")
    return out[::-1]


def test_a_stone_played_from_the_hearth_is_taken_back_and_played():
    game, me, foe = table()
    s = game.core.sides[me]
    [stone] = lay(game, me, "ember_mountain")
    lay(game, me, *["old_river"] * 8)
    s.mana = 9
    by_steps = game.copied()
    make(by_steps, f"take:{stone}")
    straight = [a for a in HAND.legal(game, HAND.decision(game)) if a.id.startswith("back+") and a.source == str(stone)]
    after = {a.id: a for a in HAND.legal(by_steps, HAND.decision(by_steps)) if a.kind == "play" and a.source == str(stone)
             and not a.disabled_reason}
    assert straight and {a.id for a in straight} == {f"back+{id}" for id in after}
    make(game, straight[0].id)
    make(by_steps, straight[0].id.removeprefix("back+"))
    assert HAND.facts(game) == HAND.facts(by_steps)


def test_one_of_two_like_stones_played_at_once_is_named_once():
    """It read "Take back Five Stars no. 1 and play itPlay Five Stars" (2026-12-22)."""
    game, me, foe = table("Shaman")
    lay(game, me, *["five_stars"] * 2, *["old_river"] * 6)
    game.core.sides[me].mana = 9
    said = [a.label for a in HAND.legal(game, HAND.decision(game)) if a.id.startswith("back+") and "Five Stars" in a.label]
    assert said == ["Take back Five Stars no. 1 and play it", "Take back Five Stars no. 2 and play it"]


def lies(game: Hearth, id: int) -> str:
    return next((where for s in game.core.sides for where, cards in
                 (("hearth", [x.card for x in s.hearth]), ("hand", s.hand), ("table", s.board)) for c in cards if c.id == id), "")


@pytest.mark.parametrize("key, way", [(d.key, i) for d in CARDS.values() for i, _ in enumerate(d.options)])
def test_each_way_of_a_card_is_shown_as_it_will_stand_there(key, way):
    """The two of "Choose one" are held up side by side: with the numbers and signs of the minion that then stands there, and the
    damage, cards and Health of what then happens."""
    d = CARDS[key]
    game, me, foe = table("Shaman" if d.kind == "power" else "Druid")
    g = game.core
    s = g.sides[me]
    s.mana, s.life = 9, 10
    stand(game, me, "storm_spirit")  # a spell deals 1 more
    g.sides[foe].hearth.clear()
    prey = stand(game, foe, "ember_mountain")
    source = s.power_id if d.kind == "power" else hold(game, me, key)[0]
    board = GAME.board(game, SEATS[me])
    shown = board["cards"][str(source)]["ways"][way]
    assert "ways" not in GAME.board(game, SEATS[foe])["cards"].get(str(source), {}), "the choice is theirs, and a card of the hand is not seen"
    hp, held, stood = g.minion(prey)[1].hp, len(s.hand), {m.id for m in s.board}
    if d.kind == "spell":
        g.do(Move("play", source, prey, way))
        dealt, drawn = hp - g.minion(prey)[1].hp, len(s.hand) - (held - 1)
        assert f"Deal {dealt} damage" in shown["text"] and ("draw a card" in shown["text"]) == (drawn == 1)
        return
    g.do(Move("power" if d.kind == "power" else "play", source, 0, way))
    [m] = [m for m in s.board if m.id not in stood]
    there = GAME.board(game, SEATS[me])["cards"][str(m.id)]
    assert {k: shown[k] for k in ("name", "art", "attack", "health", "printed_attack", "printed_health", "keywords")} == {
        k: there[k] for k in ("name", "art", "attack", "health", "printed_attack", "printed_health", "keywords")}
    if "Draw" in shown["text"]:
        assert f"Draw {len(s.hand) - (held - 1)} cards" == shown["text"]
    if "to your hero" in shown["text"]:
        assert f"Restore {s.life - 10} Health" in shown["text"]


@pytest.mark.parametrize("cls", CLASSES)
def test_every_move_of_every_deck_can_be_made_and_is_told_apart(cls):
    """Whole matches of any legal moves: no card fails, no two moves read the same, no card is lost or doubled."""
    rng = random.Random(CLASSES.index(cls))
    for seed in range(4):
        game = deal(cls, rng.choice(CLASSES), seed)
        g = game.core
        for _ in range(500):
            if g.over:
                break
            listed = [a for a in HAND.legal(game, HAND.decision(game)) if a.disabled_reason is None]
            asks, was = g.ask, {c.id: lies(game, c.id) for c in g.ask.cards} if g.ask else {}
            labels = [a.label for a in listed]
            assert len(set(labels)) == len(labels), sorted(labels)
            picked = rng.choice(listed)
            done = HAND.apply(game, picked)
            assert done.ok, done.reason
            if picked.kind == "pick" and (card := int(picked.source or (picked.targets or (0,))[0])) in was:
                # A card chosen to go somewhere is chosen by putting it there: the fire refused it (a stranger, 2026-12-22).
                # What Molten Steel melts is gone, or in the hand where Master of the Forge stands.
                assert lies(game, card) in ("", asks.into or was[card], "hand" if asks.source == "pour" else ""), f"{asks.source}: say where the card goes with into="
            for s in g.sides:
                assert s.mana >= 0 and len(s.hearth) <= HEARTH_MAX
            ids = [c.id for s in g.sides for c in (*s.deck, *s.hand, *s.grave, *(x.card for x in s.hearth), *s.board)]
            assert len(set(ids)) == len(ids)
        assert g.over


def test_the_lines_weighed_for_a_visiting_ai_do_not_hang_on_what_it_cannot_see():
    """They were found in a deal of the hidden cards and then spelled out in the true match, where a face-down trap may
    be another: it broke, or would have told which trap it is (2026-12-22)."""
    def seen(trap: str, seed: int) -> list[list[str]]:
        game, me, foe = table("Warrior", "Hunter")
        for key in ("red_mask", "anvil_brute", "forge_maiden"):
            stand(game, me, key)
        stand(game, foe, "pack_leader")
        # The same cards, only which of them lies in the hearth differs.
        kept = [c for c in game.core.sides[foe].deck if c.key not in ("snare", "powder_keg")]
        other = "powder_keg" if trap == "snare" else "snare"
        first = next(c for c in game.core.sides[foe].deck if c.key == "snare")
        second = next(c for c in game.core.sides[foe].deck if c.key == "powder_keg")
        game.core.sides[foe].deck = kept + [second._replace(key=other)]
        game.core.sides[foe].hearth.append(Stone(first._replace(key=trap), True))
        return [[a.label for a in line] for line in GAME.lines(game, "p1", "Warrior", inf, seed)]  # no clock: one that runs out on a busy machine leaves only "End turn"

    for seed in range(12):
        assert seen("snare", seed) == seen("powder_keg", seed)



def seated(game: Hearth, guest: int | None = None) -> Match:
    """That game as a match, with a person as its first seat, or somebody's AI in the seat ``guest``."""

    class Laid(Hearthstone):
        def deal(self, setup: Setup) -> Dealt:
            return Dealt(game, SEATS, {})

    return Match("laid", Setup("hearthstone", ("", ""), 0 if guest is None else None, "regular", 1, guest=guest), Laid())


TRAPS = ("ambush", "jaws", "powder_keg", "snare")


def before_a_trap(trap: str) -> tuple[Hearth, int, int]:
    """A Mage to move, with a Trapper on the table and another in hand, before a hidden stone; the other three traps are in the
    Hunter's deck, so that any of the four may lie there."""
    game, me, foe = table("Mage", "Hunter")
    g = game.core
    g.sides[me].mana = 9
    mine = stand(game, me, "trapper")
    held = hold(game, me, "pack_mother")[0]
    ids = [g.make(k).id for k in TRAPS]  # which trap has which id says nothing
    first, *rest = [Card(id, key) for id, key in zip(ids, (trap, *(k for k in TRAPS if k != trap)))]
    g.sides[foe].deck = [c for c in g.sides[foe].deck if c.key not in TRAPS][:3] + rest
    g.sides[foe].hearth.append(Stone(first, True))
    return game, mine, held


def test_a_preview_before_a_hidden_trap_shows_the_move_without_it_and_names_what_could_spring():
    """Three deals agreed on one trap by chance, and its work was shown as certain (a stranger, 2026-12-22)."""
    hits, plays = [], []
    for trap in TRAPS:
        game, mine, held = before_a_trap(trap)
        match, face = seated(game), game.core.sides[1].hero_id
        hit, play = match.preview(f"attack:{mine}:{face}"), match.preview(f"play:{held}")
        hits.append({k: v for k, v in hit["board"].items() if k != "cards"} | {"sure": hit["sure"]})
        plays.append({k: v for k, v in play["board"].items() if k != "cards"} | {"sure": play["sure"]})
        assert hit["board"]["foe"]["life"] == LIFE - CARDS["trapper"].atk
        assert str(mine) in hit["board"]["you"]["minions"] and str(held) in play["board"]["you"]["minions"]
    assert all(h == hits[0] for h in hits) and all(p == plays[0] for p in plays), "it hangs on what the player cannot know"
    assert not hits[0]["sure"] and not plays[0]["sure"]
    assert {(a["name"], a["does"], a["left"]) for a in hits[0]["answers"]} == {("Snare", "back", 1), ("Powder Keg", 2, 1)}
    assert {(a["name"], a["does"]) for a in plays[0]["answers"]} == {("Jaws", CARDS["pack_mother"].hp > 4 and 4 or "dies")}


def test_a_trap_that_saves_the_attacker_says_that_it_goes_back():
    """Snare sent a card home that would have died of its blow, and the preview named the trap without what it does."""
    game, me, foe = table("Mage", "Hunter")
    mine, big = stand(game, me, "trapper"), stand(game, foe, "pack_mother")
    lay(game, foe, "snare", down=True)
    look = seated(game).preview(f"attack:{mine}:{big}")["board"]
    assert str(mine) not in look["you"]["minions"]
    assert next(a for a in look["answers"] if a["name"] == "Snare")["does"] == "back"
    hound = stand(game, me, "hound")  # a token has no hand to go back to
    does = lambda id, at: {a["name"]: a["does"] for a in seated(game).preview(f"attack:{id}:{at}")["board"]["answers"]}
    assert does(hound, big)["Snare"] == "dies"
    game.core.sides[me].hero_atk = 2
    hero = game.core.sides[me].hero_id
    assert "Snare" not in does(hero, game.core.sides[foe].hero_id) and does(hero, game.core.sides[foe].hero_id)["Powder Keg"] is None


def springs(before: Hearth, action, stone: int, trap: str) -> bool:
    """Whether that stone would spring at this move if it were this trap."""
    game = Hearth(before.core.clone())
    for s in game.core.sides:
        s.hearth = [x._replace(card=x.card._replace(key=trap)) if x.id == stone else x for x in s.hearth]
    assert HAND.apply(game, action).ok
    return any(e["what"] == "trap" and e["card"] == stone for e in game.core.log)


def test_what_a_hidden_trap_may_be_never_leaves_out_what_it_is_nor_holds_one_that_would_have_sprung():
    """"If a trap springs: Jaws" stood there after three minions had been played past it (the critic, 2026-12-23)."""
    ruled_out = kept = 0
    for seed in range(12):
        rng = random.Random(seed)
        game, me, foe = table(rng.choice([c for c in CLASSES if c != "Hunter"]), "Hunter")
        g, seat, laid = game.core, "p1", {}  # by stone, what it may be still
        for turn in range(16):
            mine = g.active == me
            if mine:
                hold(game, me, *rng.sample([k for k, d in CARDS.items() if d.kind == "minion" and not d.token and d.cost <= 4], 2))
                g.sides[me].mana = 9
            else:
                g.sides[foe].hearth = g.sides[foe].hearth[-4:]
                hold(game, foe, rng.choice(TRAPS))
            traps = {c.id for c in g.sides[foe].hand if c.d.is_trap}
            for _ in range(9):
                if g.over or g.active != (me if mine else foe):
                    break
                legal = [a for a in HAND.legal(game, HAND.decision(game)) if a.disabled_reason is None]
                likes = [a for a in legal if (a.kind in ("play", "attack") if mine else a.kind == "burn" and int(a.source) in traps)]
                move, before = rng.choice(likes or legal), Hearth(g.clone())
                assert HAND.apply(game, move).ok
                down = {x.id: x.card.key for x in g.sides[foe].hearth if x.down and not x.card.seen}
                was = {x.id for x in before.core.sides[foe].hearth if x.down and not x.card.seen}
                laid = {id: laid.get(id, set(TRAPS)) for id in down}
                if mine:
                    for id in down.keys() & was:
                        laid[id] = {k for k in laid[id] if not springs(before, move, id, k)}
                shown = {t["name"]: set(t["may"]) for t in GAME.board(game, seat)["foe"]["traps_unseen"]}
                for id, key in down.items():
                    says = {k for k in TRAPS if str(id) in shown.get(CARDS[k].name, ())}
                    unseen = {c.key for s in (g.sides[foe],) for c in (*s.deck, *(c for c in s.hand if not c.seen), *(x.card for x in s.hearth if x.id in down))}
                    assert key in says and says == laid[id] & unseen
                    ruled_out += len(unseen & set(TRAPS) - says)
                    kept += len(says)
            if g.over:
                break
            if g.active == (me if mine else foe) and g.ask is None:
                make(game, "end")
    assert ruled_out > 100 and kept > 100, (ruled_out, kept)


def test_a_preview_names_no_trap_that_would_have_sprung_by_now():
    game, _, held = before_a_trap("snare")
    game.core.sides[0].mana = 20
    other = hold(game, 0, "trapper")[0]
    look = lambda: seated(Hearth(game.core.clone())).preview(f"play:{other}")
    assert {a["name"] for a in look()["board"]["answers"]} == {"Jaws"}
    make(game, f"play:{held}")
    assert not look()["board"].get("answers")


def test_a_trap_set_again_stays_known():
    """It had been seen face up in the hearth, and turned into a "?" (a stranger, 2026-12-22)."""
    game, me, foe = table("Mage", "Hunter")
    keg = lay(game, foe, "powder_keg", down=True)[0]
    wolf = stand(game, me, "trapper")
    make(game, f"attack:{wolf}:{game.core.sides[foe].hero_id}")
    game.core.arm(foe, keg)
    board = GAME.board(game, "p1")
    assert board["cards"][str(keg)]["name"] == "Powder Keg" and board["foe"]["face_down"] == [str(keg)]
    for i in range(10):
        world = Hearth(game.core.clone())
        PORT.redeal(world, "p1", random.Random(i))
        assert world.core.sides[foe].hearth[0].card.key == "powder_keg"
    other = stand(game, me, "trapper")
    attack = f"attack:{other}:{game.core.sides[foe].hero_id}"
    look = seated(Hearth(game.core.clone())).preview(attack)
    assert look["sure"] and look["board"]["cards"][str(other)]["health"] == CARDS["trapper"].hp - 2
    lay(game, foe, "jaws", down=True)  # that the known one springs does not make every hidden one spring
    assert "Jaws" not in {a["name"] for a in seated(game).preview(attack)["board"].get("answers", ())}


def test_a_minion_a_trap_kills_as_it_is_played_is_seen_on_the_table_first():
    """It went from the hand to the ashes in one step (a stranger, 2026-12-22)."""
    game, me, foe = table("Mage", "Hunter")
    lay(game, foe, "jaws", down=True)
    fox = hold(game, me, "pack_leader")[0]
    game.core.sides[me].mana = 2
    match = seated(game)
    assert match.act(f"play:{fox}") is None
    step = match.steps[-1]
    lands, trap, hit = step.beats[:3]
    assert (lands["kind"], lands["source"]) == ("lands", str(fox))
    assert lands["set"]["you.minions"] == [str(fox)] and str(fox) not in lands["set"]["you.hand"]
    assert trap["kind"] == "trap" and trap["set"]["foe.face_down"] == []
    assert hit["targets"] == [str(fox)] and str(fox) not in step.board["you"]["minions"]


def test_the_beats_of_a_step_add_up_to_its_board():
    """Each carries what it changed, so all of them on the board before give the board after, but for what the end shows."""
    game, me, foe = table("Mage", "Hunter")
    lay(game, foe, "powder_keg", down=True)
    mine = [stand(game, me, "trapper") for _ in range(3)]
    before = GAME.board(game, "p1")
    match = seated(game)
    assert match.act(f"attack:{mine[0]}:{game.core.sides[foe].hero_id}") is None
    step = match.steps[-1]
    assert [b["kind"] for b in step.beats] == ["trap", "hit", "attack"]
    assert set(step.beats[1]["targets"]) == {str(i) for i in (game.core.sides[me].hero_id, *mine)}
    for beat in step.beats:
        for path, value in beat["set"].items():
            part, _, key = path.partition(".")
            if key:
                before[part][key] = value
            else:
                before[part] = value
    for part in ("you", "foe"):
        assert before[part] == step.board[part]


def test_an_attacker_kept_off_is_told_what_stands_in_the_way():
    game, me, foe = table("Mage", "Hunter")
    mine, wall = stand(game, me, "trapper"), stand(game, foe, "beast_friend")
    game.core.minion(wall)[1].kw |= KEYWORDS["Taunt"]
    assert refused(game, f"attack:{mine}:{game.core.sides[foe].hero_id}") == "Beast Friend stands in the way"
    assert refused(game, f"attack:{mine}:{wall}") is None


def test_a_hero_shows_its_armor_on_its_card():
    game, me, foe = table("Mage", "Warrior")
    game.core.sides[foe].armor = 4
    board = GAME.board(game, "p1")
    assert board["cards"][board["foe"]["hero"]]["armor"] == 4


def test_the_board_says_what_can_be_dealt_to_a_hero_next_turn():
    """Nothing warned that what stood there could end the match."""
    game, me, foe = table("Warrior", "Paladin")
    g = game.core
    threat = lambda: GAME.board(game, "p1")["you"]["threat"]
    assert threat() == 0
    big, small, held = stand(game, foe, "pack_mother"), stand(game, foe, "beast_friend"), stand(game, foe, "trapper")
    assert threat() == 6 + 4 + 3
    g.minion(held)[1].frozen = 2
    assert threat() == 6 + 4
    wall = stand(game, me, "trapper")  # 3 health: the 4 has to go for it
    g.minion(wall)[1].kw |= TAUNT
    assert threat() == 6
    g.minion(wall)[1].kw |= SHIELD  # and now both
    assert threat() == 0
    assert GAME.board(game, "p1")["foe"]["threat"] == 3
    g.minion(wall)[1].sick = True
    assert GAME.board(game, "p1")["foe"]["threat"] == 0


def test_the_board_says_what_one_card_open_in_their_fire_adds():
    """A player with a small lead was killed from a fire they could read (an evening's match, 2026-12-23)."""
    game, me, foe = table("Warrior", "Paladin")
    g = game.core

    def adds():
        you = GAME.board(game, "p1")["you"]
        by = you["threat_from_their_hearth_by"]
        return you["threat"], you["threat_from_their_hearth"], by and int(by)

    assert adds() == (0, 0, None)
    stand(game, foe, "trapper")
    lay(game, foe, "old_river", "horned_king")
    assert adds() == (3, 0, None), "more than they can pay"
    [shot] = lay(game, foe, "aimed_shot")  # 3, or 5 with a Beast
    assert g.mana_next(foe) - 1 >= 3
    assert adds() == (3, 3, shot)
    stand(game, foe, "hound")
    assert adds() == (3 + 1, 5, shot)
    assert "threat_from_their_hearth" not in GAME.board(game, "p1")["foe"], "what you hold is yours to know"
    g.sides[foe].hearth[-1] = g.sides[foe].hearth[-1]._replace(down=True)
    assert adds() == (3 + 1, 0, None), "nobody has seen it"
    g.sides[foe].hearth[-1] = g.sides[foe].hearth[-1]._replace(down=False)
    make(game, "end")
    assert adds() == (3 + 1, 5, shot), "in their own turn, until they have burned or taken back"
    g.sides[foe].tended = "burn"
    assert adds() == (3 + 1, 0, None)


STRIKES = {  # class: who stands on its side, and what the power is used on
    "Hunter": (["trapper"], ""),
    "Mage": (["trapper"], "hero"),
    "Druid": (["trapper"], ""),
    "Priest": (["trapper", "mercy_turned"], "own"),
    "Shaman": (["trapper", "tide_walker"], ""),
}


@pytest.mark.parametrize("cls", CLASSES)
@pytest.mark.parametrize("theirs", [True, False])
def test_the_sword_counts_the_hero_power(cls, theirs):
    """The sword left the power out, and matches were lost by just that much (a critic's match, 2026-12-23). The other side does
    all it can with what stands there, and that is the number that stood on the hero before."""
    game, me, foe = table("Warrior", cls) if theirs else table(cls, "Warrior")
    g, by = game.core, foe if theirs else me
    at, s = 1 - by, g.sides[by]
    board = lambda: GAME.board(game, "p1")["you" if theirs else "foe"]
    others, aim = STRIKES.get(cls, (["trapper"], ""))
    ids = [stand(game, by, k) for k in others]
    s.life = 20
    lay(game, by, *["old_river"] * 4)
    s.mana = g.mana_next(by)
    said, part = board()["threat"], board()["threat_by_power"]
    plain = sum(g.attack_of(by, g.minion(i)[1]) for i in ids)
    assert (part > 0) == (cls in STRIKES) and said == plain + part
    if theirs:
        make(game, "end")
        assert board()["threat"] == said, "the same once their turn has begun"
    before = g.sides[at].hurt
    if cls in STRIKES:
        target = {"hero": f":{g.sides[at].hero_id}", "own": f":{s.hero_id}", "": ""}[aim]
        make(game, next(a.id for a in HAND.legal(game, HAND.decision(game)) if a.id.startswith(f"power:{s.power_id}{target}")))
    for blow in [*ids, s.hero_id]:
        if refused(game, f"attack:{blow}:{g.sides[at].hero_id}") is None and (blow != s.hero_id or g.hero_attack(by)):
            make(game, f"attack:{blow}:{g.sides[at].hero_id}")
    assert g.sides[at].hurt - before == said
    assert board()["threat"] == 0


def test_the_sword_counts_what_answers_to_the_blows():
    """13 stood on the hero, and he died of 20: a Lifesteal blow of the Morning Star heals her side, and Mercy Turned makes a wound
    of that (a critic's match, 2026-12-24)."""
    game, me, foe = table("Paladin", "Priest")
    g = game.core
    for key in ("retainer", "loyal_hound", "retainer", "sworn_brothers", "sworn_brothers"):
        stand(game, me, key)
    for key in ("stone_breaker", "mercy_turned", "morning_star"):
        stand(game, foe, key)
    lay(game, foe, *["old_river"] * 5)
    g.sides[me].life, g.sides[foe].life = 20, 12
    you = GAME.board(game, "p1")["you"]
    assert (you["threat"], you["threat_by_power"]) == (7 + 7 + 3 + 4 + 2, 2)


def test_the_sword_counts_the_blows_first_where_there_is_much_else_to_do():
    """Nothing stood on the hero before 11 (a played match, 2026-12-24): with all these to strike at and to heal, the look had ended
    before the first blow."""
    game, me, foe = table("Paladin", "Priest")
    for key in ("sworn_brothers", "hearth_keeper", "field_marshal", "wandering_healer", "retainer"):
        stand(game, me, key)
    for m in game.core.sides[me].board:
        m.kw = 0
    for key in ("bell_ringer", "morning_star", "wandering_healer"):
        stand(game, foe, key)
    for i, m in ((me, 0), (me, 1), (foe, 0)):
        game.core.sides[i].board[m].hp -= 2
    game.core.sides[foe].mana = 6
    lay(game, foe, "last_rites", "banner_bearer", "mercy_turned", "candle_priestess", "coal_thrower", "coal_thrower")
    lay(game, me, "field_marshal", "drill_captain", "coal_thrower", "candle_priestess", "muster", "banner_bearer")
    assert GAME.board(game, "p1")["you"]["threat"] >= 1 + 7 + 3


def test_the_sword_counts_whom_the_power_calls_once_one_has_fallen_to_make_room():
    """Six stood there, so nobody could be called; one fell on a wall, and a Retainer who attacks at once came for him: 9, and 6 was
    said (a played match, 2026-12-24)."""
    game, me, foe = table("Shaman", "Paladin")
    for key in ("fox_spirit", "fox_spirit", "stone_spirit"):
        stand(game, me, key)
    for key in ("retainer", "fox_guard", "retainer", "retainer", "retainer", "frog"):
        stand(game, foe, key)
    lay(game, foe, "field_marshal", "banner_bearer", "banner_bearer", "wandering_healer")
    you = GAME.board(game, "p1")["you"]
    assert (you["threat"], you["threat_by_power"]) == (9, 3)


@pytest.mark.parametrize("mine, theirs", [("Priest", "Hunter"), ("Shaman", "Paladin"), ("Rogue", "Warrior")])
def test_nothing_that_stands_there_deals_more_than_the_sword_says(mine, theirs):
    """Positions out of played matches: whatever attacks, power and answers the other side makes, the hero loses no more than the number
    that stood on it, on either hero."""
    rnd, looked = random.Random(5), 0
    game = deal(mine, theirs, 5)
    g = game.core
    bots = [Bot(seat, "regular", random.Random(seat)) for seat in (0, 1)]
    while not g.over:
        if g.phase == "main" and g.ask is None and rnd.random() < 0.15:
            board = GAME.board(game, "p1")
            for seat, who in enumerate(("you", "foe")):
                start = g.clone()
                for s in start.sides:
                    s.hearth = [x._replace(down=False) for x in s.hearth]  # a trap nobody has seen is no part of the number
                if start.active == seat:
                    start.do(Move("end"))
                if start.over:
                    continue
                left = lambda g: g.sides[seat].life + g.sides[seat].armor
                for _ in range(12):
                    w = start.clone()
                    while not w.over and (can := [m for m in w.legal() if m.kind in ("attack", "power", "pick")]):
                        w.do(rnd.choice(can))
                    lost = left(start) - left(w)
                    assert lost <= board[who]["threat"], (g.turn, who)
                    looked += lost > 0
        g.do(bots[g.seat].move(g))
    assert looked > 50


def test_the_sword_counts_the_power_only_while_it_can_be_paid():
    game, me, foe = table("Hunter", "Mage")
    g, s = game.core, game.core.sides[me]
    dealt = lambda: GAME.board(game, "p1")["foe"]["threat"]
    s.mana = 2
    assert dealt() == 2
    s.mana = 1
    assert dealt() == 0
    s.mana = 9
    make(game, next(a.id for a in HAND.legal(game, HAND.decision(game)) if a.id.startswith("power:")))
    assert dealt() == 0, "used"


def test_the_flame_and_the_power_share_the_mana():
    """Their card out of the fire and their power: both when both are paid, else the better of the two."""
    game, me, foe = table("Warrior", "Hunter")
    g, s = game.core, game.core.sides[foe]
    make(game, "end")
    lay(game, foe, "aimed_shot", *["old_river"] * 5)  # 3 mana, 3 damage; the Arrow is 2 for 2

    def says():
        you = GAME.board(game, "p1")["you"]
        return you["threat"], you["threat_from_their_hearth"]

    s.mana = 5
    assert says() == (2, 3)
    s.mana = 4
    assert says() == (2, 1), "3 with the shot, 2 with the Arrow: not both"


def test_the_warning_stands_still_when_the_hero_has_fallen():
    """The last blow is shown with the hero already at nothing: the warning went on playing there, and the card that had
    killed was taken back as broken (one match in 79, live on 23 December 2026)."""
    game, me, foe = table("Mage", "Hunter")
    lay(game, foe, "old_river", "horned_king", "aimed_shot")
    make(game, "end")
    assert GAME.board(game, "p1")["you"]["threat_from_their_hearth"] == 3
    game.core.sides[me].life = 0
    assert not game.core.over and GAME.board(game, "p1")["you"]["threat_from_their_hearth"] == 0


def test_the_warning_stands_still_when_the_keeper_is_about_to_fall():
    """A blow is shown with whoever it kills still there: their Hearth Keeper let them take a stone back after a burn, was gone once their
    power had been tried, and the move was refused as a fault of the game (one match in 120, found 2026-12-24)."""
    game, me, foe = table("Mage", "Hunter")
    lay(game, foe, "old_river", "horned_king", "aimed_shot")
    make(game, "end")
    keeper, s = stand(game, foe, "hearth_keeper"), game.core.sides[foe]
    s.tended, s.mana = "burn", 9
    assert GAME.board(game, "p1")["you"]["threat_from_their_hearth"] == 3
    next(m for m in s.board if m.id == keeper).hp = 0
    assert GAME.board(game, "p1")["you"]["threat_from_their_hearth"] == 0


def test_what_a_die_decides_is_no_part_of_the_warning():
    game, me, foe = table("Mage", "Druid")
    stand(game, me, "trapper")
    [star] = lay(game, foe, "green_star")
    lay(game, foe, *["old_river"] * 8)
    stones = game.core.sides[foe].hearth
    stones[0] = stones[0]._replace(card=stones[0].card._replace(less=6))
    assert GAME.board(game, "p1")["cards"][str(star)]["cost"] <= game.core.mana_next(foe) - 1
    assert GAME.board(game, "p1")["you"]["threat_from_their_hearth"] == 0


@pytest.mark.parametrize("last", ["burn", "take"])
def test_a_burn_more_is_spent_before_the_turns_own(last):
    """After the Rogue's power a burn took the turn's one act and left the burn more, so that nothing could come back
    (a player's match, 2026-12-23)."""
    game, me, foe = table("Rogue", "Mage")
    s = game.core.sides[me]
    s.mana = 9
    first, *cards = hold(game, me, "old_river", "ember_mountain", "anvil_brute")
    back, *stones = lay(game, me, "sleight", "red_cut", "roof_runner")
    make(game, f"power:{s.power_id}:{back}")
    make(game, f"burn:{first}")
    side = GAME.board(game, "p1")["you"]
    assert (side["burns_left"], side["tended"]) == (1, False)
    make(game, f"{last}:{(cards if last == 'burn' else stones).pop(0)}")
    side = GAME.board(game, "p1")["you"]
    assert (side["burns_left"], side["tended"]) == (0, True)
    assert refused(game, f"take:{stones[-1]}"), "no third"
    assert refused(game, f"burn:{cards[0]}")


@pytest.mark.parametrize("acts", ["take burn", "burn take", "burn burn"])
def test_with_a_hearth_keeper_there_are_two_in_any_order(acts):
    game, me, foe = table("Warlock", "Mage")
    stand(game, me, "hearth_keeper")
    cards, stones = hold(game, me, *["old_river"] * 3), lay(game, me, *["ember_mountain"] * 3)
    for act in acts.split():
        make(game, f"{act}:{(cards if act == 'burn' else stones).pop()}")
    assert refused(game, f"burn:{cards[0]}") and refused(game, f"take:{stones[0]}")


def test_a_hearth_keeper_gives_the_second_burn_however_it_comes_into_play():
    """Called out of the hearth it gave none in that turn; played from the hand it did (a player's match, 2026-12-22)."""
    game, me, foe = table("Warlock", "Mage")
    s = game.core.sides[me]
    s.mana = 9
    first, second, lord = hold(game, me, "coal_thrower", "old_river", "demon_gate")
    make(game, f"burn:{first}:{game.core.sides[foe].hero_id}")
    [keeper] = lay(game, me, "hearth_keeper")
    assert refused(game, f"burn:{second}")
    make(game, f"play:{lord}")
    make(game, f"pick:{keeper}")
    assert not refused(game, f"burn:{second}")


def test_life_stops_at_nothing():
    """Heroes ended on -1 and -2 (a player's match, 2026-12-22)."""
    game, me, foe = table("Hunter", "Mage")
    game.core.sides[foe].life = 1
    make(game, f"attack:{stand(game, me, 'horned_king')}:{game.core.sides[foe].hero_id}")
    assert game.core.over and game.core.sides[foe].life == 0


@pytest.mark.parametrize("level", ["regular", "hard"])
def test_a_bot_plays_a_card_that_asks_something_first(level):
    """Halfway through, before the stone is chosen, Molten Steel has done nothing, and the search dropped it there."""
    game, me, foe = table("Warrior", "Mage")
    game.core.sides[me].mana, game.core.sides[foe].life = 2, 10
    lay(game, me, "coal_thrower", "old_river", "lantern_goblin")
    hold(game, me, "pour", *["anvil_brute"] * 3)
    bot = Bot(me, level, random.Random(1))
    while not game.core.over and game.core.active == me:
        make(game, move_id(bot.move(game.core)))
    assert game.core.winner == me


@pytest.mark.parametrize("level", ["regular", "hard"])
def test_a_bot_does_not_forget_a_blow_that_costs_nothing(level):
    """On Hard one turn in twenty-five ended with a minion idle before an open hero (forty matches, 2026-12-22)."""
    game, me, foe = table("Paladin", "Mage")
    game.core.sides[me].mana = 0
    game.core.sides[me].tended = "burn"
    for _ in range(5):
        stand(game, me, "retainer")
    bot = Bot(me, level, random.Random(2))
    while game.core.active == me:
        make(game, move_id(bot.move(game.core)))
    assert game.core.sides[foe].life == 25


@pytest.mark.parametrize("level", ["regular", "hard"])
def test_a_bot_strikes_with_its_weapon_when_nothing_is_in_the_way(level):
    """The Warrior, at 6 life, never swung a fresh sword at the hero (a player's match, 2026-12-22)."""
    game, me, foe = table("Warrior", "Mage")
    game.core.sides[me].mana = 0
    game.core.sides[me].tended = "burn"
    game.core.equip(me, game.core.make("ember_blade"))
    bot = Bot(me, level, random.Random(2))
    while game.core.active == me:
        make(game, move_id(bot.move(game.core)))
    assert game.core.sides[foe].life == 28


def hards_turn(game: Hearth, seed: int) -> tuple[Game, Game]:
    """Hard plays the turn of a copy: the game as the turn ends, and just before."""
    g = game.core.clone()
    bot, turn, before = Bot(g.active, "hard", random.Random(seed)), g.turn, g
    while not g.over and g.turn == turn:
        before = g.clone()
        g.do(bot.move(g))
    return g, before


def dies(g: Game) -> bool:
    """Whether what lies open kills the side to move if it ends its turn here."""
    eyes = Eyes(g)
    return eyes.dies(eyes.world, 4000)


def test_hard_takes_the_win_on_the_table():
    """22 life and nothing in the way: the five strike for 17, the Dagger for 1, and Red Cut deals 4 after another card. Hard struck
    first and had no other card left for Red Cut; in 161 of its own matches it missed two sure wins in five (2026-12-22)."""
    game, me, foe = table("Rogue", "Priest")
    s, f = game.core.sides
    s.life, s.mana, f.life, game.core.turn = 27, 4, 22, 16
    for key in ("night_smuggler", "throat_cutter", "ashborn_falconer", "grandmaster", "ashborn_falconer"):
        stand(game, me, key)
    s.weapon, s.blade = game.core.make("dagger"), [1, 1]
    hold(game, me, "red_cut", "lantern_goblin")
    lay(game, me, "first_strike", "lone_shadow", "red_cut", "strike_force", "smoke_bomb", "twin_knives")
    stand(game, foe, "smoke_drinker")
    lay(game, foe, "temple_guardian", "whisper", "call_back", "last_rites")
    assert all(hards_turn(game, seed)[0].winner == me for seed in range(4))
    told = GAME.sure(game, "p1", 5.0, 1)
    for move in told:
        assert HAND.apply(game, move).ok
    assert game.core.winner == me, "a visiting AI is told the same win"


def test_hard_wins_by_the_blow_it_has_and_not_by_the_empty_deck_after_it():
    """At 1 life, with nobody before the hero and an empty deck, a player saw Hard end its turn with ten Attack standing there: the deck
    would kill as well (a critic's match, 2026-12-24)."""
    game, me, foe = table("Priest", "Paladin")
    s, f = game.core.sides
    s.life, s.mana, f.life, f.deck, game.core.turn = 23, 2, 1, [], 30
    for key in ("retainer", "retainer", "ash_gleaner", "banner_bearer"):
        stand(game, me, key)
    hold(game, me, "ash_reader", "ash_reader", "bell_ringer", "temple_guardian", "coal_thrower")
    lay(game, me, "candle_priestess")
    stand(game, foe, "wandering_healer")
    for seed in range(3):
        end, _ = hards_turn(game, seed)
        assert (end.winner, end.cause) == (me, "the hero fell")
    s.board, s.hand, s.hearth = [], [], []
    end, _ = hards_turn(game, 0)
    assert (end.winner, end.cause) == (me, "the deck ran out"), "with nothing to strike with"


def before_the_steed() -> Hearth:
    """The Hunter's five strike for 11, and the Spirit Steed in its hearth brings 5 more, enough for the Rogue's 16 life: the Stone
    Breaker can melt it."""
    game, me, foe = table("Rogue", "Hunter")
    s, f = game.core.sides
    s.life, s.mana, f.life, game.core.turn = 16, 5, 3, 13
    hold(game, me, "roof_runner", "twin_knives")
    lay(game, me, "night_smuggler", "ashborn_falconer", "ashborn_falconer", "stone_breaker")
    for key in ("pack_leader", "trapper", "hearth_keeper", "hound"):
        stand(game, foe, key)
    lay(game, foe, "jaws", "spirit_steed", "ashborn_falconer", "pack_mother")
    lay(game, foe, "powder_keg", "ambush", down=True)
    assert dies(game.core)
    return game


def test_hard_ends_no_turn_open_to_a_win_in_plain_sight():
    """Hard melted a sprung trap and left the Spirit Steed (its own match, 2026-12-22)."""
    game = before_the_steed()
    for seed in range(3):
        _, before = hards_turn(game, seed)
        assert not dies(before)


def test_a_line_of_the_guests_own_that_leaves_a_death_open_is_told_so():
    """Playing on walks past the Steed's 5 in some deals and called ending the turn a win there; only our own lines were asked
    whether the other side kills after them (2026-12-22)."""
    game = before_the_steed()
    end = tuple(a for a in HAND.legal(game, HAND.decision(game)) if a.id == "end")
    assert GAME.at_risk(game, "p1")
    [w] = look_twice(GAME, game, "p1", weigh(GAME, game, "p1", [end], 1, tries=12), 1, own=[end], deals=12)
    assert w.won > 0 and w.struck == w.looked > 0 and w.mean == 0
    match = seated(game, guest=0)
    chair = Seat(match, Guest(new_code()))
    assert any("They then win at once" in think(chair, seconds, [end]) for seconds in (4.0, 25.0)), "a busy machine plays too few deals in four"


def test_a_sure_win_counts_on_nothing_hidden():
    """The dragon's 7 are enough, but not where the stone that lies face down may be a Snare; nor does a card still to be drawn count."""
    game, me, foe = table("Mage", "Hunter")
    game.core.sides[foe].life, game.core.sides[me].mana = 7, 2
    stand(game, me, "red_sky_dragon")
    assert Eyes(game.core).winning(2000)
    for trap in ("snare", "ambush"):
        look = game.copied()
        lay(look, foe, trap, down=True)
        assert Eyes(look.core).winning(2000) is None
    game.core.sides[foe].life, game.core.sides[me].mana = 13, 5
    hold(game, me, "lantern_goblin")
    game.core.sides[me].deck[-1] = Card(9002, "falling_star")
    assert Eyes(game.core).winning(2000) is None
    hold(game, me, "falling_star")
    assert Eyes(game.core).winning(2000)


def test_a_turn_begins_with_the_mana_the_board_told_when_the_deck_is_empty():
    """The deck's end takes the oldest stones back since cards/hearthstone-balance; the board still told of them and of a hurt hero."""
    game, me, foe = table("Mage", "Hunter")
    s = game.core.sides[me]
    lay(game, me, "old_river", "ember_mountain", "trapper")
    s.deck = s.deck[:1]
    told = GAME.board(game, "p1")["you"]
    assert (told["next_turn_draw_takes"], told["next_turn_draw_hurts"]) == (1, 0)
    make(game, "end")
    make(game, "end")
    assert s.mana == told["mana_next_turn"] and len(s.hearth) == 2 and s.life == LIFE
    told = GAME.board(game, "p1")["you"]
    assert told["next_turn_draw_takes"] == 2
    s.hearth = s.hearth[:1]
    told = GAME.board(game, "p1")["you"]
    assert (told["next_turn_draw_takes"], told["next_turn_draw_hurts"]) == (1, 1)
    make(game, "end")
    make(game, "end")
    assert s.life == LIFE - 1 and s.mana == told["mana_next_turn"]


def test_what_lies_in_the_hearth_sets_the_price_of_what_leans_on_it():
    """A candle makes the Paladin's power cheaper and an Ember The Moon Queen, only for as long as it burns there."""
    game, me, foe = table("Paladin", "Mage")
    g, dear = game.core, game.core.power_cost(me)
    [banner, muster] = lay(game, me, "banner_bearer", "muster")
    assert g.power_cost(me) == dear - 1, "a stone without a Glow is no candle"
    g.melt(me, banner)
    assert g.power_cost(me) == dear

    game, me, foe = table("Mage", "Paladin")
    g = game.core
    [queen] = hold(game, me, "moon_queen")
    price = lambda: g.cost(me, next(c for c in g.sides[me].hand if c.id == queen))
    dear = price()
    [star, reader] = lay(game, me, "falling_star", "cloud_reader")
    assert price() == dear - 1


def test_an_empty_castle_is_filled_after_the_enemys_turn():
    for left, come in ((0, 2), (1, 0)):
        game, me, foe = table("Paladin", "Mage")
        g = game.core
        lay(game, me, "candle_priestess")
        if left:
            stand(game, me, "loyal_hound")
        g.do(Move("end"))
        assert len(g.sides[me].board) == left, "not after its own turn"
        g.do(Move("end"))
        assert len(g.sides[me].board) == left + come


def test_the_forge_that_melted_a_stone_feeds_itself():
    for melted in (False, True):
        game, me, foe = table("Warrior", "Mage")
        g, s = game.core, game.core.sides[me]
        old, *_ = lay(game, me, *["old_river"] * 4)
        s.mana = 5
        if melted:
            g.melt(me, old)
        stones, cards = len(s.hearth), len(s.deck)
        g.do(next(m for m in g.legal() if m.kind == "power"))
        assert (len(s.hearth) - stones, cards - len(s.deck)) == ((1, 1) if melted else (0, 0))


def test_a_card_with_a_condition_may_choose_a_hero_too():
    game, me, foe = table("Rogue", "Mage")
    g = game.core
    g.sides[me].mana = 9
    stand(game, foe, "temple_guardian")
    first, knives = hold(game, me, "red_cut", "twin_knives")
    face = g.sides[foe].hero_id
    assert Move("play", knives, face) not in g.legal(), "nothing was played before it"
    g.do(Move("play", first, face))
    left = g.sides[foe].life
    g.do(Move("play", knives, face))
    assert g.sides[foe].life < left


def test_the_last_fire_throws_its_stones_one_by_one_and_tells_the_whole_blow():
    """At 7 life a blow of 14 was told as 7, the life that was left, and all of it in one small flame (a stranger, 2026-12-22)."""
    game, me, foe = table("Warlock", "Rogue")
    card, = hold(game, me, "last_fire")
    stones = lay(game, me, *["old_river"] * 7)
    game.core.sides[me].mana, game.core.sides[foe].life, game.core.sides[foe].armor = 8, 7, 3
    before = GAME.board(game, SEATS[me])
    match = seated(game)
    assert match.act(f"play:{card}") is None
    step = match.steps[-2]
    assert [(b["kind"], b["source"]) for b in step.beats] == [("stone", str(s)) for s in stones]
    seen = [(b["set"]["foe.armor"], b["set"]["foe.life"], b["set"]["foe.damage_this_turn"]) for b in step.beats]
    assert seen == [(3, 7, 0), (1, 7, 2), (0, 6, 4), (0, 4, 6), (0, 2, 8), (0, 0, 10), (0, 0, 12)], "each lands as the next one leaves"
    assert step.beats[-1]["set"]["you.hearth"] == []
    assert before["foe"]["damage_this_turn"] == 0 and step.board["foe"]["damage_this_turn"] == 14 and step.board["foe"]["life"] == 0


def test_a_card_that_counts_the_match_says_how_far_it_has_counted():
    """Nothing told how many Shades Out of the Dark would bring (a stranger, 2026-12-22)."""
    game, me, foe = table("Mage", "Rogue")
    dark, = lay(game, foe, "strike_force")
    game.core.sides[foe].taken = 4
    board = GAME.board(game, SEATS[me])
    assert board["cards"][str(dark)]["now"] == 5 and "comes to 5 now" in GAME.tell(board), "taken back, it is the fifth"


COUNTED = {  # what is there beside the card, and what it then comes to
    "aimed_shot": (lambda game, me, foe: stand(game, me, "hound"), 5),
    "red_cut": (lambda game, me, foe: setattr(game.core.sides[me], "played", 1), 4),
    "shield_rush": (lambda game, me, foe: setattr(game.core.sides[me], "armor", 7), 7),
    "last_fire": (lambda game, me, foe: lay(game, me, "old_river", "trapper", "old_river"), 6),
    "iron_wall": (lambda game, me, foe: [stand(game, foe, "trapper") for _ in range(3)], 9),
    "loose_the_hounds": (lambda game, me, foe: [stand(game, foe, "trapper") for _ in range(2)], 2),
    "strike_force": (lambda game, me, foe: setattr(game.core.sides[me], "taken", 3), 3),
    "ember_blade": (lambda game, me, foe: setattr(game.core.sides[me], "melted", 2), 4),
    "lone_shadow": (lambda game, me, foe: setattr(game.core.sides[me], "played", 2), "6/6"),
}


@pytest.mark.parametrize("key", COUNTS)
def test_a_match_can_be_won_while_a_card_that_counts_is_in_a_hand_or_a_hearth(key):
    """The board of the match that had just ended asked what the card would do now, and "The match is over" was the answer: the table took
    the killing blow for a fault of the game and refused it (from 80c4757eb9 on, found 2026-12-24)."""
    for put in (hold, lay):
        for seat in (0, 1):
            game, me, foe = table()
            put(game, seat, key)
            striker = stand(game, me, "retainer")
            game.core.sides[foe].life = 1
            make(game, f"attack:{striker}:{game.core.sides[foe].hero_id}")
            assert game.core.over
            for reads in SEATS:
                assert GAME.board(game, reads)["foe" if reads == SEATS[me] else "you"]["life"] <= 0


@pytest.mark.parametrize("key", COUNTS)
def test_what_a_card_comes_to_is_what_it_then_does(key):
    """Ember Blade showed 2 in the hand and lay there with 3 (a critic's match, 2026-12-23)."""
    game, me, foe = table("Mage", "Warrior")
    g, s = game.core, game.core.sides[me]
    s.mana = 9
    [card] = hold(game, me, key)
    beside, said = COUNTED[key]
    beside(game, me, foe)
    before = GAME.board(game, "p1")
    shown = before["cards"][str(card)]
    assert shown["now"] == said
    hero = f":{g.sides[foe].hero_id}"
    ways = [a.id for a in HAND.legal(game, HAND.decision(game)) if a.id.startswith(f"play:{card}")]
    make(game, next((id for id in ways if id.endswith(hero)), ways[0]))
    after = GAME.board(game, "p1")
    own, their = ((after[w], before[w]) for w in ("you", "foe"))
    came = {"hurt": their[0]["damage_this_turn"] - their[1]["damage_this_turn"], "armor": own[0]["armor"] - own[1]["armor"],
            "board": len(own[0]["minions"]) - len(own[1]["minions"])}
    lies = after["cards"][str(card)]
    if COUNTS[key] in came:
        assert came[COUNTS[key]] == said
    else:
        assert (lies["attack"], lies["health"]) == (shown["attack"], shown["health"])


STONES = ("old_river", "coal_thrower", "moon_spark", "ember_mountain")  # a dear and a cheap minion, a spell with an Ember, a dear one
CHOOSE = sorted({k for k, d in CARDS.items() if d.target in ("own:stone", "foe:stone")} | {"pour", "feed_the_fire", "blood_rite", "star_charts", "grandmaster", "demon_gate"})


@pytest.mark.parametrize("key", CHOOSE)
def test_what_a_stone_wears_while_one_is_asked_for_is_what_choosing_it_does(key):
    """Molten Steel asked for a stone, and each wore what it costs taken back (2, 0, 3) and not the blow (5, 2, 4) (critic-14b, 2026-12-24)."""
    game, me, foe = table("Warrior", "Mage")
    g, s, them = game.core, game.core.sides[me], game.core.sides[foe]
    s.mana = 9
    for seat in (me, foe):
        lay(game, seat, *STONES)
    if key == "trapper":
        lay(game, me, next(k for k, d in CARDS.items() if d.is_trap))
    hold(game, me, "smelt", "old_river", "moon_spark")
    prey = stand(game, foe, "old_river")
    [card] = hold(game, me, key)
    says = GAME.board(game, "p1")["cards"][str(card)].get("does")
    aimed = CARDS[key].target in ("own:stone", "foe:stone")
    if not aimed:
        ways = [a.id for a in HAND.legal(game, HAND.decision(game)) if a.id.startswith(f"play:{card}")]
        make(game, next((id for id in ways if id.endswith(f":{prey}")), ways[0]))
        says = GAME.board(game, "p1")["ask"]["does"]
    if key in ("stone_breaker", "trapper"):
        assert says is None, "melted for them, or set again: nothing is counted"
        return
    picks = {(a.targets or (a.source,))[0]: a for a in HAND.legal(game, HAND.decision(game)) if (a.targets and a.source == str(card) if aimed else a.kind == "pick") and not a.disabled_reason}
    assert says and set(says) <= set(picks)
    for id, does in says.items():
        after = game.copied()
        make(after, picks[id].id)
        was, now, a = GAME.board(game, "p1"), GAME.board(after, "p1"), after.core
        lost = lambda w: now[w]["damage_this_turn"] - was[w]["damage_this_turn"]
        hit = sum(CARDS["old_river"].hp - m.hp for m in a.sides[foe].board if m.id == prey) if any(m.id == prey for m in a.sides[foe].board) else None
        n = does.get("n")
        if does["as"] == "damage":
            assert n == CARDS[next(c.key for c in was_cards(game, me) if str(c.id) == id)].cost and hit in (n, None)
        elif does["as"] == "hurts":
            assert n == lost("you")
        elif does["as"] == "armor":
            assert n == now["you"]["armor"] - was["you"]["armor"]
        elif does["as"] == "attack":
            assert n == next(m.atk for m in a.sides[me].board if m.id == card) - CARDS[key].atk
        elif does["as"] == "body":
            assert (does["attack"], does["health"]) in {(now["cards"][m]["attack"], now["cards"][m]["health"]) for m in now["you"]["minions"]}
        elif does["as"] == "cost":
            assert n in {now["cards"][c]["cost"] for c in [*now["you"]["hand"], *now["you"]["hearth"]] if now["cards"][c]["name"] == was["cards"][id]["name"]}
        else:
            assert does["as"] == "ember" and n == (2 if key == "star_charts" else 1)


def was_cards(game: Hearth, seat: int) -> list:
    s = game.core.sides[seat]
    return [*s.hand, *(x.card for x in s.hearth)]


def test_a_number_that_is_not_the_printed_one_says_why():
    """A card a trap had sent back cost 2 more, in the gold of a gain, and nothing said why (a critic's match, 2026-12-23)."""
    game, me, foe = table("Paladin", "Druid")
    g, s = game.core, game.core.sides[me]
    why = lambda id: GAME.board(game, "p1")["cards"][str(id)].get("why")
    card, = hold(game, me, "drill_captain")
    assert why(card) is None
    s.hand[0] = s.hand[0]._replace(less=-2)
    assert why(card) == "Costs 2 more than printed, since a trap sent it back."
    s.hand[0] = s.hand[0]._replace(less=1)
    assert why(card) == "Costs 1 less than printed, from lying in the hearth."
    old, = hold(game, me, "old_river")
    stand(game, me, "forest_kirin")
    lay(game, me, "forest_kirin")
    s.hand[1] = s.hand[1]._replace(less=3)
    assert why(old) == "Costs 9 less than printed: 3 from lying in the hearth, 4 from Forest Kirin, 2 from the Glow of Forest Kirin."
    one = stand(game, me, "retainer")
    assert why(one) is None
    stand(game, me, "banner_bearer")
    m = g.minion(one)[1]
    m.atk, m.hp, m.top, m.temp = m.atk + 4, m.hp + 4, m.top + 4, 1
    assert why(one) == "+4/+4 on it, +1 Attack this turn, +1 Attack from Banner Bearer."


def test_what_a_number_is_made_of_sums_to_it():
    seen = set()
    for i, cls in enumerate(CLASSES):
        game, dice = deal(cls, CLASSES[i - 1], 40 + i), random.Random(i)
        while not game.core.over:
            g = game.core
            for seat, s in enumerate(g.sides):
                for c in s.hand:
                    parts = _cheaper(g, seat, c)
                    assert c.d.cost - sum(n for n, _ in parts) == g.cost(seat, c), (c, parts)
                    seen |= {by.split()[-1] for _, by in parts}
                for m in s.board:
                    parts = _stronger(g, seat, m)
                    if CARDS[m.key].size is None:
                        assert max(0, CARDS[m.key].atk + sum(a for a, _, _ in parts)) == g.attack_of(seat, m), (m.key, parts)
                        assert CARDS[m.key].hp + sum(h for _, h, _ in parts) == m.top
                        seen |= {by.split()[-1] for _, _, by in parts}
            ways = [a for a in HAND.legal(game, HAND.decision(game)) if a.disabled_reason is None]
            make(game, min(ways, key=lambda a: (a.kind == "end", dice.random())).id)
    assert {"hearth", "words", "it", "Bearer"} <= seen


@pytest.mark.parametrize("cls, key", [("Priest", "last_rites"), ("Warrior", "hammer_ring")])
def test_a_card_burned_for_mana_need_not_hurt_your_own(cls, key):
    """With only your own minions standing its Ember had to hit one of them."""
    game, me, _ = table(cls)
    mine, (burned,) = stand(game, me, "temple_guardian"), hold(game, me, key)
    match = seated(game)
    name = CARDS[key].name
    assert [m.label for m in match.legal() if m.id.startswith("burn")] == [f"Burn {name}, Ember on your Temple Guardian (2/7)", f"Burn {name}: hurt nobody"]
    before, seen = game.core.sides[me].mana, match.preview(f"burn:{burned}")["board"]
    assert match.act(f"burn:{burned}") is None
    after = match.game.core.sides[me]
    assert after.mana == before + 1 and [(m.id, m.hp) for m in after.board] == [(mine, 7)]
    assert seen["cards"][str(mine)]["health"] == 7


def test_the_ember_of_a_card_burned_by_another_may_be_refused_too():
    game, me, _ = table("Priest")
    mine, (gleaner, _) = stand(game, me, "temple_guardian"), hold(game, me, "ash_gleaner", "last_rites")
    stone = lay(game, me, *["lantern_goblin"] * 6)[0]
    game.core.sides[me].mana = 7
    make(game, f"play:{gleaner}:{stone}")
    make(game, next(a.id for a in HAND.legal(game, HAND.decision(game)) if a.label == "Burn Last Rites"))
    none = next(a for a in HAND.legal(game, HAND.decision(game)) if not a.targets)
    assert none.label == "Hurt nobody"
    make(game, none.id)
    assert game.core.minion(mine)[1].hp == 7 and game.core.ask is None


def test_mirror_maiden_may_stay_what_she_is():
    game, me, _ = table()
    token, (maiden,) = stand(game, me, "lantern_goblin"), hold(game, me, "mirror_maiden")
    game.core.sides[me].mana = 5
    match = seated(game)
    assert [m.label for m in match.legal() if m.source == str(maiden) and m.kind == "play"] == [
        "Play Mirror Maiden on your Lantern Goblin (2/2)", "Play Mirror Maiden: copy nobody"]
    assert match.act(f"play:{maiden}") is None
    assert match.game.core.minion(maiden)[1].key == "mirror_maiden"


def bots_turn(game: Hearth, me: int, cls: str, level: str) -> list[str]:
    bot, moves = GAME.bot(SEATS[me], cls, level, 3), []
    while not game.core.over and game.core.active == me:
        a = bot.decide(game, PORT.decision(game), PORT)
        moves.append(a.id)
        assert PORT.apply(game, a).ok
    return moves


@pytest.mark.parametrize("level", ["regular", "hard"])
@pytest.mark.parametrize("cls, key", [("Priest", "last_rites"), ("Warrior", "hammer_ring")])
def test_a_bot_burns_for_the_mana_and_spares_its_own(cls, key, level):
    """The only minion its Ember could hit was its own, so it never burned the card."""
    game, me, _ = table(cls)
    goblin, (burned, guardian) = stand(game, me, "lantern_goblin"), hold(game, me, key, "temple_guardian")
    game.core.sides[me].mana = CARDS["temple_guardian"].cost - 1
    assert {f"burn:{burned}", f"play:{guardian}"} <= set(bots_turn(game, me, cls, level))
    assert goblin in [m.id for m in game.core.sides[me].board]


@pytest.mark.parametrize("level", ["regular", "hard"])
def test_a_bot_leaves_mirror_maiden_what_she_is_beside_a_smaller_minion(level):
    game, me, _ = table()
    stand(game, me, "lantern_goblin")
    maiden = hold(game, me, "mirror_maiden")[0]
    game.core.sides[me].mana, game.core.sides[me].tended = 5, "burn"
    assert f"play:{maiden}" in bots_turn(game, me, "Mage", level)


def test_every_painting_of_the_game_has_its_figure_cut_out():
    """Without an outline the whole painting is set in lead, and at the size of the table nobody sees who stands there."""
    cut = json.loads((Path(__file__).parents[2] / "frontend/src/table/games/hearthstone/glass/outlines.json").read_text())
    assert {c.art.split("/")[-1] for c in CARDS.values()} - set(cut) == set()
