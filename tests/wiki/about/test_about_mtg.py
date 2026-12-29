"""What `src/wiki/about/mtg.py` says of the cards of the eight decks, played on the table from a position laid by hand."""
from __future__ import annotations

import re

import pytest
from played import plays, unplayed

from src.cards import ALL_CARDS
from src.wiki import about
from src.wiki.about import mtg as said
from tests.table.mtg_table import Passer, do, labels, names, table

ELVES, CUB, LYNX, RIDDLER = "Llanowar Elves", "Badgermole Cub", "Sunspine Lynx", "Quantum Riddler"
SENTINEL, REGENT, HELLKITE, CLAW = "Sentinel of the Nameless City", "Marang River Regent", "Nova Hellkite", "Hired Claw"
WALL, REVENANT = "Demon Wall", "Qarsi Revenant"
VIVIEN = ("Vivien Reid", {"counters": {"loyalty": 5}})
ENCHANTMENTS = [n for n in said._ALL if any(t.name == "ENCHANTMENT" for t in ALL_CARDS[n].characteristics.types)]


def one(match, name: str, side: str = "") -> dict:
    """The card of this name, on this side's table if one is named."""
    board = match.board()
    there = [i for part in ("creatures", "lands", "others") for i in board[side][part]] if side else board["cards"]
    return next(board["cards"][i] for i in there if board["cards"][i]["name"] == name)


def size(match, name: str, side: str = "you") -> tuple[int, int]:
    c = one(match, name, side)
    return c["power"], c["toughness"]


def life(match) -> tuple[int, int]:
    return match.board()["you"]["life"], match.board()["foe"]["life"]


def may(match, *parts: str) -> bool:
    return any(all(p in l for p in parts) for l in labels(match))


def go(match, *parts: str) -> None:
    """The first move whose label holds all of these."""
    do(match, next(l for l in labels(match) if all(p in l for p in parts)))


def on(match) -> None:
    """Whatever is asked in between is let happen."""
    while (idle := next((l for l in labels(match) if l.startswith(("Go on without", "Let ", "No blocks"))), None)) and not match.ended:
        do(match, idle)


def attack(match, *names_: str) -> None:
    for name in names_:
        do(match, f"Attack them with {name}")
    do(match, "Declare the attack")
    if may(match, "Declare the attack"):  # something came first, and it is asked once more
        do(match, "Declare the attack")
    on(match)


def rest(match) -> None:
    """The end of my turn and all of theirs."""
    do(match, "End turn")
    on(match)
    assert match.board()["active"] == "you" and match.board()["ask"]["kind"] == "main", match.board()["ask"]


def choose(match) -> None:
    """The first that may be chosen, until it is enough."""
    while match.board()["ask"]["kind"] in ("choice", "target"):
        do(match, next((l for l in labels(match) if l.startswith("Done")), next(l for l in labels(match) if not l.startswith("Do not"))))


def held(match) -> int:
    """How many cards they hold."""
    return match.board()["foe"]["hand_size"]


def pick(match, *wants: str) -> None:
    """The first choice that names one of these, for each of them."""
    for want in wants:
        go(match, want)


# ------------------------------------------------------------------------------------------------ made out of the cards

def pays(cost: str, short: int = 0, wrong: bool = False) -> list[str]:
    """Lands that pay for it to the last mana, or for all but ``short``; or as many, and none of a colour it asks for."""
    signs, basics = re.findall(r"\{(.+?)\}", cost), dict(zip("WUBRG", ("Plains", "Island", "Swamp", "Mountain", "Forest")))
    asked = [s[0] for s in signs if s in "WUBRG" or "/" in s]
    other = next(c for c in "WUBRG" if c not in cost)
    return [basics[c] for c in ([other] * len(asked) if wrong else asked) + [other] * sum(int(s) for s in signs if s.isdigit())][short:]


@plays("mtg", *(f"Why can’t I play {n}?" for n in said.spells()))
@pytest.mark.parametrize("name", said.spells())
def test_what_a_card_costs_and_when_it_can_be_cast(name):
    answers = "waits to happen" in said._play(name)[2]
    cost = ALL_CARDS[name].mana_cost + {"Insatiable Avarice": "{2}", "Three Steps Ahead": "{2}"}.get(name, "")
    short_of = lambda lands, **how: table({"board": lands, "hand": [name], **how}, {"board": ["Gene Pollinator"]})
    cast = f"Cast {name}"
    if answers:
        assert not may(short_of(pays(cost)), cast), "nothing waits"
        return
    lands = ["Forest"] * 4 if name == "Sapling Nursery" else pays(cost)
    assert may(short_of(lands), cast)
    warp = re.search(r"^Warp (.*?)(?: \(|$)", ALL_CARDS[name].text or "", re.M)
    if warp:
        assert not may(short_of(pays(warp[1], short=1)), cast) and may(short_of(pays(warp[1])), cast)
    else:
        assert not may(short_of(lands[1:]), cast), "one mana less"
        assert not may(short_of(pays(cost, wrong=True)), cast) or name == "Ugin, Eye of the Storms", "without its colours"
    if name in said.NEEDS:
        assert not may(table({"board": lands, "hand": [name]}, {}), cast), "nothing to aim it at"
    match = table({"board": lands, "hand": [name]}, {"board": ["Gene Pollinator"]}, active="foe")
    assert (match.board()["active"] == "foe" and may(match, cast)) == said.quick(name)


def test_whose_cost_is_not_what_is_printed():
    exact = lambda name, cost, **how: may(table({"board": pays(cost), "hand": [name], **how}, {"board": ["Gene Pollinator"]}), f"Cast {name}")
    assert exact("The End", "{B}{B}", life=5) and not exact("The End", "{B}{B}", life=6)
    match = table({"board": pays("{1}{B}"), "hand": ["Bitter Triumph"]}, {"board": ["Gene Pollinator"]})
    go(match, "Cast Bitter Triumph", "Pollinator")
    choose(match)
    assert life(match)[0] == 17
    for more, may_be in (("{1}", False), ("{2}", True), ("{B}{B}", True)):
        assert exact("Insatiable Avarice", "{B}" + more) == may_be
    for more, may_be in (("", False), ("{1}", False), ("{2}", True)):
        assert exact("Three Steps Ahead", "{U}" + more) == may_be
    match = table({"board": pays("{3}{U}"), "hand": [REGENT]}, {}, active="foe")
    assert may(match, "Coil and Catch")


@plays("mtg", *(f"Can I aim {n} at the player?" for n in said._BURNS))
@pytest.mark.parametrize("name", said._BURNS)
def test_whom_a_burn_spell_may_hit(name):
    match = table({"board": ["Mountain"] * 3 + ["Plains"], "hand": [name]}, {"board": ["Fecund Greenshell", VIVIEN]})
    hit = {"any target": {"player", "creature", "walker"}, "target creature or planeswalker": {"creature", "walker"}, "target creature": {"creature"}}[said.burnt(name)]
    can = {what for what, sign in (("player", "on them"), ("creature", "Greenshell"), ("walker", "Vivien")) if may(match, f"Cast {name}", sign)}
    assert can == hit
    go(match, f"Cast {name}", "Greenshell")
    deals = int(re.search(r"It deals (\d)", said._BURNS[name])[1])
    assert one(match, "Fecund Greenshell", "foe")["damage"] == deals
    assert life(match)[0] == (23 if name == "Lightning Helix" else 20)


def test_what_more_the_burn_spells_do():
    match = table({"board": ["Mountain"] * 6, "hand": ["Shock", "Burst Lightning"]}, {"board": [REGENT, "Mightform Harmonizer"]})
    go(match, "Cast Shock", "Harmonizer"), go(match, "Cast Burst Lightning", "Harmonizer")
    assert names(match, "foe", "graveyard") == ["Mightform Harmonizer"], "2 and 2 add up"
    match = table({"board": ["Mountain"] * 2, "hand": ["Combustion Technique"], "graveyard": ["Firebending Lesson"] * 2}, {"board": ["Mightform Harmonizer"]})
    go(match, "Cast Combustion Technique")
    assert names(match, "foe", "exile") == ["Mightform Harmonizer"], "2, and 2 Lessons"
    match = table({"board": ["Mountain"] * 5, "hand": ["Firebending Lesson"]}, {"board": ["Fecund Greenshell"]})
    go(match, "Cast Firebending Lesson", "kick") if may(match, "Cast Firebending Lesson", "kick") else go(match, "Firebending Lesson", "{4}")
    assert one(match, "Fecund Greenshell", "foe")["damage"] == 5


def answered(spell: str, mine: str, *, lands: list[str], theirs: list[str], cast: str = "", **more) -> bool:
    """Whether I may counter this spell of theirs as they cast it."""
    match = table({"board": lands, "hand": [mine], **more}, {"board": theirs, "hand": [spell]}, active="foe", bot=lambda: Passer([cast or f"Cast {spell}"]))
    return may(match, f"Cast {mine}")


@plays("mtg", *(f"What can {n} counter?" for n in said._COUNTERS))
def test_what_a_spell_counters():
    lands = {"Disdainful Stroke": ["Island"] * 2, "Spell Snare": ["Island"], "Negate": ["Island"] * 2}
    their = ["Forest", "Forest", "Island", "Island", "Island", "Island", "Swamp"]
    counted = {"Disdainful Stroke": {RIDDLER, "Ouroboroid"}, "Spell Snare": {CUB, "Negate"}, "Negate": {"Stock Up"}}
    for name, can in counted.items():
        for spell in (RIDDLER, "Ouroboroid", CUB, "Stock Up"):
            assert answered(spell, name, lands=lands[name], theirs=their) == (spell in can), (name, spell)
    for name in ("Disdainful Stroke", "Spell Snare"):  # with warp, for two Islands
        assert answered(RIDDLER, name, lands=lands[name], theirs=["Island"] * 2, cast="Cast Quantum Riddler") == (name == "Disdainful Stroke")


VERGES = [n for n in said._ALL if n.endswith(" Verge")]


@plays("mtg", *(f"Why does {n} give only {said._COLOUR[said.verge(n)[0]]} mana?" for n in VERGES))
@pytest.mark.parametrize("name", VERGES)
def test_a_verge_gives_its_second_colour_only_beside_its_kinds(name):
    first, second, kinds = said.verge(name)
    for beside in ("Soulstone Sanctuary", *kinds, *(n for n in said._ALL if said._subtypes(n) & set(kinds))):
        match = table({"board": [name, beside]}, {})
        gives = {l.rsplit(" ", 1)[1] for l in labels(match) if l.startswith(f"Tap {name}")}
        assert gives == ({first, second} if beside != "Soulstone Sanctuary" else {first}), beside
    match = table({"hand": [name]}, {})
    do(match, f"Play {name}")
    assert not one(match, name).get("tapped")


PAID = [n for n in said._ALL if "you may pay 2 life" in ALL_CARDS[n].text and said._subtypes(n)]
EARLY = [n for n in said._ALL if "unless you control two or fewer other lands" in ALL_CARDS[n].text]


@plays("mtg", *(f"Pay 2 life for {n}?" for n in PAID), *(f"Why does {n} come tapped?" for n in EARLY))
def test_lands_that_come_tapped():
    for name in PAID:
        for paid in (True, False):
            match = table({"hand": [name], "board": ["Mountain"] * 4 + [LYNX]}, {})
            do(match, f"Play {name}")
            go(match, f"{name}: Pay 2 life" if paid else f"{name}: Tapped")
            assert life(match)[0] == (18 if paid else 20) and bool(one(match, name).get("tapped")) != paid
    for name in EARLY:
        for others in (2, 3):
            match = table({"hand": [name], "board": ["Mountain"] * others}, {})
            do(match, f"Play {name}")
            assert bool(one(match, name).get("tapped")) == (others == 3)


# ------------------------------------------------------------------------------------------------ red

@plays("mtg", "Does Hired Claw deal its damage when it stays home?", "Does Soulstone Sanctuary stay a creature?")
def test_hired_claw_and_soulstone_sanctuary():
    match = table({"board": [CLAW, CLAW] + ["Mountain"] * 4}, {})
    assert not may(match, "Hired Claw", "Put a +1/+1 counter")
    attack(match, "Hired Claw (1 of 2)")
    assert life(match)[1] == 20 - 1 - 2, "both deal 1, and one of them attacks"
    go(match, "Hired Claw (1 of 2)", "+1/+1 counter")
    assert not may(match, "Hired Claw (1 of 2)", "+1/+1 counter")

    match = table({"board": [(CLAW, {"tapped": True}), "Soulstone Sanctuary"] + ["Mountain"] * 4}, {})
    go(match, "Soulstone Sanctuary", "becomes")
    attack(match, "Soulstone Sanctuary")
    assert life(match)[1] == 20 - 3 - 1, "it is a Lizard too"
    assert not one(match, "Soulstone Sanctuary").get("tapped") and may(match, "Tap Soulstone Sanctuary")
    do(match, "End turn")
    assert size(match, "Soulstone Sanctuary") == (3, 3), "it stays one"
    match = table({"board": ["Soulstone Sanctuary"] + ["Swamp"] * 8, "hand": ["Unholy Annex"]}, {})
    do(match, "Cast Unholy Annex"), go(match, "Soulstone Sanctuary", "becomes"), do(match, "End turn")
    assert life(match) == (22, 18), "and a Demon"


@plays("mtg", "Why does Burnout Bashtronaut hit for twice its power?", "Burst Lightning for 2 damage, or later for 4?")
def test_bashtronaut_and_burst_lightning():
    match = table({"board": ["Burnout Bashtronaut"] + ["Mountain"] * 6, "hand": ["Shock"]}, {"board": [SENTINEL]}, bot=lambda: Passer([f"{SENTINEL} blocks"]))
    go(match, "Burnout Bashtronaut", "{2}"), go(match, "Burnout Bashtronaut", "{2}")
    assert size(match, "Burnout Bashtronaut") == (3, 1)
    attack(match, "Burnout Bashtronaut")
    assert life(match)[1] == 17, "one alone cannot block it"
    for lands, deals in ((4, 2), (5, 4)):
        match = table({"board": ["Mountain"] * lands, "hand": ["Burst Lightning"]}, {})
        kicked = [l for l in labels(match) if l.startswith("Cast Burst Lightning") and "them" in l]
        assert len(kicked) == (2 if lands == 5 else 1), kicked
        do(match, kicked[-1])
        assert life(match)[1] == 20 - deals, kicked


@plays("mtg", "Does Hexing Squelcher stop their counterspells?")
def test_hexing_squelcher():
    def cast(board: list[str], spell: str) -> bool:
        match = table({"board": board + ["Mountain"] * 6, "hand": [spell]}, {"board": ["Island"] * 3, "hand": ["Three Steps Ahead"]},
                      bot=lambda: Passer(["Cast Three Steps Ahead on your"]))
        do(match, f"Cast {spell}")
        return spell in names(match, "you", "creatures")
    assert not cast([], "Tersa Lightshatter")
    assert cast(["Hexing Squelcher"], HELLKITE) and cast([], "Hexing Squelcher")
    match = table({"board": ["Mountain"], "hand": ["Shock"]}, {"board": ["Hexing Squelcher", CLAW]})
    go(match, "Cast Shock", CLAW), go(match, "Pay")
    assert life(match)[0] == 18 and names(match, "foe", "graveyard") == [CLAW]


@plays("mtg", "Nova Hellkite with warp for 3, or wait for 5 mana?")
def test_nova_hellkite():
    match = table({"board": ["Mountain"] * 5, "hand": [HELLKITE]}, {"board": [ELVES, "Fecund Greenshell"]})
    casts = [l for l in labels(match) if l.startswith(f"Cast {HELLKITE}")]
    assert len(casts) == 2, casts
    match = table({"board": ["Mountain"] * 3, "hand": [HELLKITE], "library": ["Mountain"] * 9}, {"board": [ELVES, CUB], "library": ["Mountain"] * 9})
    go(match, f"Cast {HELLKITE}"), go(match, ELVES)
    assert names(match, "foe", "graveyard") == [ELVES]
    attack(match, HELLKITE)
    assert life(match)[1] == 16
    do(match, "End turn")
    assert names(match, "you", "exile") == [HELLKITE]
    match = table({"board": ["Mountain"] * 5, "hand": [HELLKITE], "library": ["Mountain"] * 9}, {"board": [ELVES, ELVES], "library": ["Mountain"] * 9})
    do(match, next(l for l in casts if "warp" in l.lower() or "{2}{R}" in l)), go(match, ELVES), do(match, "End turn")
    while match.board()["active"] != "you":
        do(match, next(l for l in labels(match) if l.startswith(("Let", "No blocks"))))
    go(match, f"Cast {HELLKITE}"), go(match, ELVES)
    assert names(match, "foe", "creatures") == []
    do(match, "End turn")
    assert names(match, "you", "creatures") == [HELLKITE], "now it stays"


@plays("mtg", "Why did my own Sunspine Lynx hurt me?", "Can anybody gain life while Sunspine Lynx is there?", "Is Multiversal Passage a basic land?")
def test_sunspine_lynx_and_multiversal_passage():
    match = table({"board": ["Mountain"] * 4 + ["Soulstone Sanctuary"], "hand": [LYNX, "Multiversal Passage"]}, {"board": ["Swamp", "Restless Reef", "Watery Grave"]})
    do(match, "Play Multiversal Passage"), go(match, "Swamp")
    go(match, "Pay 2 life")
    assert "Swamp" in str(one(match, "Multiversal Passage")), one(match, "Multiversal Passage")
    do(match, f"Cast {LYNX}")
    assert life(match) == (20 - 2 - 2, 20 - 2)
    match = table({"board": [LYNX, "Mountain", "Plains"], "hand": ["Lightning Helix"]}, {"board": ["Qarsi Revenant"]}, active="you")
    do(match, "Cast Lightning Helix on them")
    assert life(match) == (20, 17)
    match = table({"board": [LYNX, "Qarsi Revenant"]}, {})
    attack(match, "Qarsi Revenant")
    assert life(match) == (20, 17), "lifelink gives nothing"
    match = table({"board": ["Demolition Field", "Island", "Island"]}, {"board": ["Multiversal Passage", "Swamp"]})
    assert may(match, "Demolition Field", "Multiversal Passage") and not may(match, "Demolition Field", "their Swamp")


@plays("mtg", "What can Demolition Field destroy?")
def test_demolition_field():
    match = table({"board": ["Demolition Field", "Island", "Island"], "library": ["Island"] * 5}, {"board": ["Restless Reef"], "library": ["Swamp"] * 5}, bot=lambda: Passer(["Swamp", "Search"]))
    go(match, "Demolition Field", "Restless Reef") if may(match, "Demolition Field", "Restless Reef") else go(match, "Demolition Field")
    for _ in range(4):
        if match.board()["ask"]["kind"] == "choice":
            go(match, "Island") if may(match, "Island") else do(match, labels(match)[0])
    assert names(match, "foe", "graveyard") == ["Restless Reef"] and "Demolition Field" in names(match, "you", "graveyard")
    assert len(names(match, "you", "lands")) == 3


@plays("mtg", "Which cards should I throw away with Tersa Lightshatter?")
def test_tersa():
    match = table({"board": ["Mountain"] * 3, "hand": ["Tersa Lightshatter", "Forest", "Forest"], "library": ["Shock"] * 5}, {})
    do(match, "Cast Tersa Lightshatter")
    pick(match, "Choose your Forest (1", "Choose your Forest (2", "Done")
    assert names(match, "you", "graveyard") == ["Forest"] * 2 and names(match, "you", "hand") == ["Shock"] * 2
    for lie in (6, 7):
        match = table({"board": ["Mountain", "Tersa Lightshatter"], "graveyard": ["Shock"] * lie}, {})
        attack(match, "Tersa Lightshatter")
        assert may(match, "Cast Shock") == (lie == 7)


# ------------------------------------------------------------------------------------------------ what takes each of them away

HAND = ["Bitter Triumph", "Get Lost", "Requiting Hex", "Shoot the Sheriff"]


@plays("mtg", *(f"How do I beat {n}?" for n in said.creatures()))
@pytest.mark.parametrize("name", said.creatures())
def test_what_beats_each_creature(name):
    answer = next(a.answer for a in about.read("mtg") if a.ask == f"How do I beat {name}?")
    match = table({"board": ["Swamp"] * 6 + ["Plains"] * 2 + [VIVIEN], "hand": [*HAND, "Mountain"]}, {"board": [name, "Forest"]})
    shown = name.removeprefix("The ")
    can = [n for n in HAND if may(match, f"Cast {n}", shown)]
    assert can == said.takes(name) and all(n in answer for n in can) and ("Shoot the Sheriff does not" in answer) == ("Shoot the Sheriff" not in can)
    assert may(match, "Vivien Reid on their", shown) == ("Vivien Reid destroys it" in answer)
    p, t = size(match, name, "foe")
    assert f"It is a {p}/{t}" in answer
    go(match, "Cast Bitter Triumph", shown), choose(match), on(match)
    assert name not in names(match, "foe", "creatures") or "Aiming at it costs" in answer
    burn = {"Shock": 2, "Lightning Strike": 3, "Sear": 4}
    for spell, damage in burn.items():
        match = table({"board": ["Mountain"] * 2, "hand": [spell]}, {"board": [name]})
        go(match, f"Cast {spell}", shown), choose(match), on(match)
        assert (name not in names(match, "foe", "creatures")) == (damage >= t), (spell, name)
    assert next((s for s, damage in burn.items() if damage >= t), "too large for most burn") in answer


def test_what_there_is_to_mind_about_some_of_them():
    match = table({"board": ["Mountain"], "hand": ["Shock"]}, {"board": ["Hexing Squelcher", ELVES]})
    go(match, "Cast Shock", ELVES), choose(match), on(match)
    assert life(match) == (18, 20) and ELVES not in names(match, "foe", "creatures")
    for lands, gone in ((2, False), (6, True)):
        match = table({"board": ["Plains"] * lands, "hand": ["Get Lost"]}, {"board": ["The Unagi of Kyoshi Island"]})
        go(match, "Cast Get Lost", "Unagi"), choose(match), on(match)
        assert (names(match, "foe", "creatures") == []) == gone
    for name in (RIDDLER, HELLKITE, "Mightform Harmonizer"):
        assert re.search(r"^Warp ", ALL_CARDS[name].text, re.M)


@plays("mtg", "How do I get rid of Vivien Reid?", *(f"How do I get rid of {n}?" for n in ENCHANTMENTS), "How do I get rid of an enchantment or an artifact?")
@pytest.mark.parametrize("name", [*ENCHANTMENTS, "Soul-Guide Lantern", "Vivien Reid"])
def test_what_takes_what_is_no_creature(name):
    there = VIVIEN if name == "Vivien Reid" else name
    answer = next((a.answer for a in about.read("mtg") if a.ask == f"How do I get rid of {name}?"), "Maelstrom Pulse Vivien Reid Aang's Iceberg Seam Rip")
    hand = ["Get Lost", "Maelstrom Pulse", "Bitter Triumph", "The End", "Shoot the Sheriff", "Sear", "Aang's Iceberg", "Seam Rip"]
    lands = ["Swamp"] * 4 + ["Plains"] * 3 + ["Forest", "Mountain", "Mountain"]

    def lie():
        match = table({"board": [*lands, VIVIEN], "hand": hand}, {"board": [there]})
        for obj in match.game.state.objects.values():
            if obj.name == "Unholy Annex":
                obj.state.unlocked_doors = {"Unholy Annex"}  # as when it was cast: a room with no door open costs 0
        return match

    match = lie()
    for spell in hand[:6]:
        assert may(match, f"Cast {spell}", f"their {name}") == (spell in answer), (spell, name)
    if name != "Vivien Reid":
        assert may(match, "Vivien Reid on their", name)
        for spell in hand[6:]:
            match = lie()
            do(match, f"Cast {spell}")
            assert may(match, f"Choose their {name}") == (spell in answer or spell == name), (spell, name)
    for spell in [s for s in hand[:4] if s in answer]:
        match = lie()
        go(match, f"Cast {spell}", f"their {name}"), choose(match), on(match)
        assert name not in names(match, "foe", "others")


@plays("mtg", "Where did this token come from?")
def test_what_makes_a_token():
    answer = next(a.answer for a in about.read("mtg") if a.ask == "Where did this token come from?")
    makes = {n for n in said._ALL if re.search(r"[Cc]reates? .*token", ALL_CARDS[n].text or "")}
    assert makes == {n for n in said._ALL if n in answer}


# ------------------------------------------------------------------------------------------------ what takes, and gives back

@plays("mtg", "How do I get back what Aang's Iceberg took?", "What can Seam Rip take?", "Do I get my card back from Deep-Cavern Bat?", "What can Get Lost destroy?")
def test_what_takes_a_card_gives_it_back():
    match = table({"board": ["Plains"] * 3, "hand": ["Aang's Iceberg"]}, {"board": [SENTINEL]}, active="foe", bot=lambda: Passer(["Attack"]))
    do(match, "Cast Aang's Iceberg"), on(match) if not may(match, SENTINEL) else go(match, SENTINEL)
    on(match)
    assert names(match, "foe", "creatures") == [] and life(match)[0] == 20, "it was on its way"
    match = table({"board": ["Island"] * 5 + ["Plains"] * 5 + ["Swamp"], "hand": ["Aang's Iceberg", "Get Lost"]}, {"board": [SENTINEL, "Forest"]})
    do(match, "Cast Aang's Iceberg"), go(match, SENTINEL)
    assert names(match, "foe", "exile") == [SENTINEL]
    assert may(match, "Cast Get Lost", "Iceberg") and not may(match, "Cast Get Lost", "Forest") and not may(match, "Cast Get Lost", "Plains")
    go(match, "Cast Get Lost", "Iceberg")
    assert names(match, "foe", "creatures") == [SENTINEL] and names(match, "foe", "others") == ["Map"], "it comes as if just cast"
    assert names(match, "you", "others") == ["Map", "Map"]

    match = table({"board": ["Plains"] * 4 + ["Forest"], "hand": ["Seam Rip", "Get Lost"]}, {"board": [CUB, SENTINEL, "Swamp"]})
    do(match, "Cast Seam Rip")
    assert [l for l in labels(match) if l.startswith("Choose")] == [f"Choose their {CUB}"], "the only one that costs so little"
    go(match, CUB)
    assert names(match, "foe", "creatures") == [SENTINEL]
    go(match, "Cast Get Lost", "Seam Rip")
    assert sorted(names(match, "foe", "creatures")) == [CUB, SENTINEL, "Swamp"], "back, and it wakes a land as it comes"
    match = table({"board": ["Plains"], "hand": ["Seam Rip"]}, {"board": ["Island"] * 2, "hand": [RIDDLER]}, active="foe", bot=lambda: Passer([f"Cast {RIDDLER}"]))
    on(match)
    assert RIDDLER in names(match, "foe", "exile") + names(match, "foe", "creatures")

    match = table({"board": ["Mountain"], "hand": ["Shock", SENTINEL]}, {"board": ["Swamp"] * 2, "hand": ["Deep-Cavern Bat"]}, active="foe", bot=lambda: Passer(["Cast Deep-Cavern Bat", f"Choose their {SENTINEL}", "Done"]))
    on(match) if match.board()["ask"]["kind"] != "respond" else None
    seen = names(match, "you", "hand")
    if may(match, "Cast Shock"):
        go(match, "Cast Shock", "Bat")
        on(match)
    assert "Deep-Cavern Bat" in names(match, "foe", "graveyard") and SENTINEL in names(match, "you", "hand"), seen


def test_seam_rip_leaves_a_warped_riddler_and_takes_a_token():
    match = table({"board": ["Plains"], "hand": ["Seam Rip"], "library": ["Plains"] * 9}, {"board": ["Forest"] * 3 + [ELVES], "hand": [SENTINEL], "library": ["Forest"] * 9}, active="foe", bot=lambda: Passer([f"Cast {SENTINEL}"]))
    on(match)
    do(match, "Cast Seam Rip")
    assert {l for l in labels(match) if l.startswith("Choose")} == {f"Choose their {ELVES}", "Choose their Map"}
    match = table({"board": ["Plains"], "hand": ["Seam Rip"]}, {"board": [RIDDLER, ELVES]})
    do(match, "Cast Seam Rip")
    assert not may(match, RIDDLER), "5, however it was paid for"


@plays("mtg", "What does Day of Judgment leave standing?", "Day of Judgment now, or wait one more turn?", "What does Ultima do besides destroying?")
def test_what_all_creatures_die_from():
    stays = ["Soul-Guide Lantern", "Unholy Annex", VIVIEN]
    match = table({"board": ["Plains"] * 4 + ["Forest"] * 3 + [ELVES], "hand": ["Earthbender Ascension", "Day of Judgment"]}, {"board": [REGENT, CUB, *stays]})
    do(match, "Cast Earthbender Ascension"), go(match, "Choose your Forest (1")
    do(match, "Cast Day of Judgment")
    assert names(match, "you", "creatures") == names(match, "foe", "creatures") == [] and names(match, "you", "graveyard") == ["Day of Judgment", ELVES]
    assert len(names(match, "foe", "others")) == 3 and len(names(match, "you", "lands")) == 8, "the land is back, and the fetched one came"

    match = table({"board": ["Plains"] * 5 + [CLAW], "hand": ["Ultima", "Plains"]}, {"board": [REGENT, *stays]})
    do(match, "Cast Ultima"), on(match)
    assert names(match, "foe", "creatures") == [] and names(match, "foe", "others") == ["Unholy Annex", "Vivien Reid"], "the artifact goes too"
    assert "Plains" in names(match, "you", "hand") and match.board()["turn"] > 9, "the turn was over at once"


@plays("mtg", "How do I play around No More Lies?")
def test_no_more_lies():
    for lands, comes in ((5, False), (6, True)):
        match = table({"board": ["Mountain"] * lands, "hand": ["Tersa Lightshatter"]}, {"board": ["Island", "Plains"], "hand": ["No More Lies"]}, bot=lambda: Passer(["Cast No More Lies"]))
        do(match, "Cast Tersa Lightshatter")
        if comes:
            do(match, "No More Lies: Pay {3}")
        elif match.board()["ask"]["kind"] == "choice":
            do(match, "No More Lies: Don't pay")
        assert names(match, "you", "creatures") == ["Tersa Lightshatter"] * comes and names(match, "you", "exile") == ["Tersa Lightshatter"] * (not comes)


@plays("mtg", "When should I cast Stock Up?")
def test_stock_up_is_for_a_quiet_turn():
    match = table({"board": ["Island"] * 3, "hand": ["Stock Up", "Negate"], "library": ["Forest"] * 9}, {})
    do(match, "Cast Stock Up")
    choose(match)
    assert len(names(match, "you", "hand")) == 3 and not may(match, "Cast Negate"), "two cards more, and no mana for a counterspell"
    assert not may(table({"board": ["Island"] * 2, "hand": ["Stock Up"]}, {}), "Cast Stock Up")
    assert "Sorcery" in str(ALL_CARDS["Stock Up"].characteristics.types).title()


@plays("mtg", "Does Stock Up count as drawing cards?", "When do I draw two cards for The Unagi of Kyoshi Island?", "Quantum Riddler with warp, or wait for 5 mana?")
def test_what_counts_as_drawing():
    unagi = "The Unagi of Kyoshi Island"
    match = table({"board": ["Island"] * 3 + [RIDDLER], "hand": ["Stock Up"], "library": ["Forest"] * 9}, {"board": [unagi]})
    do(match, "Cast Stock Up")
    choose(match)
    assert names(match, "you", "hand") == ["Forest"] * 2 and held(match) == 0
    match = table({"board": ["Island"] * 5, "hand": [RIDDLER, "Forest", "Forest"], "library": ["Forest"] * 9}, {"board": [unagi], "library": ["Forest"] * 9})
    casts = [l for l in labels(match) if l.startswith(f"Cast {RIDDLER}")]
    assert len(casts) == 2, casts
    do(match, casts[0])
    assert held(match) == 0, "the first this turn"

    match = table({"board": ["Island"] * 2, "hand": [RIDDLER], "library": ["Island"] * 9}, {"board": [unagi], "library": ["Forest"] * 9})
    go(match, f"Cast {RIDDLER}")
    assert names(match, "you", "hand") == ["Island"] * 2, "an empty hand: one more"
    assert held(match) == 2, "my second card this turn"
    assert not may(match, f"Attack them with {RIDDLER}")
    rest(match)
    assert names(match, "you", "exile") == [RIDDLER]
    match = table({"board": ["Island"] * 5, "hand": [RIDDLER], "library": ["Island"] * 9}, {"library": ["Forest"] * 9})
    do(match, casts[1]), rest(match)
    before = len(names(match, "you", "hand"))
    go(match, f"Cast {RIDDLER}"), rest(match)
    assert len(names(match, "you", "hand")) > before and names(match, "you", "creatures") == [RIDDLER]
    match = table({"board": ["Mountain"] * 4, "hand": ["Shock"]}, {"board": [unagi]})
    go(match, "Cast Shock", "Unagi")
    assert match.board()["ask"]["kind"] == "choice" or "Shock" in names(match, "you", "graveyard")
    assert "damage" not in one(match, unagi) or not one(match, unagi)["damage"], "4 more, or nothing happens"
    flash = table({"board": ["Island"] * 5, "hand": [unagi]}, {"board": [ELVES]}, active="foe", bot=lambda: Passer(["Attack"]))
    assert may(flash, f"Cast {unagi}")


@plays("mtg", "Marang River Regent as a creature, or Coil and Catch?")
def test_marang_river_regent():
    match = table({"board": ["Island"] * 6, "hand": [REGENT, "Forest"], "library": ["Swamp"] * 9}, {})
    go(match, "Coil and Catch")
    choose(match)
    assert len(names(match, "you", "hand")) == 3 and match.board()["you"]["library"] == 9 - 3 + 1, "it went into the library"
    match = table({"board": ["Island"] * 6, "hand": [REGENT]}, {"board": [SENTINEL, CUB, "Forest"]})
    do(match, f"Cast {REGENT}")
    assert not may(match, "Choose their Forest")
    pick(match, SENTINEL, CUB)
    choose(match)
    assert names(match, "foe", "creatures") == [] and held(match) == 2
    match = table({"board": ["Island"] * 4, "hand": [REGENT]}, {}, active="foe", at="end_step")
    assert may(match, "Coil and Catch"), "in their turn too"


@plays("mtg", "Can I choose several lines of Three Steps Ahead?", "When should I cast Consult the Star Charts?")
def test_spells_with_more_lines():
    def lines(lands: int) -> set[str]:
        match = table({"board": ["Island"] * lands + [(CUB, {"tapped": True})], "hand": ["Three Steps Ahead"]}, {"board": ["Mountain"] * 6, "hand": [HELLKITE]}, active="foe",
                      bot=lambda: Passer([f"Cast {HELLKITE}"]))
        said_ = [l.lower() for l in labels(match) if l.startswith("Cast Three Steps Ahead")]
        return {" ".join(word for word, sign in (("counter", "counter target"), ("copy", "copy of"), ("draw", "draw two")) if sign in l) for l in said_}
    assert lines(2) == set()
    assert lines(3) == {"counter", "draw"}
    assert lines(4) == {"counter", "draw", "copy"}
    assert lines(5) == {"counter", "draw", "copy", "counter draw"}
    for lands, taken in ((3, 1), (4, 2)):
        match = table({"board": ["Island"] * lands, "hand": ["Consult the Star Charts"], "library": ["Forest"] * 9}, {}, active="foe", at="end_step")
        do(match, [l for l in labels(match) if l.startswith("Cast Consult")][-1])
        assert len(match.board()["ask"]["options"]) == lands
        choose(match)
        assert names(match, "you", "hand").count("Forest") - (match.board()["active"] == "you") == taken


# ------------------------------------------------------------------------------------------------ black

@plays("mtg", "Bitter Triumph: throw a card away, or pay 3 life?", "What can Qarsi Revenant do in the graveyard?")
def test_bitter_triumph_and_the_revenant_thrown_away_for_it():
    lands = ["Swamp"] * 9
    match = table({"board": [*lands, (ELVES, {"tapped": True})], "hand": ["Bitter Triumph", REVENANT]}, {"board": [SENTINEL, VIVIEN]})
    assert may(match, "Bitter Triumph", SENTINEL) and may(match, "Bitter Triumph", "Vivien")
    go(match, "Bitter Triumph", SENTINEL), go(match, "discard a card"), go(match, REVENANT)
    assert life(match) == (20, 20) and names(match, "foe", "graveyard") == [SENTINEL]
    go(match, REVENANT, ELVES)
    assert names(match, "you", "exile") == [REVENANT]
    do(match, "End turn"), on(match)
    attack(match, ELVES)
    assert life(match) == (21, 19), "it heals from now on, and not for this turn only"
    match = table({"board": lands, "graveyard": [REVENANT]}, {"board": [ELVES]}, active="foe", at="end_step")
    assert match.board()["active"] == "you" and may(match, REVENANT), "only in my main phase: nothing is asked in their turn"
    match = table({"board": lands, "hand": ["Bitter Triumph", REVENANT]}, {"board": [SENTINEL]})
    go(match, "Bitter Triumph"), go(match, "pay 3 life")
    assert life(match) == (17, 20) and names(match, "you", "hand") == [REVENANT]


@plays("mtg", "How can Demon Wall attack?", "Should I put the -1/-1 counter for Requiting Hex?")
def test_demon_wall_and_requiting_hex():
    match = table({"board": ["Swamp"] * 6 + [WALL]}, {})
    assert not may(match, "Attack")
    go(match, WALL, "{5}{B}")
    assert size(match, WALL) == (5, 5) and may(match, f"Attack them with {WALL}")
    for top, comes in (("Shock", True), ("Swamp", False)):
        match = table({"board": ["Forest"] * 4 + [WALL], "hand": [SENTINEL], "library": [top] * 5}, {})
        do(match, f"Cast {SENTINEL}"), go(match, "Map", WALL)
        if may(match, "Map: "):
            go(match, "Map: ")
        assert may(match, f"Attack them with {WALL}") == comes
    match = table({"board": ["Swamp", WALL, ELVES], "hand": ["Requiting Hex"]}, {"board": [SENTINEL, CUB, CLAW]})
    assert not may(match, "Requiting Hex", SENTINEL)
    go(match, "Requiting Hex", "blight", CUB), go(match, WALL)
    assert life(match) == (22, 20) and names(match, "foe", "graveyard") == [CUB]
    assert size(match, WALL) == (2, 2) and may(match, f"Attack them with {WALL}")
    match = table({"board": ["Swamp", WALL, ELVES], "hand": ["Requiting Hex"]}, {"board": [CUB]})
    go(match, "Requiting Hex", "blight", CUB), go(match, ELVES)
    assert ELVES in names(match, "you", "graveyard")


@plays("mtg", "Which creatures can Shoot the Sheriff not kill?")
def test_shoot_the_sheriff():
    all_ = [n for n in said._ALL if "Creature" in str(ALL_CARDS[n].characteristics.types).title()]
    match = table({"board": ["Swamp"] * 6, "hand": ["Shoot the Sheriff"]}, {"board": [*all_, "Soulstone Sanctuary"] + ["Mountain"] * 4})
    safe = {n for n in all_ if not may(match, "Shoot the Sheriff", n.removeprefix("The "))}
    assert safe == set(said.outlaws()) == {CLAW}
    match = table({"board": ["Swamp"] * 2, "hand": ["Shoot the Sheriff"]}, {"board": ["Soulstone Sanctuary"] + ["Mountain"] * 4}, active="foe", bot=lambda: Passer(["Soulstone Sanctuary: "]))
    assert not may(match, "Shoot the Sheriff")


@plays("mtg", "When does The End cost less?", "What do I get for the evidence at Deadly Cover-Up?")
def test_what_takes_every_copy():
    copies = {"board": [ELVES], "hand": [ELVES, "Forest"], "graveyard": [ELVES], "library": [ELVES, ELVES] + ["Forest"] * 9}

    def every(match) -> None:
        while match.board()["ask"]["kind"] in ("choice", "target") and may(match, ELVES):
            go(match, ELVES) if any(ELVES in l and not l.startswith("Do not") for l in labels(match)) and not may(match, "Do not choose") else do(match, next((l for l in labels(match) if l.startswith("Choose")), "Done"))
        if may(match, "Done"):
            go(match, "Done")
    for left in (6, 5):
        match = table({"board": ["Swamp"] * 2, "hand": ["The End"], "life": left}, dict(copies))
        assert may(match, "Cast The End") == (left == 5)
    go(match, "Cast The End"), every(match)
    assert names(match, "foe", "exile") == [ELVES] * 5 and held(match) == 2, "one card drawn for the one out of the hand"

    match = table({"board": ["Swamp"] * 5, "hand": ["Deadly Cover-Up"], "graveyard": ["Doomsday Excruciator"]}, dict(copies))
    do(match, "Cast Deadly Cover-Up (collect evidence 6)"), go(match, "Doomsday Excruciator")
    every(match)
    assert names(match, "foe", "creatures") == [] and names(match, "foe", "exile") == [ELVES] * 5
    match = table({"board": ["Swamp"] * 5 + [CUB], "hand": ["Deadly Cover-Up"]}, {"board": [REGENT]})
    do(match, "Cast Deadly Cover-Up")
    assert names(match, "you", "creatures") == names(match, "foe", "creatures") == []


@plays("mtg", "Why do I lose 2 life every turn?")
def test_unholy_annex():
    match = table({"board": ["Swamp"] * 3, "hand": ["Unholy Annex"]}, {})
    do(match, "Cast Unholy Annex"), do(match, "End turn")
    assert life(match) == (18, 20) and len(names(match, "you", "hand")) == 2, "its card, and that of my next turn"
    match = table({"board": ["Swamp"] * 3 + [WALL], "hand": ["Unholy Annex"]}, {})
    do(match, "Cast Unholy Annex"), do(match, "End turn")
    assert life(match) == (22, 18)
    match = table({"board": ["Swamp"] * 8, "hand": ["Unholy Annex"]}, {})
    do(match, "Cast Unholy Annex"), go(match, "Unlock Ritual Chamber")
    assert size(match, "Demon") == (6, 6)


@plays("mtg", "How long do I live after Doomsday Excruciator?")
def test_doomsday_excruciator():
    match = table({"board": ["Swamp"] * 2}, {"board": ["Swamp"] * 6, "hand": ["Doomsday Excruciator"], "library": ["Swamp"] * 30}, active="foe", bot=lambda: Passer(["Cast Doomsday Excruciator"]))
    on_ = lambda: next((l for l in labels(match) if l.startswith(("Go on without", "Let ", "No blocks", "End turn"))), None)
    left = []
    while not match.ended:
        board = match.board()
        if board["ask"]["kind"] == "main" and (not left or left[-1] != (board["you"]["library"], board["foe"]["library"])):
            left.append((board["you"]["library"], board["foe"]["library"]))
        do(match, on_())
    assert left[0] == (5, 6) and match.ended.winner == match.board()["you"]["id"], left  # theirs is empty first
    assert [a for a, _ in left] == list(range(5, 5 - len(left), -1)), "one card a turn: six turns, and the seventh would be too many"


@plays("mtg", "Does Harvester of Misery hit my own creatures?", "Who should draw the three cards of Insatiable Avarice?")
def test_harvester_and_avarice():
    hand = {"board": ["Swamp"] * 5 + [CUB], "hand": ["Harvester of Misery"]}
    match = table(hand, {"board": [ELVES, SENTINEL]})
    do(match, "Cast Harvester of Misery")
    assert names(match, "you", "creatures") == ["Harvester of Misery"] and names(match, "foe", "creatures") == [SENTINEL] and size(match, SENTINEL, "foe") == (1, 2)
    match = table(hand, {"board": [ELVES, SENTINEL]}, active="foe", at="end_step")
    go(match, "Harvester of Misery", ELVES)
    assert names(match, "foe", "creatures") == [SENTINEL] and CUB in names(match, "you", "creatures")

    draw, both = "Target player draws three", "Search your library"
    for me, them, lands in ((20, 3, 3), (20, 20, 5)):
        match = table({"board": ["Swamp"] * lands, "hand": ["Insatiable Avarice"], "library": ["Swamp"] * 9 + ["Shock"], "life": me}, {"life": them})
        lines = [l for l in labels(match) if l.startswith("Cast Insatiable Avarice")]
        if them == 3:
            do(match, next(l for l in lines if "on them" in l and draw in l))
            assert match.ended and match.ended.winner == match.board()["you"]["id"]
        else:
            do(match, next(l for l in lines if "on you" in l and draw in l and both in l)), go(match, "Choose your Shock")
            assert life(match) == (17, 20) and names(match, "you", "hand").count("Shock") == 1 and len(names(match, "you", "hand")) == 3


# ------------------------------------------------------------------------------------------------ green

@plays("mtg", "Why does one elf give two mana?", "Is Llanowar Elves worth a kill spell?", "When does Sentinel of the Nameless City bring a Map?")
def test_the_elf_the_cub_and_the_sentinel():
    for others, gives in (([], 1), ([CUB], 2)):
        match = table({"board": [ELVES, "Forest", *others], "hand": [SENTINEL]}, {"board": [CLAW]})
        assert may(match, f"Cast {SENTINEL}") == bool(others), "three mana out of one land and one elf"
    match = table({"board": ["Forest"] * 4, "hand": [SENTINEL], "library": ["Forest"] * 9}, {"board": [ELVES]})
    do(match, f"Cast {SENTINEL}")
    assert names(match, "you", "others") == ["Map"]
    rest(match)
    attack(match, SENTINEL)
    assert names(match, "you", "others") == ["Map"] * 2 and not one(match, SENTINEL).get("tapped")
    go(match, "Map", SENTINEL)
    assert "Forest" in names(match, "you", "hand"), "a land goes to the hand"


def lay(match, name: str, *wants: str) -> None:
    """Lay this land, and give what it brings to each of these in turn."""
    do(match, f"Play {name}")
    pick(match, *wants)


@plays("mtg", "When should I pay 5 mana for Bristly Bill, Spine Sower?", "Does Fabled Passage count once or twice for Sazh's Chocobo?",
       "Do two lands in one turn double twice with Mightform Harmonizer?", "When does the land from Fabled Passage come ready?")
def test_cards_that_grow_with_lands():
    bill, chocobo, harmonizer = "Bristly Bill, Spine Sower", "Sazh's Chocobo", "Mightform Harmonizer"
    match = table({"board": ["Forest"] * 5 + [bill, ELVES], "hand": ["Forest"]}, {"board": [CUB]})
    lay(match, "Forest", ELVES)
    assert size(match, ELVES) == (2, 2)
    go(match, bill, "{3}{G}{G}")
    assert (size(match, ELVES), size(match, bill)) == ((3, 3), (2, 2))

    for lands in (2, 3):
        match = table({"board": ["Forest"] * lands + [harmonizer, chocobo], "hand": ["Fabled Passage"], "library": ["Forest"] * 9}, {})
        lay(match, "Fabled Passage", harmonizer)
        assert (size(match, harmonizer), size(match, chocobo)) == ((8, 4), (1, 2))
        go(match, "Fabled Passage: ")
        if may(match, "Choose your Forest"):
            go(match, "Choose your Forest")
        pick(match, harmonizer)
        assert (size(match, harmonizer), size(match, chocobo)) == ((16, 4), (2, 3))
        board = match.board()
        assert sum(bool(board["cards"][i].get("tapped")) for i in board["you"]["lands"]) == (lands == 2), "four lands with the new one: it is ready"


@plays("mtg", "When does Earthbender Ascension start to give counters?", "Which lands can I lay with Icetill Explorer?", "Which creatures bring a card with Fecund Greenshell?")
def test_ascension_icetill_explorer_and_greenshell():
    match = table({"board": ["Forest"] * 7 + [ELVES], "hand": ["Icetill Explorer", "Earthbender Ascension", "Fabled Passage"], "library": ["Forest"] * 12}, {})
    do(match, "Cast Icetill Explorer"), do(match, "Cast Earthbender Ascension"), go(match, "Choose your Forest (1")
    quest = lambda: one(match, "Earthbender Ascension")["counters"]["quest"]
    assert quest() == 1, "the land it fetched"
    lay(match, "Fabled Passage"), go(match, "Fabled Passage: ")
    if may(match, "Choose your Forest"):
        go(match, "Choose your Forest")
    assert quest() == 3 and size(match, ELVES) == (1, 1)
    assert may(match, "Play Fabled Passage"), "out of the graveyard"
    lay(match, "Fabled Passage", ELVES)
    assert quest() == 4 and size(match, ELVES) == (2, 2)
    assert not may(match, "Play "), "two lands in a turn"
    assert names(match, "you", "graveyard") == ["Forest"] * 4, "each land takes one from the library"

    match = table({"board": ["Forest"] * 9, "hand": ["Fecund Greenshell", "Forest"], "library": ["Shock", "Forest", "Forest", "Shock"]}, {})
    do(match, "Cast Fecund Greenshell")
    assert "Shock" in names(match, "you", "hand")
    match = table({"board": ["Forest"] * 9 + ["Fecund Greenshell"], "hand": ["Icetill Explorer", "Sazh's Chocobo", CUB], "library": ["Forest", "Shock", "Forest"]}, {})
    do(match, "Cast Icetill Explorer")
    assert may(match, "Fecund Greenshell: Into your hand")
    go(match, "Fecund Greenshell: Onto the battlefield")
    assert size(match, "Fecund Greenshell") == (6, 8), "ten lands"
    do(match, "Cast Sazh's Chocobo")
    assert may(match, "Fecund Greenshell: Into your hand")
    match = table({"board": ["Forest"] * 3 + ["Fecund Greenshell"], "hand": ["Demon Wall", CUB], "library": ["Shock"] * 4}, {})
    do(match, f"Cast {CUB}")
    if may(match, "Choose your Forest"):
        go(match, "Choose your Forest")
    assert "Shock" not in names(match, "you", "hand"), "2 and 2 is not enough"


@plays("mtg", "How much does Sapling Nursery cost?")
def test_sapling_nursery():
    for forests, others, may_ in ((3, 2, False), (4, 0, True), (6, 0, True), (2, 4, True), (1, 6, True), (1, 5, False)):
        match = table({"board": ["Forest"] * forests + ["Mountain"] * others, "hand": ["Sapling Nursery"]}, {})
        assert may(match, "Cast Sapling Nursery") == (forests + others >= max(8 - forests, 2) and forests >= 2 or forests + others >= 8), (forests, others)
    match = table({"board": ["Forest"] * 6, "hand": ["Sapling Nursery", "Forest"]}, {"board": [REGENT]})
    do(match, "Cast Sapling Nursery")
    board = match.board()
    assert sum(bool(board["cards"][i].get("tapped")) for i in board["you"]["lands"]) == 2
    lay(match, "Forest")
    assert size(match, "Treefolk") == (3, 4)


@plays("mtg", "What should I do first with Vivien Reid?", "How much does Craterhoof Behemoth give?", "How much should I pay for X in Nature's Rhythm?")
def test_vivien_craterhoof_and_natures_rhythm():
    match = table({"board": [VIVIEN], "library": ["Shock", ELVES, "Forest", "Shock"]}, {"board": ["Unholy Annex", "Soul-Guide Lantern", REGENT, CUB]})
    hits = {n for n in ("Unholy Annex", "Soul-Guide Lantern", REGENT, CUB) if may(match, "Vivien Reid on their", n)}
    assert hits == {"Unholy Annex", "Soul-Guide Lantern", REGENT}
    go(match, "Vivien Reid: +1")
    assert {n for n in ("Shock", ELVES, "Forest") if may(match, "Choose your", n)} == {ELVES, "Forest"}
    match = table({"board": [VIVIEN]}, {"board": [CLAW]}, active="foe", bot=lambda: Passer(["Attack your Vivien"]))
    on(match)
    assert one(match, "Vivien Reid")["loyalty"] < 5, "she can be attacked"

    match = table({"board": ["Forest"] * 8 + [ELVES, ELVES, CUB, CUB], "hand": ["Craterhoof Behemoth"]}, {})
    do(match, "Cast Craterhoof Behemoth")
    assert size(match, "Craterhoof Behemoth") == (10, 10) and size(match, CUB) == (7, 7), "five creatures, +5/+5 each"
    match = table({"board": ["Forest"] * 10 + [CUB], "hand": ["Nature's Rhythm"], "library": ["Craterhoof Behemoth", "Ouroboroid", "Forest"]}, {})
    lines = [l for l in labels(match) if l.startswith("Cast Nature's Rhythm")]
    do(match, next(l for l in lines if l.endswith("X = 8")))
    assert may(match, "Craterhoof") and may(match, "Ouroboroid")
    go(match, "Craterhoof")
    assert "Craterhoof Behemoth" in names(match, "you", "creatures")
    match = table({"board": ["Forest"] * 6, "hand": ["Nature's Rhythm"], "library": ["Craterhoof Behemoth", "Ouroboroid"]}, {})
    do(match, next(l for l in labels(match) if l.startswith("Cast Nature's Rhythm") and l.endswith("X = 4")))
    assert names(match, "you", "creatures") == ["Ouroboroid"], "X is 4, so the Behemoth is no choice"
    match = table({"board": ["Forest"] * 6 + ["Fecund Greenshell"], "graveyard": ["Nature's Rhythm"], "library": ["Ouroboroid"]}, {})
    again = [l for l in labels(match) if l.startswith("Cast Nature's Rhythm")]
    assert max(int(l[-1]) for l in again if "tapping" not in l) == 2 and max(int(l[-1]) for l in again if "tapping" in l) == 6, "the Greenshell pays 4"


@plays("mtg", "What is Formidable Speaker good for?", "How does Gene Pollinator give mana?", "When does Keen-Eyed Curator get +4/+4?")
def test_speaker_pollinator_and_curator():
    match = table({"board": ["Forest"] * 4, "hand": ["Formidable Speaker", "Forest"], "library": ["Shock", "Ouroboroid", CUB]}, {})
    do(match, "Cast Formidable Speaker"), go(match, "Choose your Forest in hand")
    assert may(match, "Ouroboroid") and may(match, CUB) and not may(match, "Shock")
    go(match, "Ouroboroid")
    assert "Ouroboroid" in names(match, "you", "hand")
    match = table({"board": ["Forest", "Formidable Speaker", (ELVES, {"tapped": True})]}, {})
    go(match, "Formidable Speaker on your", ELVES)
    assert not one(match, ELVES).get("tapped")

    match = table({"board": ["Forest", "Gene Pollinator"], "hand": [ELVES, "Shock"]}, {})
    do(match, f"Cast {ELVES}")
    assert may(match, "Cast Shock"), "it taps itself and the Elves that came just now"
    match = table({"board": ["Gene Pollinator"], "hand": ["Shock"]}, {})
    assert not may(match, "Cast Shock"), "alone it gives nothing"
    match = table({"board": ["Forest", (ELVES, {"tapped": True})], "hand": ["Gene Pollinator", "Shock"]}, {})
    do(match, "Cast Gene Pollinator")
    assert not may(match, "Cast Shock")

    match = table({"board": ["Forest"] * 4 + ["Keen-Eyed Curator"], "graveyard": ["Shock", "Forest"]}, {"graveyard": [ELVES, "Stock Up"]})
    for name in ("Shock", "Forest", ELVES, "Stock Up"):
        assert size(match, "Keen-Eyed Curator") == (3, 3)
        go(match, "Keen-Eyed Curator on", name)
    assert size(match, "Keen-Eyed Curator") == (7, 7)


@plays("mtg", "When do the counters of Ouroboroid come?", "When does Spider Manifestation untap?", "What does Analyze the Pollen find?", "Which line of Iroh's Demonstration should I take?")
def test_ouroboroid_spider_pollen_and_iroh():
    match = table({"board": ["Forest"] * 4 + [ELVES], "hand": ["Ouroboroid"], "library": ["Forest"] * 9}, {"library": ["Forest"] * 9})
    do(match, "Cast Ouroboroid")
    sizes = []
    for _ in range(3):
        attack(match, ELVES)
        sizes.append(size(match, "Ouroboroid"))
        rest(match)
    assert sizes == [(2, 4), (4, 6), (8, 10)], "also in the turn it came: 1, then 2, then 4"

    spider = "Spider Manifestation"
    match = table({"board": ["Forest"] * 4 + [spider], "hand": ["Fecund Greenshell", "Shock"], "library": ["Shock"] * 9}, {})
    assert may(match, "Cast Fecund Greenshell"), "with the mana of the spider"
    do(match, "Cast Fecund Greenshell")
    assert not one(match, spider).get("tapped") and may(match, "Cast Shock")

    for evidence, finds in ((False, {"Forest"}), (True, {"Forest", "Restless Reef", CUB})):
        match = table({"board": ["Forest"], "hand": ["Analyze the Pollen"], "graveyard": ["Craterhoof Behemoth"], "library": ["Forest", "Forest", "Restless Reef", CUB, "Shock"]}, {})
        do(match, next(l for l in labels(match) if l.startswith("Cast Analyze") and ("evidence" in l) == evidence))
        if evidence:
            go(match, "Craterhoof")
            assert {n for n in ("Forest", "Restless Reef", CUB, "Shock") if may(match, "Choose your", n)} == finds
        else:
            assert "Forest" in names(match, "you", "hand") or not (may(match, CUB) or may(match, "Restless Reef"))

    match = table({"board": ["Mountain"] * 2 + [ELVES], "hand": ["Iroh's Demonstration"]}, {"board": [ELVES, "Deep-Cavern Bat", SENTINEL, VIVIEN]})
    assert not may(match, "Demonstration", "Vivien") and not may(match, "Demonstration", "on them")
    go(match, "Deal 1 damage")
    assert names(match, "foe", "creatures") == [SENTINEL] and names(match, "you", "creatures") == [ELVES]
    match = table({"board": ["Mountain"] * 2, "hand": ["Iroh's Demonstration"]}, {"board": [SENTINEL]})
    go(match, "Demonstration on their", SENTINEL)
    assert names(match, "foe", "creatures") == []
    match = table({"board": ["Mountain"] * 2, "hand": ["Iroh's Demonstration"]}, {"board": [SENTINEL]}, active="foe", at="end_step")
    assert match.board()["active"] == "you", "their turn went by, and I was not asked"


# ------------------------------------------------------------------------------------------------ blue, and several colours

@plays("mtg", "When do I draw with Gran-Gran?", "What do the levels of Stormchaser's Talent give?")
def test_gran_gran_and_the_talent():
    match = table({"board": ["Gran-Gran"], "hand": ["Shock"], "library": ["Forest"] * 9}, {})
    do(match, "Attack them with Gran-Gran"), do(match, "Declare the attack"), go(match, "Choose your Shock")
    assert names(match, "you", "hand") == ["Forest"] and names(match, "you", "graveyard") == ["Shock"]
    for lessons in (2, 3):
        match = table({"board": ["Gran-Gran"] + ["Island"] * 2, "graveyard": ["Firebending Lesson"] * lessons, "hand": ["Stock Up"]}, {})
        assert may(match, "Cast Stock Up") == (lessons == 3)

    match = table({"board": ["Island"] * 11 + ["Mountain"] * 2, "graveyard": ["Stock Up", ELVES], "hand": ["Stormchaser's Talent", "Shock"]}, {})
    do(match, "Cast Stormchaser's Talent")
    assert names(match, "you", "creatures") == ["Otter"] and may(match, "Talent: {3}{U}") and not may(match, "Talent: {5}{U}")
    go(match, "Talent: {3}{U}"), go(match, "Stock Up")
    assert "Stock Up" in names(match, "you", "hand")
    go(match, "Talent: {5}{U}"), do(match, "Cast Shock on them")
    assert names(match, "you", "creatures") == ["Otter"] * 2


@plays("mtg", "What can Jeskai Revelation send back?", "What does Maelstrom Pulse destroy?", "How do I get rid of Ugin, Eye of the Storms?")
def test_revelation_pulse_and_ugin():
    lands, shell = ["Island"] * 3 + ["Mountain"] * 2 + ["Plains"] * 2, "Fecund Greenshell"
    match = table({"board": lands, "hand": ["Jeskai Revelation"]}, {"board": ["Forest"] * 6, "hand": [shell]}, active="foe", bot=lambda: Passer([f"Cast {shell}"]))
    assert may(match, "Jeskai Revelation on their Forest")
    go(match, "Jeskai Revelation on their", shell, "and them")
    assert held(match) == 1 and shell not in names(match, "foe", "creatures") + names(match, "foe", "graveyard") and life(match) == (24, 16)
    assert names(match, "you", "creatures") == ["Monk"] * 2
    match = table({"board": ["Mistrise Village"] + ["Island"] * 7, "hand": [REGENT]}, {"board": lands, "hand": ["Jeskai Revelation"]}, bot=lambda: Passer([f"Cast Jeskai Revelation on your {REGENT}"]))
    go(match, "Mistrise Village: "), do(match, f"Cast {REGENT}"), on(match)
    assert names(match, "you", "hand") == [REGENT], "nothing countered it, and still it is back"

    match = table({"board": ["Swamp", "Swamp", "Forest", ELVES], "hand": ["Maelstrom Pulse"]}, {"board": ["Swamp", ELVES, ELVES, CUB]})
    assert not may(match, "Pulse on their Swamp")
    go(match, "Pulse on their", ELVES)
    assert names(match, "you", "creatures") == [] and names(match, "foe", "creatures") == [CUB]

    ugin = "Ugin, Eye of the Storms"
    match = table({"board": ["Island"] * 7, "hand": [ugin]}, {"board": ["Swamp", ELVES, "Unholy Annex", "Soul-Guide Lantern"]})
    do(match, f"Cast {ugin}")
    assert may(match, "Choose their", ELVES) and may(match, "Choose their Unholy Annex") and not may(match, "Choose their Swamp") and not may(match, "Lantern")
    go(match, "Choose their", ELVES)
    assert names(match, "foe", "exile") == [ELVES] and one(match, ugin)["loyalty"] == 7
    for spell in ("Get Lost", "Maelstrom Pulse", "Bitter Triumph", "The End"):
        match = table({"board": ["Swamp"] * 4 + ["Forest"] * 2 + ["Plains"] * 2, "hand": [spell]}, {"board": [(ugin, {"counters": {"loyalty": 7}})]})
        assert may(match, f"Cast {spell} on their", ugin), spell
    match = table({"board": [SENTINEL]}, {"board": [(ugin, {"counters": {"loyalty": 7}})]})
    go(match, "Attack their", ugin), do(match, "Declare the attack"), on(match)
    assert one(match, ugin, "foe")["loyalty"] == 4 and life(match)[1] == 20
    match = table({"board": ["Island"] * 7, "hand": [ugin]}, {"board": ["Island"] * 3 + [ELVES], "hand": ["Three Steps Ahead"]}, bot=lambda: Passer(["Cast Three Steps Ahead on your"]))
    do(match, f"Cast {ugin}"), go(match, "Choose their", ELVES), on(match)
    assert names(match, "you", "others") == [] and names(match, "foe", "exile") == [ELVES], "countered, and the elf is gone all the same"


# ------------------------------------------------------------------------------------------------ lands

@plays("mtg", "How do I attack with Restless Anchorage?", "How do I attack with Restless Cottage?", "How do I attack with Restless Reef?", "Can a land I wake with Ba Sing Se attack at once?")
def test_lands_that_attack():
    for name, lands, cost, stands, brings in (("Restless Anchorage", ["Plains", "Island", "Island"], 3, (2, 3), "Map"), ("Restless Cottage", ["Swamp", "Forest"] * 2, 4, (4, 4), "Food"),
                                              ("Restless Reef", ["Swamp", "Island"] * 2, 4, (4, 4), "")):
        match = table({"board": [*lands, name], "graveyard": ["Shock"]}, {"library": ["Forest"] * 9})
        assert len(lands) == cost
        go(match, f"{name}: ")
        assert size(match, name) == stands
        do(match, f"Attack them with {name}"), do(match, "Declare the attack")
        if name == "Restless Cottage":
            go(match, "Choose your Shock")
            assert names(match, "you", "exile") == ["Shock"]
        elif name == "Restless Reef":
            go(match, "Choose them")
            assert names(match, "foe", "graveyard") == ["Forest"] * 4
        on(match) if match.board()["ask"]["kind"] != "main" else None
        assert life(match)[1] == 20 - stands[0] and one(match, name)["tapped"] and names(match, "you", "others") == ([brings] if brings else [])
        do(match, "End turn")
        assert name not in names(match, "you", "creatures")
        match = table({"board": lands, "hand": [name], "library": ["Forest"] * 9}, {})
        do(match, f"Play {name}")
        assert one(match, name)["tapped"]
        assert may(table({"board": [*lands, name]}, {"board": [SENTINEL]}, active="foe", bot=lambda: Passer(["Attack"])), f"{name}: "), "in their turn, to block"

    match = table({"board": ["Forest"] * 4 + ["Ba Sing Se"], "hand": ["Shock"]}, {})
    go(match, "Ba Sing Se: "), go(match, "Choose your Forest (4")
    assert may(match, "Attack them with Forest")
    attack(match, "Forest")
    assert life(match)[1] == 18


@plays("mtg", "How do I use Mistrise Village against a counterspell?", "What is Escape Tunnel good for?")
def test_mistrise_village_and_escape_tunnel():
    for helped in (True, False):
        match = table({"board": ["Mistrise Village"] + ["Mountain"] * 3 + ["Island"], "hand": ["Tersa Lightshatter"]}, {"board": ["Island"] * 3, "hand": ["Three Steps Ahead"]},
                      bot=lambda: Passer(["Cast Three Steps Ahead on your"]))
        if helped:
            go(match, "Mistrise Village: {U}")
        do(match, "Cast Tersa Lightshatter"), on(match) if not may(match, "Discard nothing") else None
        assert ("Tersa Lightshatter" in names(match, "you", "creatures")) == helped
    match = table({"board": ["Forest"] * 6 + ["Escape Tunnel", CUB, SENTINEL, "Bristly Bill, Spine Sower"], "hand": ["Forest"]}, {"board": [REGENT]}, bot=lambda: Passer([f"{REGENT} blocks"]))
    assert not may(match, "Escape Tunnel on your", SENTINEL)
    go(match, "Escape Tunnel on your", CUB), lay(match, "Forest", CUB)
    assert size(match, CUB) == (3, 3)
    attack(match, CUB)
    assert life(match)[1] == 17


# ------------------------------------------------------------------------------------------------ about no one card

@plays("mtg", "How does my speed go up?")
def test_speed():
    speed, more = lambda m: m.board()["you"]["speed"], {"library": ["Forest"] * 9}
    match = table({"board": ["Mountain"] * 6, "hand": ["Shock"] * 3 + ["Burnout Bashtronaut"], **more}, more)
    go(match, "Shock", "on them")
    assert speed(match) == 0, "nobody has a speed yet"
    do(match, "Cast Burnout Bashtronaut")
    assert speed(match) == 1
    go(match, "Shock", "on them"), go(match, "Shock", "on them")
    assert speed(match) == 2, "once a turn"
    for then in (3, 4, 4):
        rest(match)
        attack(match, "Burnout Bashtronaut")
        assert speed(match) == then
    match = table({"board": ["Mountain"] * 5, "hand": ["Burnout Bashtronaut", "Shock"], **more}, more, bot=lambda: Passer(["Nothing"]))
    do(match, "Cast Burnout Bashtronaut"), do(match, "End turn")
    while match.board()["active"] != "foe":
        do(match, next(l for l in labels(match) if l.startswith("Go on")))
    go(match, "Shock", "on them")
    assert speed(match) == 1 and life(match)[1] == 18, "not in their turn"


SURVEIL = [n for n in said._ALL if "surveil 1" in ALL_CARDS[n].text and not ALL_CARDS[n].mana_cost]


@plays("mtg", *(f"What does the choice as {n} comes mean?" for n in SURVEIL))
@pytest.mark.parametrize("name", SURVEIL)
def test_lands_that_show_the_top_card(name):
    for goes in (True, False):
        match = table({"hand": [name], "library": ["Shock", "Forest"]}, {})
        do(match, f"Play {name}")
        do(match, next(l for l in labels(match) if ("graveyard" in l) == goes and "Shock" in l or not goes and "top" in l))
        assert (names(match, "you", "graveyard") == ["Shock"]) == goes and one(match, name)["tapped"]
    match = table({"board": ["Demolition Field", "Island", "Island"]}, {"board": [name]})
    assert may(match, "Demolition Field", name), "not basic"


@plays("mtg", "Which lands count for landfall?", "What happens to a land that earthbend has woken?", "What do I do with a Map?")
def test_landfall_earthbend_and_a_map():
    chocobo = "Sazh's Chocobo"
    match = table({"board": ["Forest"] * 6 + [chocobo], "hand": [CUB, SENTINEL, "Forest"], "library": ["Swamp", "Shock", "Shock"]}, {})
    do(match, f"Cast {CUB}"), go(match, "Choose your Forest (6")
    assert size(match, "Forest") == (1, 1) and may(match, "Attack them with Forest") and size(match, chocobo) == (0, 1)
    do(match, f"Cast {SENTINEL}"), go(match, "Map on your", SENTINEL)
    assert "Swamp" in names(match, "you", "hand") and size(match, chocobo) == (0, 1), "into the hand is not onto the table"
    lay(match, "Swamp")
    assert size(match, chocobo) == (1, 2)
    match = table({"board": ["Forest"] * 4, "hand": [SENTINEL], "library": ["Shock"] * 3}, {})
    do(match, f"Cast {SENTINEL}"), go(match, "Map on your", SENTINEL)
    assert may(match, "Map: Leave Shock on top") and may(match, "Map: Put Shock into your graveyard")
    go(match, "Leave Shock")
    assert size(match, SENTINEL) == (4, 5)

    match = table({"board": ["Forest"] * 2 + ["Mountain", chocobo], "hand": [CUB, "Shock"]}, {})
    do(match, f"Cast {CUB}"), go(match, "Choose your Forest (1")
    go(match, "Cast Shock on your Forest")
    assert "Forest" not in names(match, "you", "creatures") and len(names(match, "you", "lands")) == 3 and size(match, chocobo) == (1, 2), "it came back, and that counts"
    match = table({"board": ["Forest", (ELVES, {"tapped": True}), "Mountain", chocobo], "hand": [CUB]}, {"board": ["Island"] * 2 + ["Mountain"] * 2 + ["Plains"] * 2 + [("Island", {"tapped": True})],
                  "hand": ["Jeskai Revelation"], "library": ["Swamp"] * 9}, bot=lambda: Passer(["Cast Jeskai Revelation on your Forest and you"]))
    do(match, f"Cast {CUB}"), go(match, "Choose your Forest")
    assert size(match, "Forest") == (1, 1)
    do(match, "End turn"), on(match)
    assert "Forest" in names(match, "you", "hand") and names(match, "you", "lands") == ["Mountain"] and size(match, chocobo) == (0, 1), "back in the hand it stays there"


@plays("mtg", "Can I kill a land that has become a creature?")
def test_a_land_that_is_a_creature_dies_like_one():
    for land, others in (("Restless Reef", ["Swamp", "Island"] * 2), ("Soulstone Sanctuary", ["Swamp"] * 4)):
        match = table({"board": ["Swamp"] * 2, "hand": ["Bitter Triumph", "Shock"]}, {"board": [*others, land]}, active="foe", bot=lambda: Passer([f"{land}: ", "Attack"]))
        go(match, "Cast Bitter Triumph on their", land), go(match, "discard")
        go(match, "Choose your Shock") if may(match, "Choose your Shock") else None
        assert land in names(match, "foe", "graveyard")
        match = table({"board": ["Swamp"] * 2, "hand": ["Bitter Triumph", "Shock"]}, {"board": [*others, land]})
        assert not may(match, "Bitter Triumph"), "now it is only a land"


@plays("mtg", "Why did the Otter or the Monk grow?", "Attack the planeswalker or the player?")
def test_prowess_and_attacking_a_planeswalker():
    match = table({"board": ["Mountain", "Island"], "hand": ["Stormchaser's Talent"], "library": ["Shock"] * 9}, {"board": [ELVES], "library": ["Forest"] * 9}, bot=lambda: Passer([f"{ELVES} blocks"]))
    do(match, "Cast Stormchaser's Talent"), rest(match)
    do(match, "Attack them with Otter"), do(match, "Declare the attack")
    if may(match, "Cast Shock on them"):
        do(match, "Cast Shock on them")
    on(match)
    assert names(match, "foe", "graveyard").count(ELVES) == 1 and life(match)[1] == 18
    assert size(match, "Otter") == (2, 2), "larger until the end of the turn"

    match = table({"board": [CLAW, SENTINEL]}, {"board": [("Ugin, Eye of the Storms", {"counters": {"loyalty": 1}})]})
    go(match, "Attack their Ugin", CLAW), go(match, "Attack them with", SENTINEL), do(match, "Declare the attack"), on(match)
    assert names(match, "foe", "others") == [] and life(match)[1] == 16


def test_every_question_is_played_and_every_card_has_one():
    assert unplayed("mtg") == ([], [])
    without = set(said._ALL) - {a.card for a in about.read("mtg")}
    assert all("Land" in str(ALL_CARDS[n].characteristics.types).title() for n in without), without


@plays("mtg", "When should I use Promising Vein?", "When should I use Agna Qel'a?")
def test_two_lands_that_do_more_than_give_mana():
    chocobo, vein, agna = "Sazh's Chocobo", "Promising Vein", "Agna Qel'a"
    match = table({"board": ["Forest", chocobo], "hand": [vein], "library": ["Forest"] * 5}, {})
    lay(match, vein)
    assert size(match, chocobo) == (1, 2)
    go(match, f"{vein}: ")
    if may(match, "Choose your Forest"):
        go(match, "Choose your Forest")
    assert size(match, chocobo) == (2, 3) and names(match, "you", "graveyard") == [vein], "twice in a turn"

    for basic in (False, True):
        match = table({"board": ["Island" if basic else "Steam Vents"], "hand": [agna]}, {})
        lay(match, agna)
        assert bool(one(match, agna).get("tapped")) != basic
    for seat in ("you", "foe"):
        match = table({"board": ["Island"] * 3 + [agna], "hand": ["Shock"], "library": ["Mountain"] * 5}, {}, **({"active": "foe", "bot": lambda: Passer([])} if seat == "foe" else {}))
        go(match, f"{agna}: ")
        assert may(match, "Mountain") and may(match, "Shock"), "drawn, and now one is thrown away"


@plays("mtg", "Are tokens real creatures?")
def test_a_creature_token_is_a_creature_like_any_other():
    match = table({"board": ["Island"], "hand": ["Stormchaser's Talent"]}, {})
    do(match, "Cast Stormchaser's Talent")
    assert names(match, "you", "creatures") == ["Otter"] and not may(match, "Attack them with Otter")
    match = table({"board": ["Mountain"] * 6 + ["Island"] * 3 + ["Plains"] * 3, "hand": ["Jeskai Revelation"]}, {"board": ["Island"], "hand": ["Stormchaser's Talent"]}, active="foe",
                  bot=lambda: Passer(["Cast Stormchaser's Talent"]))
    go(match, "Let Stormchaser's Talent happen"), go(match, "Jeskai Revelation on their Otter")
    assert "Otter" not in names(match, "foe", "creatures") + names(match, "foe", "hand") + names(match, "foe", "graveyard"), "gone for good"
