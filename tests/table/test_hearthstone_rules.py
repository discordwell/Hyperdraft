"""The rules as the wiki tells them (`src/wiki/hearthstone.py`), each played on the core. Every section of its manual names its test here."""
from __future__ import annotations

import re

import pytest

from src.ai.hearthstone.port import Hearth
from src.engine.hearthstone_core import (BOARD_MAX, CARDS, DRAWS, FIRE, HAND_MAX, HEARTH_MAX, KEYWORDS, LATE_FIRE, LIFE, OPENING, SPELL, Illegal, Move,
                                         new_game)
from src.cards.hearth.decks import CLASSES, deck
from src.table.games.hearthstone import GAME
from tests.table.nine_fires import hold, lay, legal, make, refused, stand, table

END = Move("end")


def rich(game: Hearth, seat: int, mana: int = 9) -> None:
    game.core.sides[seat].mana = mana


def ids(cards) -> list[int]:
    return [c.id for c in cards]


def test_the_hearth_as_the_wiki_tells_it():
    game, me, foe = table()
    g, s = game.core, game.core.sides[me]
    [old] = lay(game, me, "old_river")
    s.mana = 2
    [new] = hold(game, me, "ember_mountain")
    g.do(Move("burn", new))
    assert s.mana == 3, "a stone gives its mana at once"
    was = CARDS["old_river"].cost
    assert g.cost(me, s.hearth[0].card) == was, "not cheaper before the next turn"
    hold(game, me, "ember_mountain")
    assert not [m for m in g.legal() if m.kind in ("burn", "take")], "one card a turn, in or out"
    g.do(END), g.do(END)
    assert g.cost(me, s.hearth[0].card) == was - CARDS["old_river"].mellow and s.mana == FIRE + 2
    s.mana -= 1  # some of it is spent
    ahead = g.mana_next(me)
    g.do(Move("take", old))
    assert g.mana_next(me) == ahead - 1, "and 1 mana less from then on (`signsOf`)"
    assert s.mana == FIRE + 1, "nothing is lost of what the hearth still gives"
    assert g.cost(me, next(c for c in s.hand if c.id == old)) == was - CARDS["old_river"].mellow
    for _ in range(12):
        g.ripen(me)
    assert g.cost(me, s.hearth[0].card) == 0

    game, me, foe = table()
    g, s = game.core, game.core.sides[me]
    lay(game, me, *["old_river"] * HEARTH_MAX)
    [moon] = hold(game, me, "falling_star")
    assert refused(game, f"burn:{moon}")
    card = s.hand.pop()
    g.burn(me, card)
    assert len(s.hearth) == HEARTH_MAX and s.grave[-1].id == moon
    assert g.sides[foe].life == LIFE - 2, "its Ember happens all the same"
    assert not s.tended
    hold(game, me, *["old_river"] * HAND_MAX)
    assert refused(game, f"take:{s.hearth[0].card.id}") == "Your hand is full"


def test_what_burned_cards_do_as_the_wiki_tells_it():
    game, me, foe = table("Mage", "Hunter")
    g, s = game.core, game.core.sides[me]
    [star] = hold(game, me, "falling_star")
    for fallen in (2, 4):
        g.do(Move("burn", star))
        assert g.sides[foe].life == LIFE - fallen
        g.do(END), g.do(END)
        g.do(Move("take", star))
        g.do(END), g.do(END)
    lay(game, me, "cloud_reader")
    assert g.spell_damage(me) == 1, "Glow works from the hearth"
    g.dim_next(me, 5)
    g.do(END), g.do(END)
    assert s.mana == FIRE, "only its own fire is left"
    g.melt(me, s.hearth[0].id)
    assert s.grave[-1].key == "cloud_reader" and g.spell_damage(me) == 0

    game, me, foe = table("Hunter", "Mage")
    g, s = game.core, game.core.sides[me]
    first, second = lay(game, me, "powder_keg", "snare", down=True)
    [never] = hold(game, me, "jaws")
    assert refused(game, f"play:{never}") == "A trap is burned, not played"
    board = GAME.board(game, "p2")
    assert first == int(board["foe"]["hearth"][0]) and str(first) not in board["cards"]
    g.do(END)
    wolf = stand(game, foe, "pack_mother")
    g.log = []
    g.do(Move("attack", wolf, s.hero_id))
    assert [n["card"] for n in g.log if n["what"] == "trap"] == [first, second], "in the order they were burned"
    assert not any(x.down for x in s.hearth)
    g.do(END)
    g.do(Move("take", first))
    g.do(END), g.do(END)
    g.do(Move("burn", first))
    assert s.hearth[-1].down


def test_a_turn_as_the_wiki_tells_it():
    game, me, foe = table()
    g, s = game.core, game.core.sides[me]
    hold(game, me, *["old_river"] * (HAND_MAX - 1))
    lost = s.deck[-2].id
    g.do(END)
    assert s.mana == 0, "what was not spent is lost"
    g.do(END)
    assert len(s.hand) == HAND_MAX and s.grave[-1].id == lost
    s.deck, s.hand = [], []
    oldest, second, last = lay(game, me, "old_river", "coal_thrower", "lantern_goblin")
    g.do(END), g.do(END)
    assert [c.id for c in s.hand] == [oldest, second] and [x.card.id for x in s.hearth] == [last] and s.life == LIFE
    s.hearth = []
    for hurt in (1 + 2, 1 + 2 + 3 + 4):
        g.do(END), g.do(END)
        assert s.life == LIFE - hurt and DRAWS == 2


def test_playing_cards_as_the_wiki_tells_it():
    game, me, foe = table("Warrior", "Mage")
    g, s = game.core, game.core.sides[me]
    rich(game, me)
    blade, other = hold(game, me, "ember_blade", "ember_blade")
    g.do(Move("play", blade))
    assert g.hero_attack(me) == CARDS["ember_blade"].atk and s.blade[1] == CARDS["ember_blade"].hp
    for left in range(CARDS["ember_blade"].hp - 1, -1, -1):
        s.swings = 0
        g.do(Move("attack", s.hero_id, g.sides[foe].hero_id))
        assert s.blade[1] == left
    assert s.weapon is None
    rich(game, me)
    g.do(Move("play", other))
    g.equip(me, g.make("ember_blade"))
    assert ids(s.grave) == [blade, other], "one worn out, one broken by the next"

    for key in (k for k, d in CARDS.items() if d.kind == "minion" and d.target.startswith("foe:minion") and not d.token):
        game, me, foe = table(CARDS[key].cls if CARDS[key].cls in CLASSES else "Mage", "Mage")
        rich(game, me)
        [card] = hold(game, me, key)
        game.core.do(Move("play", card))
        assert ids(game.core.sides[me].board) == [card], f"{key} comes with nothing to aim at"
    game, me, foe = table("Mage", "Mage")
    g = game.core
    [dear] = hold(game, me, "red_sky_dragon")
    assert refused(game, f"play:{dear}").startswith("Costs ")
    rich(game, me)
    g.do(Move("power", g.sides[me].power_id, g.sides[foe].hero_id))
    assert g.power_refusal(me) == "Once a turn"
    rich(game, me)
    [spark, more] = hold(game, me, "moon_spark", "sky_dancer")
    assert refused(game, f"play:{spark}") == "Nothing to use it on"
    for _ in range(BOARD_MAX):
        stand(game, me, "sky_dancer")
    assert refused(game, f"play:{more}") == "Your side is full"
    assert g.summon(me, "imp") == []
    assert g.cost(me, g.make("moon_spark", less=5)) == 0

    game, me, foe = table("Rogue", "Mage")  # Twin Knives could not be aimed at a hero (2026-12-22)
    g, face = game.core, game.core.sides[foe].hero_id
    rich(game, me)
    stand(game, foe, "temple_guardian")
    first, knives = hold(game, me, "red_cut", "twin_knives")
    assert Move("play", knives, face) not in g.legal(), "nothing was played before it"
    g.do(Move("play", first, face))
    assert Move("play", knives, face) in g.legal()


def test_fighting_as_the_wiki_tells_it():
    game, me, foe = table()
    g = game.core
    mine, theirs = stand(game, me, "sky_dancer"), stand(game, foe, "sky_dancer")
    g.minion(mine)[1].sick = True
    with pytest.raises(Illegal):
        g.do(Move("attack", mine, theirs))
    g.minion(mine)[1].sick = False
    g.do(Move("attack", mine, theirs))
    atk, hp = CARDS["sky_dancer"].atk, CARDS["sky_dancer"].hp
    assert [g.minion(i)[1].hp for i in (mine, theirs)] == [hp - atk] * 2
    with pytest.raises(Illegal):
        g.do(Move("attack", mine, theirs))
    g.sides[me].hero_atk = 1
    g.do(Move("attack", g.sides[me].hero_id, theirs))
    assert g.sides[me].life == LIFE - atk
    with pytest.raises(Illegal):
        g.do(Move("attack", g.sides[me].hero_id, theirs))
    g.heal(mine, 99), g.heal(g.sides[me].hero_id, 99)
    assert g.minion(mine)[1].hp == hp and g.sides[me].life == LIFE
    g.hit(mine, 1)
    g.do(END), g.do(END)
    assert g.minion(mine)[1].hp == hp - 1, "damage stays"
    g.heal(mine, 1)
    g.sides[foe].hero_atk = 5
    g.minion(mine)[1].swings = 0
    g.sides[foe].board.clear()
    g.do(Move("attack", mine, g.sides[foe].hero_id))
    assert g.minion(mine)[1].hp == hp and g.sides[foe].life == LIFE - atk

    order = [stand(game, foe, "imp"), stand(game, me, "imp"), stand(game, me, "imp")]
    for i in order:
        g.destroy(i)
    g.log = []
    g.settle()
    assert [n["id"] for n in g.log if n["what"] == "dies"] == [order[1], order[2], order[0]]


def test_words_on_minions_as_the_wiki_tells_it():
    def meet(mine: str = "", theirs: str = ""):
        """A plain minion on each side with these words, both ready."""
        game, me, foe = table()
        g = game.core
        a, b = stand(game, me, "sky_dancer"), stand(game, foe, "sky_dancer")
        for i, given in ((a, mine), (b, theirs)):
            g.minion(i)[1].kw = sum(KEYWORDS[w] for w in given.split())
        return g, me, foe, g.minion(a)[1], g.minion(b)[1]

    hero = lambda g, seat: g.sides[seat].hero_id
    g, me, foe, a, b = meet(theirs="Taunt")
    assert g.prey(me, a) == [b.id] == g.prey(me, None) and hero(g, foe) in g.targets("any:character", me)
    b.kw |= KEYWORDS["Stealth"]
    assert g.prey(me, a) == [hero(g, foe)] and b.id not in g.targets("any:minion", me) and b.id in g.targets("any:minion", foe)
    g, me, foe, a, b = meet(mine="Stealth")
    g.do(Move("attack", a.id, b.id))
    assert not a.kw & KEYWORDS["Stealth"]

    g, me, foe, a, b = meet(mine="Rush")
    a.sick = True
    assert g.ready(me, a) is None and g.prey(me, a) == [b.id]
    a.kw = KEYWORDS["Charge"]
    assert hero(g, foe) in g.prey(me, a)

    g, me, foe, a, b = meet(mine="Poison", theirs="Shield")
    a.hp = 9
    g.do(Move("attack", a.id, b.id))
    assert b.hp == b.top and not b.kw & KEYWORDS["Shield"]
    a.swings = 0
    g.do(Move("attack", a.id, b.id))
    assert b not in g.sides[foe].board
    a.swings = 0
    g.do(Move("attack", a.id, hero(g, foe)))
    assert g.sides[foe].life == LIFE - 2

    g, me, foe, a, b = meet(mine="Lifesteal Windfury")
    g.sides[me].life = 10
    b.hp = 1
    g.do(Move("attack", a.id, b.id))
    assert g.sides[me].life == 10 + CARDS["sky_dancer"].atk
    g.do(Move("attack", a.id, hero(g, foe)))
    assert g.ready(me, a) == "It has attacked"

    g, me, foe, a, b = meet()
    g.freeze(b.id)
    g.do(END)
    assert g.ready(foe, b) == "Frozen"
    g.do(END)
    assert not b.frozen


def test_winning_as_the_wiki_tells_it():
    game, me, foe = table()
    g = game.core
    g.armor(foe, 100)
    g.hit(g.sides[foe].hero_id, 101)
    assert g.sides[foe].armor == 0 and g.sides[foe].life == LIFE - 1
    g.hit(g.sides[foe].hero_id, LIFE)
    both = game.copied().core
    g.settle()
    assert g.over and g.winner == me
    both.hit(both.sides[me].hero_id, LIFE)
    both.settle()
    assert both.over and both.winner is None


def test_the_start_as_the_wiki_tells_it():
    g = new_game((deck("Mage"), deck("Rogue")), 3)
    assert [len(g.sides[i].hand) for i in (g.first, 1 - g.first)] == list(OPENING)
    late = Hearth(g.clone())
    back = ids(g.sides[g.first].hand)[:3]
    for i in back:
        g.do(Move("toss", i))
    g.do(Move("done"))
    hand = ids(g.sides[g.first].hand)
    assert len(hand) == OPENING[0] and not set(back) & set(hand)
    assert g.active == 1 - g.first
    g.do(Move("done"))
    assert g.phase == "main" and g.active == g.first
    g = late.core
    g.do(Move("done")), g.do(Move("done"))
    mana = []
    for _ in range(4):
        mana.append(g.sides[g.active].mana)
        g.do(END)
    assert mana == [FIRE, FIRE + LATE_FIRE, FIRE, FIRE]


def test_who_melts_a_stone_has_melted_it_whosever_it_was():
    """Forge Maiden says "Whenever you melt a stone", and gave no second burn for one of theirs (player, 28 December 2026): it had counted for whom the stone was."""
    game, me, foe = table("Warrior", "Rogue")
    g, mine, theirs = game.core, game.core.sides[me], game.core.sides[foe]
    stand(game, me, "forge_maiden", "forge_master")
    breaker, first, second = hold(game, me, "stone_breaker", "red_mask", "hearth_keeper")
    [stone] = lay(game, foe, "roof_runner")
    mine.mana = 9
    g.do(Move("burn", first))
    assert not any(a.kind == "burn" for a in legal(game).values())
    make(game, next(a.id for a in legal(game).values() if a.source == str(breaker) and str(stone) in a.targets))
    assert any(a.kind == "burn" and a.source == str(second) for a in legal(game).values()), "one more burn"
    assert (mine.melted, theirs.melted) == (1, 0), "Ember Blade counts it for me, and not for them"
    assert stone in {c.id for c in mine.hand}, "Master of the Forge: cards you melt go to your hand"

    game, me, foe = table("Warrior", "Rogue")
    mine, theirs = game.core.sides[me], game.core.sides[foe]
    [stone], [breaker] = lay(game, me, "old_river"), hold(game, foe, "stone_breaker")
    stand(game, me, "forge_master")
    game.core.do(END)
    theirs.mana = 9
    make(game, next(a.id for a in legal(game).values() if a.source == str(breaker) and str(stone) in a.targets))
    assert (mine.melted, theirs.melted) == (0, 1) and stone in {c.id for c in mine.grave}, "they melted it"


def test_a_spell_that_only_summons_stays_in_the_hand_when_the_side_is_full():
    """Muster shone, was taken together with its 3 mana, and nobody came; the hero power beside it said "Your side is full" (player, 29 December 2026)."""
    spells = [d for d in CARDS.values() if d.kind == SPELL and d.text.startswith("Summon")]
    assert len(spells) >= 6
    for d in spells:
        game, me, foe = table("Paladin", "Warrior")
        g, mine = game.core, game.core.sides[me]
        stand(game, me, *["retainer"] * 6), stand(game, foe, "red_mask")
        mine.taken, mine.mana = 1, 9
        [card] = hold(game, me, d.key)
        assert g.play_refusal(me, next(c for c in mine.hand if c.id == card)) == "Your side is full", d.name
        mine.board.pop()
        assert g.play_refusal(me, next(c for c in mine.hand if c.id == card)) is None, d.name


def test_a_card_says_how_many_it_summons_would_find_no_room():
    """Sworn Brothers came alone with five standing, 5 mana gone and no word before or after (player, 29 December 2026)."""
    def told(key: str, stand_there: int) -> int:
        game, me, foe = table("Paladin", "Warrior")
        stand(game, me, *["retainer"] * stand_there)
        game.core.sides[me].mana = 9
        [card] = hold(game, me, key)
        return GAME.board(game, "p1")["cards"][str(card)].get("no_room", 0)
    assert [told("sworn_brothers", n) for n in (3, 4, 5)] == [0, 0, 1]
    assert [told("muster", n) for n in (3, 4, 5)] == [0, 1, 2]


@pytest.mark.parametrize("ember", (False, True), ids=("played", "burned"))
def test_every_spell_deals_the_damage_that_stands_on_it_whatever_raises_it(ember: bool):
    """Cold Moon did 2 with Cloud Reader in the hearth, and a player took that for a fault (29 December 2026): it is printed with 1. So every spell that says how much it
    deals, at one or at all, out of the hand and out of the hearth: what is said of it is what it does, and each that raises it, in play or as a stone, adds exactly its 1."""
    def dealt(d, *by: str, back: bool = False) -> tuple[set[int], str]:
        game, me, foe = table("Mage", "Warrior")
        g, mine, theirs = game.core, game.core.sides[me], game.core.sides[foe]
        stand(game, foe, "old_river", "old_river"), stand(game, me, "old_river")
        for where in by:
            stand(game, me, where[6:]) if where.startswith("table ") else lay(game, me, where[7:])
        for m in (*mine.board, *theirs.board):
            m.hp, m.top, m.kw = 60, 60, 0
        card = (lay if back else hold)(game, me, d.key)[0]
        if back:
            g.do(Move("take", card))
        mine.mana, mine.taken = 30, 1
        held, whom = next(c for c in mine.hand if c.id == card), {theirs.hero_id, *(m.id for m in theirs.board)}
        moves = (g.burns if ember else g.plays)(me, held)
        text = GAME.board(game, "p1")["cards"][str(card)]["ember" if ember else "in_play"]
        g.log = []
        g.do(next((m for m in moves if m.target in whom), moves[0]))
        while g.ask is not None:
            g.do(Move("pick", g.ask.ids[0]))
        return {e["n"] for e in g.log if e["what"] == "hit" and e["src"] == card}, text

    spells = [d for d in CARDS.values() if d.kind == SPELL and not d.is_trap and re.search(r"\d\}? damage", (d.text.split("Ember:") + [""])[ember]) and d.key != "last_fire"]
    assert len(spells) > (4 if ember else 14)
    for d in spells:
        raises = "{" in (d.text.split("Ember:") + [""])[ember]
        plain, _ = dealt(d)
        for by in (["table cloud_reader"], ["hearth cloud_reader"], ["table storm_spirit"], ["table cloud_reader", "hearth cloud_reader"]):
            for back in (False, True) if not ember else (False,):
                did, text = dealt(d, *by, back=back)
                assert did == {n + len(by) * raises for n in plain} and did <= {int(n) for n in re.findall(r"(\d+) damage|or (\d+) if", text) for n in n if n}, (d.name, by, back, plain, did, text)
