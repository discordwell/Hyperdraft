"""What `src/wiki/about/draft.py` says of the cards of the cube, played from a position laid by hand."""
from __future__ import annotations

import functools
import re

import pytest
from played import plays, unplayed

from src.ai.draft.drafter import COLOURS, RATINGS, Drafter
from src.cards.cube import BASICS, CUBE
from src.cards.cube.plans import GIVES, WANTS
from src.engine import draft_core as D
from src.wiki.about import draft as said
from src.wiki.about import listed, read
from tests.draft.scene import Scene

BEAR, ELVES = "Vorstclaw", "Llanowar Elves"         # a 7/7 with no words; a 1/1
CREATURES = [n for n in CUBE if D.card_named(n).creature]


def on_table(s: Scene, name: str, seat: int = 0) -> bool:
    return s.count(name, seat) > 0


def aims(s: Scene, name: str, **which) -> set[str]:
    """The names of what this card may be cast at."""
    return {s.g.obj[m[3][0]].card.name if m[3][0] in s.g.obj else m[3][0] for m in s.ways(name) if m[3] and all(m[k] == v for k, v in ((6, which.get("mode")),) if v is not None)}


def theirs(attacker: str = "", **scene) -> Scene:
    """Their turn: they attack with this one."""
    s = Scene(**scene).end()
    if attacker:
        while s.g.ask.kind != "attack":
            s.do(D.PASS)
        s.do(("attack", (s.id(attacker, ("bf",)),)))
    return s


def asked(s: Scene, seat: int = 0) -> bool:
    return s.g.ask.seat == seat and s.g.ask.kind in ("choice", "target")


def through(s: Scene) -> Scene:
    """The fight to its end, with nothing more done in it."""
    s._unblocked()
    while s.g.ask.kind == "respond" and s.g.ask.seat == 0:
        s.do(D.PASS)
        s._unblocked()
    return s


def chosen(s: Scene, *names: str) -> Scene:
    """Whatever is asked of me, these if they are offered."""
    s._unblocked()
    while asked(s):
        offered = {(s.g.obj[o].card.name if isinstance(o, str) and o in s.g.obj else o): o for o in s.g.ask.options}
        s.do(("pick", next((offered[n] for n in names if n in offered), s.g.ask.options[-1])))
        s._unblocked()
    return s


def when_they_cast(answer: str, their: str, *at: str, theirs=(), **scene) -> Scene:
    """Their turn, and this spell of theirs waits for an answer."""
    s = Scene(hand=[answer], their_hand=[their], theirs=["Island", "Swamp", "Forest"] * 4 + list(theirs), **scene)
    while s.g.active == 0 or s.g.ask.kind != "main":
        D.apply(s.g, (s.g.ask.kind, ()) if s.g.ask.kind in ("attack", "block") else D.PASS)
    s.g.wary = 1
    return s.cast(their, *at)


# ------------------------------------------------------------------------------------------------ made out of the cards

@plays("draft", *(f"Should I take {n}?" for n in CUBE))
def test_how_good_a_card_is_and_what_it_goes_with():
    first = {n: said._take(n)[2].split(".")[0] for n in CUBE}
    grades = [[n for n in CUBE if first[n].startswith(how)] for how in ("Yes, early", "Yes, as soon", "Yes, if", "Yes, whatever", "If", "Late")]
    best, better, sound, late = grades[0] + grades[1], grades[2] + grades[3], grades[4], grades[5]
    assert (len(best), len(better), len(sound), len(late)) == (36, 48, 96, 60)
    for upper, lower in zip((best, better, sound), (better, sound, late)):
        assert min(RATINGS[n] for n in upper) >= max(RATINGS[n] for n in lower)
    for name in CUBE:
        wants, beside = said.partners(name)
        gives, asks = (GIVES, WANTS) if wants else (WANTS, GIVES)
        for other in beside:
            assert set(gives[other]) & set(asks[name]) and len(set(COLOURS[other]) | set(COLOURS[name])) <= 2, (name, other)


def pays(name: str, short: int = 0, wrong: bool = False) -> list[str]:
    """Lands that pay for it to the last mana, or for all but ``short``; or as many, and none of a colour it asks for."""
    cost = D.card_named(name).cost
    asked, least = [p[0] for p in cost.pips], cost.generic + cost.x
    other = next(c for c in "WUBRG" if c not in "".join(cost.pips))
    lands = [BASICS[c] for c in ([other] * len(asked) if wrong else asked) + [other] * least]
    return lands[short:]


@plays("draft", *(f"Why can’t I play {n}?" for n in CUBE))
def test_what_a_card_costs_and_when_it_can_be_cast():
    around = dict(theirs=[ELVES, BEAR], grave=[ELVES, ELVES], lands=0)
    for name in CUBE:
        card, answers = D.card_named(name), "waits to happen" in said._play(name)[2]
        assert said.quick(name) == ("at any time" in said._play(name)[2]) or answers
        if answers or name == "Condemn":
            continue
        assert Scene(hand=[name], mine=[ELVES, *pays(name)], **around).ways(name), name
        if card.cost.value and name != "Llanowar Elves" or card.cost.x:
            assert not Scene(hand=[name], mine=["Vorstclaw", *pays(name, short=1)], **(around | {"grave": []})).ways(name), f"{name} for one mana less"
        if card.cost.pips:
            assert not Scene(hand=[name], mine=["Vorstclaw", *pays(name, wrong=True)], **(around | {"grave": []})).ways(name), f"{name} without its colours"
        bare = Scene(hand=[name], mine=pays(name), lands=0)
        assert bool(bare.ways(name)) == (not said.needs(name)), f"{name} with nothing there"
        s = Scene(hand=[name], mine=[ELVES, *pays(name)], **around).end()
        s.g.wary = 1
        while s.g.ask.seat == 1 and s.g.active == 1:
            D.apply(s.g, (s.g.ask.kind, ()) if s.g.ask.kind in ("attack", "block") else D.PASS)
        assert bool(s.g.active == 1 and s.ways(name)) == said.quick(name), f"{name} in their turn"


@plays("draft", *(f"Which {word} cards are the best?" for word in said._COLOUR.values()), "Which cards of two colours are the best?", "Which cards without a colour are the best?")
def test_the_best_cards_of_each_colour():
    said_of = {a.ask: a.answer for a in read("draft")}
    for of in ("W", "U", "B", "R", "G", "two", ""):
        here = [n for n in CUBE if (len(COLOURS[n]) == 2 if of == "two" else COLOURS[n] == of)]
        answer = said_of[f"Which {said._COLOUR[of]} cards are the best?" if of in said._COLOUR else "Which cards of two colours are the best?" if of else "Which cards without a colour are the best?"]
        named = [n for n in here if n in answer]
        assert len(named) == 6 and min(RATINGS[n] for n in named) >= max(RATINGS[n] for n in here if n not in named), of


@plays("draft", *(f"Can I aim {n} at the player?" for n in said._BURNS))
def test_whom_a_burn_spell_may_hit():
    for name in said._BURNS:
        s = Scene(hand=[name], mine=[ELVES], theirs=[BEAR], colours="WURG", lands=12)
        whom = {t if t in D.PLAYERS else s.g.obj[t].card.name for m in s.ways(name) for t in m[3] if t}
        assert (D.PLAYERS[1] in whom) == said.burnt(name), (name, whom)
        assert BEAR in whom, name
    for name, deals in (("Lightning Bolt", 3), ("Burst Lightning", 2), ("Lightning Helix", 3)):
        s = Scene(hand=[name], colours="RW").cast(name, "them")
        assert s.life == (23 if "Helix" in name else 20, 20 - deals)
    assert Scene(hand=["Burst Lightning"], colours="R").cast("Burst Lightning", "them", kick=True).life[1] == 16
    assert Scene(hand=["Banefire"], colours="R").cast("Banefire", "them", x=5).life[1] == 15
    assert Scene(hand=["Flame Slash"], theirs=[BEAR], colours="R").cast("Flame Slash", BEAR).obj(BEAR).dmg == 4
    assert Scene(hand=["Sunlance"], theirs=[BEAR], colours="W").cast("Sunlance", BEAR).obj(BEAR).dmg == 3
    s = Scene(hand=["Arc Trail"], theirs=[ELVES, BEAR], colours="R").cast("Arc Trail", BEAR, ELVES)
    assert s.obj(BEAR).dmg == 2 and s.zone(ELVES) == "grave"
    s = Scene(hand=["Electrolyze"], theirs=[ELVES, "Soul Warden"], colours="UR").cast("Electrolyze", ELVES, "Soul Warden", mode=1)
    assert s.zone(ELVES) == s.zone("Soul Warden") == "grave" and len(s.names("hand")) == 1
    s = Scene(hand=["Fling"], mine=[BEAR], colours="R").cast("Fling", "them")
    s.pick(BEAR) if asked(s) else None
    assert s.life[1] == 13 and s.zone(BEAR) == "grave"
    for name in ("Flame Slash", "Sunlance"):
        assert not Scene(hand=[name], theirs=[BEAR], colours="RW").end().ways(name), "not in their turn"


def could_take(name: str) -> set[str]:
    """Every creature of the cube that this one may be aimed at."""
    return {n for n in CREATURES if n in aims(Scene(hand=[name], theirs=[n + "+1" if D.card_named(n).t == 0 else n], colours="WURBG", lands=15), name, mode={"Valorous Stance": 1, "Selesnya Charm": 1}.get(name))}


@plays("draft", *(f"Which creatures does {n} not get?" for n in said._SPARES))
@pytest.mark.parametrize("name", said._SPARES)
def test_whom_a_kill_spell_spares(name):
    card = D.card_named
    if name == "Throat Slitter":
        s = Scene(mine=[name], theirs=["Grave Titan", ELVES, "Baleful Strix"]).attack(name)
        assert s.zone(ELVES) == "grave" and on_table(s, "Grave Titan", 1) and on_table(s, "Baleful Strix", 1)
        return
    if name == "Condemn":
        assert not Scene(hand=[name], theirs=[BEAR], colours="W").ways(name)
        s = theirs(BEAR, hand=[name], theirs=[BEAR], colours="W").cast(name, BEAR)
        assert s.names("lib", 1)[-1] == BEAR and s.life[1] == 27
        return
    spared = {"Doom Blade": lambda c: "B" in c.colors, "Sunlance": lambda c: "W" in c.colors, "Valorous Stance": lambda c: c.t < 4, "Selesnya Charm": lambda c: c.p < 5,
              "Claim the Firstborn": lambda c: c.mv > 3, "Putrefy": lambda c: False, "Terminate": lambda c: False, "Fatal Push": lambda c: c.mv > 2}[name]
    odd = {"Splinterfright", "Crackling Drake", "Jarad, Golgari Lich Lord"} | {n for n in CREATURES if card(n).t == 0 or "enters with" in card(n).text}   # how large they are is counted
    assert could_take(name) - odd == {n for n in CREATURES if not spared(card(n))} - odd
    if name == "Fatal Push":
        assert Scene(hand=[name], theirs=[ELVES], colours="B").cast(name, ELVES).zone(ELVES) == "grave"
        s = Scene(hand=[name], mine=["Mogg Fanatic"], theirs=["Hellrider", "Grave Titan"], colours="B").use("Mogg Fanatic", "them").cast(name, "Hellrider")
        assert s.zone("Hellrider") == "grave", "something of mine has left"
    if name == "Putrefy":
        assert Scene(hand=[name], theirs=["Skullclamp"], colours="BG").ways(name)
    if name == "Selesnya Charm":
        assert Scene(hand=[name], theirs=[BEAR], colours="GW").cast(name, BEAR, mode=1).zone(BEAR) == "exile"
        assert Scene(hand=[name], colours="GW").cast(name, mode=2).size("Knight") == (2, 2)
    if name in ("Fatal Push", "Claim the Firstborn"):
        s = Scene(hand=[name, "Raise the Alarm"], theirs=[], colours="WB" if name == "Fatal Push" else "WR").cast("Raise the Alarm")
        assert "Soldier" in aims(s, name), "a token costs nothing"


@plays("draft", *(said._beat(n)[1] for n in said.beaten()))
def test_how_every_creature_is_beaten():
    burns = {2: "Burst Lightning", 3: "Lightning Bolt", 4: "Flame Slash"}
    for name in said.beaten():
        card, says = D.card_named(name), said._beat(name)[2]
        for deals, burn in burns.items():
            s = Scene(hand=[burn], theirs=[name], colours="R")
            s.cast(burn, name)
            assert on_table(s, name, 1) == (deals < card.t) or name == "Selfless Spirit", (name, burn)
            assert deals != card.t or burn in says or card.t == 1, name
        assert (name in could_take_doom()) != ("Doom Blade" in says), name
        s = Scene(mine=[name], theirs=[ELVES, "Vorstclaw"])
        can = any(D.can_block(s.g, s.id(n), s.id(name)) for n in (ELVES, "Vorstclaw"))
        assert can != ("Only a creature with" in says or "No creature" in says), name
        assert ("as it dies" in says) == (name in said.DYING), name
    assert [n for n in said.beaten() if said.holds(n)] == ["Banisher Priest", "Sower of Temptation"], "played above and below"


@functools.cache
def could_take_doom() -> set[str]:
    return could_take("Doom Blade") | {"Splinterfright"}


@plays("draft", *(said._token(t)[1] for t in said.TOKENS if said.makers(t)))
def test_every_token_has_the_cards_that_make_it():
    """The core makes a token by its name, so the file that holds a card's rules names what that card makes."""
    import inspect
    import pkgutil

    import src.cards.cube as cube
    source = "\n".join(inspect.getsource(__import__(f"src.cards.cube.{m.name}", fromlist=["x"])) for m in pkgutil.iter_modules(cube.__path__))
    assert [t for t in said.TOKENS if not said.makers(t)] == ["Insect"]
    for token in said.TOKENS:
        assert f'"{token}"' in source, token
        for name in said.makers(token):
            size = re.search(rf"(\d)/(\d)[^.]*\b{token}", D.card_named(name).text)
            assert size is None or (int(size[1]), int(size[2])) == (D.card_named(token).p, D.card_named(token).t), (name, token)


@plays("draft", *(said._fight(n)[1] for n in said.FIGHTS))
@pytest.mark.parametrize("name", said.FIGHTS)
def test_who_is_hurt_when_a_card_makes_them_fight(name):
    if name == "Affectionate Indrik":
        s = Scene(hand=[name], theirs=["Penumbra Spider"], colours="G").cast(name).pick("Penumbra Spider")
        assert s.obj(name).dmg == 2 and s.count("Spider", 1) == 1
        return
    s = Scene(hand=[name], mine=[BEAR], theirs=["Penumbra Spider"], colours="RG").cast(name, BEAR, "Penumbra Spider")
    assert "Penumbra Spider" in s.names("grave", 1) and (s.obj(BEAR).dmg > 0) == said.fights(name) and not s.obj(BEAR).tapped


# ------------------------------------------------------------------------------------------------ white

@plays("draft", "What happens when Banisher Priest leaves?", "How do I get back what Journey to Nowhere took?")
def test_what_was_taken_comes_back():
    s = Scene(hand=["Banisher Priest", "Doom Blade"], theirs=["Blade Splicer+2"], colours="WB").cast("Banisher Priest")
    s.pick("Blade Splicer") if asked(s) else None
    assert s.zone("Blade Splicer") == "exile" and s.size("Banisher Priest") == (2, 2)
    s.cast("Doom Blade", "Banisher Priest")
    assert s.obj("Blade Splicer").plus == 0 and s.count("Golem", 1) + s.count("Phyrexian Golem", 1) == 1
    for answer, colours in (("Mortify", "WB"), ("Into the Roil", "WU"), ("Thrashing Brontodon", "WG")):
        s = Scene(hand=["Journey to Nowhere", answer][:1 if "Bron" in answer else 2], mine=[answer] if "Bron" in answer else [], theirs=[BEAR], colours=colours, lands=9).cast("Journey to Nowhere")
        assert chosen(s, BEAR).zone(BEAR) == "exile", s.g.log
        s.use(answer, "Journey to Nowhere") if "Bron" in answer else s.cast(answer, "Journey to Nowhere")
        assert on_table(s, BEAR, 1), answer


@plays("draft", "What should I send away with Flickerwisp?", "When should I cast Ephemerate?", "When should I cast Restoration Angel?", "What should Soulherder send away?",
       "Which cards should I send away with Brago, King Eternal?")
def test_away_and_back():
    s = Scene(hand=["Flickerwisp"], theirs=[BEAR]).cast("Flickerwisp").pick(BEAR)
    assert s.zone(BEAR) == "exile"
    s.end()
    assert on_table(s, BEAR, 1)
    s = Scene(hand=["Raise the Alarm", "Flickerwisp"]).cast("Raise the Alarm").cast("Flickerwisp").pick("Soldier").end()
    assert s.count("Soldier") == 1, "a token does not come back"
    for saves, colours in (("Ephemerate", "W"), ("Restoration Angel", "W")):
        s = when_they_cast(saves, "Doom Blade", "Cloudblazer", mine=["Cloudblazer"], colours=colours)
        held = len(s.names("hand"))
        s.cast(saves, *(["Cloudblazer"] if saves == "Ephemerate" else []))
        while asked(s) or s.g.stack:
            s.pick("Cloudblazer") if asked(s) else D.apply(s.g, D.PASS)
        assert on_table(s, "Cloudblazer") and len(s.names("hand")) == held - 1 + 2, saves
    assert "Restoration Angel" not in str(D.card_named("Restoration Angel").text.split("non-Angel")[0][-30:]), "no Angel"
    s = Scene(mine=["Soulherder", "Cloudblazer+1"])
    while not asked(s) and s.g.active == 0:
        s.pass_() if s.g.ask.kind != "attack" else s.do(("attack", ()))
    s.pick("Cloudblazer")
    assert s.obj("Soulherder").plus == 1 and s.obj("Cloudblazer").plus == 0 and s.life[0] == 22
    s = Scene(mine=["Brago, King Eternal", "Cloudblazer"]).attack("Brago, King Eternal", "Cloudblazer")
    offered = {s.g.obj[o].card.name for o in s.ask.options if o in s.g.obj}
    assert "Cloudblazer" in offered and not offered & {"Plains", "Island"}
    s.pick("Cloudblazer")
    s.pick(None) if asked(s) else None
    assert not s.obj("Cloudblazer").tapped and s.life[0] == 22


@plays("draft", "Who gains life from Swords to Plowshares?", "Does Fumigate kill my creatures too?", "Unbreakable Formation in my main phase, or in the fight?", "When should I give up Selfless Spirit?",
       "When should I pay 4 life for Adanto Vanguard?")
def test_white_spells_and_what_does_not_die():
    s = Scene(hand=["Swords to Plowshares"], theirs=["Kokusho, the Evening Star"], colours="W").cast("Swords to Plowshares", "Kokusho, the Evening Star")
    assert s.life == (20, 25) and s.zone("Kokusho, the Evening Star") == "exile"
    s = Scene(hand=["Fumigate"], mine=[ELVES], theirs=[BEAR, ELVES], colours="W").cast("Fumigate")
    assert s.life == (23, 20) and not on_table(s, ELVES)
    s = Scene(hand=["Unbreakable Formation"], mine=[ELVES], colours="W").cast("Unbreakable Formation").attack(ELVES)
    assert s.obj(ELVES).plus == 1 and not s.obj(ELVES).tapped and s.life[1] == 18
    s = Scene(hand=["Unbreakable Formation"], mine=[ELVES], theirs=[BEAR], colours="W").attack(ELVES).block((BEAR, ELVES)).cast("Unbreakable Formation")
    assert on_table(s, ELVES) and s.obj(ELVES).plus == 0
    s = Scene(hand=["Fumigate", "Swords to Plowshares"], mine=["Selfless Spirit", ELVES], colours="W", lands=9).use("Selfless Spirit").cast("Fumigate")
    assert on_table(s, ELVES) and s.cast("Swords to Plowshares", ELVES).zone(ELVES) == "exile"
    s = Scene(hand=["Lightning Bolt", "Swords to Plowshares"], mine=["Adanto Vanguard"], colours="RW").use("Adanto Vanguard").cast("Lightning Bolt", "Adanto Vanguard")
    assert s.life[0] == 16 and on_table(s, "Adanto Vanguard") and s.cast("Swords to Plowshares", "Adanto Vanguard").zone("Adanto Vanguard") == "exile"


@plays("draft", "What should I take back with Kor Skyfisher?", "Does Soul Warden count their creatures too?", "How do I beat Luminarch Aspirant?", "Counters or two Servos with Angel of Invention?")
def test_white_creatures():
    s = Scene(hand=["Kor Skyfisher"], lands=2, colours="W").cast("Kor Skyfisher").pick("Plains")
    s.do(("land", s.id("Plains", ("hand",))))
    assert [s.g.obj[i].tapped for i in s.g.bf if s.g.obj[i].card.name == "Plains"].count(False) == 1, "it can be used again"
    s = Scene(hand=["Hordeling Outburst", ELVES], mine=["Soul Warden"], colours="RG").cast("Hordeling Outburst")
    assert s.life[0] == 23
    s = when_they_cast("Condemn", ELVES, mine=["Soul Warden"], colours="W")
    while s.g.stack:
        D.apply(s.g, D.PASS)
    assert s.life[0] == 21
    s = Scene(hand=["Luminarch Aspirant"], colours="W").cast("Luminarch Aspirant")
    while s.g.ask.kind != "attack":
        chosen(s, "Luminarch Aspirant") if asked(s) else D.apply(s.g, D.PASS)
    assert s.g.ask.kind == "attack" and s.size("Luminarch Aspirant") == (3, 3)
    s = Scene(hand=["Angel of Invention"], colours="W").cast("Angel of Invention")
    options = s.ask.options
    assert len(options) == 2
    sizes = set()
    for option in options:
        s = Scene(hand=["Angel of Invention"], colours="W").cast("Angel of Invention").do(("pick", option))
        sizes.add((s.size("Angel of Invention"), s.count("Servo"), s.size("Servo") if s.count("Servo") else None))
    assert sizes == {((4, 3), 0, None), ((2, 1), 2, (2, 2))}


@plays("draft", "How much does Hero of Bladehold deal when it attacks?", "Why did Boros Elite not grow?", "When does Archangel of Thune give counters?")
def test_white_attackers():
    s = Scene(mine=["Hero of Bladehold"]).attack("Hero of Bladehold")
    assert s.life[1] == 13 and s.count("Soldier") == 2
    assert Scene(mine=["Boros Elite", ELVES]).attack("Boros Elite", ELVES).life[1] == 18
    assert Scene(mine=["Boros Elite", ELVES, "Soul Warden"]).attack("Boros Elite", ELVES, "Soul Warden").life[1] == 15
    s = Scene(hand=[ELVES], mine=["Archangel of Thune", "Soul Warden"], colours="G").cast(ELVES)
    assert s.obj("Archangel of Thune").plus == s.obj("Soul Warden").plus == s.obj(ELVES).plus == 1
    assert s.attack("Archangel of Thune").obj("Soul Warden").plus == 2


# ------------------------------------------------------------------------------------------------ blue

@plays("draft", "Can a creature I took attack at once?", "Do I get my creature back when Sower of Temptation dies?")
def test_creatures_taken_over():
    s = Scene(hand=["Control Magic", "Into the Roil"], theirs=[BEAR, "Glorybringer"]).cast("Control Magic", BEAR)
    assert on_table(s, BEAR) and s.id(BEAR) not in D.can_attack(s.g, 0)
    s.cast("Into the Roil", "Control Magic")
    assert on_table(s, BEAR, 1)
    s = Scene(hand=["Control Magic"], theirs=["Glorybringer"]).cast("Control Magic", "Glorybringer")
    assert s.id("Glorybringer") in D.can_attack(s.g, 0), "it has haste"
    s = Scene(hand=["Sower of Temptation", "Doom Blade"], theirs=[BEAR], colours="UB").cast("Sower of Temptation")
    chosen(s, BEAR)
    assert on_table(s, BEAR) and on_table(s.cast("Doom Blade", "Sower of Temptation"), BEAR, 1)


@plays("draft", "When should I cast Pestermite?", "How long does a creature stay tapped by Frost Lynx?", "What can a creature under Claustrophobia still do?")
def test_tapped_creatures():
    s = theirs(BEAR, hand=["Pestermite"], theirs=[BEAR])
    s.cast("Pestermite").pick(BEAR)
    while s.g.active == 1:
        s.do(("block", ()) if s.g.ask.kind == "block" else D.PASS)
    assert s.life[0] == 13, "it was on its way"
    s = Scene(hand=["Pestermite"], theirs=[BEAR])
    s.g.wary = 1
    while not (s.g.active == 1 and s.g.ask.seat == 0):
        D.apply(s.g, ("attack", ()) if s.g.ask.kind == "attack" else D.PASS)
    s.cast("Pestermite").pick(BEAR)
    assert s.id(BEAR) not in D.can_attack(s.g, 1)

    s = Scene(hand=["Frost Lynx"], theirs=[BEAR]).cast("Frost Lynx")
    s.pick(BEAR) if asked(s) else None
    assert s.obj(BEAR).tapped and s.end().obj(BEAR).tapped and s.end().obj(BEAR).tapped and not s.end().obj(BEAR).tapped
    s = Scene(hand=["Claustrophobia"], theirs=["Mogg Fanatic", "Imperious Perfect"]).cast("Claustrophobia", "Mogg Fanatic")
    s.g.wary = 1
    s.end()
    assert s.obj("Mogg Fanatic").tapped and [m for m in D.moves(s.g) if m[0] == "act" and s.g.obj[m[1]].card.name == "Mogg Fanatic"]


@plays("draft", "Which spells does Exclude counter?", "How do I play around Mana Leak?")
def test_counterspells():
    assert when_they_cast("Exclude", ELVES, colours="U").ways("Exclude")
    assert not when_they_cast("Exclude", "Treasure Cruise", colours="U").ways("Exclude")
    s = when_they_cast("Mana Leak", "Cloudkin Seer", colours="U")
    s.cast("Mana Leak", s.g.stack[0].id)
    assert s.ask.options == (True, False) and s.pick(True).zone("Cloudkin Seer") == "bf"
    s = Scene(hand=["Exclude", "Mana Leak"], mine=[], theirs=[ELVES], their_hand=["Ninja of the Deep Hours"], their_lands=4, colours="U").end()
    s.g.wary = 1
    while s.g.ask.kind != "attack":
        s.do(D.PASS)
    s.do(("attack", (s.id(ELVES),)))
    while not (s.g.ask.seat == 1 and any(m[0] == "act" for m in D.moves(s.g))):
        D.apply(s.g, ("block", ()) if s.g.ask.kind == "block" else D.PASS)
    s.do(next(m for m in D.moves(s.g) if m[0] == "act"))
    assert not s.ways("Exclude") and not s.ways("Mana Leak"), "nothing is cast"


@plays("draft", "Exclude, or a creature in my own turn?", "What should I send back to their hand?")
def test_advice_whose_facts_are_played():
    s = Scene(hand=["Raise the Alarm", "Into the Roil"], colours="WU").cast("Raise the Alarm").cast("Into the Roil", "Soldier")
    assert s.count("Soldier") == 1 and "Soldier" not in s.names("hand"), "a token is gone for good"
    s = Scene(hand=["Man-o'-War"], theirs=["Blade Splicer"]).cast("Man-o'-War").pick("Blade Splicer")
    assert s.names("hand", 1) == ["Blade Splicer"]
    s = Scene(hand=["Into the Roil", "Claustrophobia"], theirs=[BEAR]).cast("Claustrophobia", BEAR).cast("Into the Roil", BEAR)
    assert s.names("grave").count("Claustrophobia") == 1


@plays("draft", "Why did my Phantasmal Dragon die?", "Why do I lose 1 life every turn?", "Can they cast it again after Reflector Mage?", "Mulldrifter for 3, or wait for 5 mana?",
       "What should I aim Rapid Hybridization at?")
def test_blue_creatures():
    s = Scene(mine=["Phantasmal Dragon", "Vulshok Morningstar"]).use("Vulshok Morningstar", "Phantasmal Dragon")
    assert s.zone("Phantasmal Dragon") == "grave"
    assert Scene(mine=["Serendib Efreet"]).end().end().life[0] == 19
    s = Scene(hand=["Reflector Mage"], theirs=["Cloudkin Seer"], their_lands=6).cast("Reflector Mage")
    s.pick("Cloudkin Seer") if asked(s) else None
    s.end()
    assert not s.ways("Cloudkin Seer"), "not in their next turn"
    assert s.end().end().ways("Cloudkin Seer")
    s = Scene(hand=["Mulldrifter"], lands=3, colours="U").cast("Mulldrifter", how="evoke")
    assert len(s.names("hand")) == 2 and s.zone("Mulldrifter") == "grave"
    s = Scene(hand=["Mulldrifter"], lands=5, colours="U").cast("Mulldrifter")
    assert len(s.names("hand")) == 2 and s.size("Mulldrifter") == (2, 2) and s.has("Mulldrifter", "flying")
    s = Scene(hand=["Rapid Hybridization"], mine=[ELVES], colours="U").cast("Rapid Hybridization", ELVES)
    assert s.size("Frog Lizard") == (3, 3)


@plays("draft", "May the Thopters be used in the turn they come?", "Can the copy of Mist-Syndicate Naga attack at once?", "How much does Treasure Cruise cost?", "How much does Gurmag Angler cost?")
def test_more_blue_and_delve():
    s = Scene(hand=["Whirler Rogue"], mine=[BEAR], theirs=[BEAR]).cast("Whirler Rogue").use("Whirler Rogue", BEAR)
    assert s.has(BEAR, "cant_be_blocked") or not [p for p in D.block_pairs(s.attack(BEAR).g) if p]
    s = Scene(mine=["Mist-Syndicate Naga"]).attack("Mist-Syndicate Naga")
    assert s.count("Mist-Syndicate Naga") == 2
    s.end().end().attack("Mist-Syndicate Naga", "Mist-Syndicate Naga#2")
    assert s.count("Mist-Syndicate Naga") == 4
    for name, lands, colours in (("Treasure Cruise", 1, "U"), ("Gurmag Angler", 1, "B"), ("Gurmag Angler", 3, "B")):
        full = {"Treasure Cruise": 8, "Gurmag Angler": 7}[name]
        assert not Scene(hand=[name], grave=[ELVES] * (full - lands - 1), lands=lands, colours=colours).ways(name)
        s = Scene(hand=[name], grave=[ELVES] * (full - lands), lands=lands, colours=colours).cast(name)
        assert s.names("grave").count(ELVES) == 0
    assert not Scene(hand=["Treasure Cruise"], grave=[ELVES] * 12, lands=1, colours="B").ways("Treasure Cruise")


# ------------------------------------------------------------------------------------------------ black

@plays("draft", "Whose creatures count for Blood Artist?", "When does Tragic Slip kill a large creature?", "Is it worth a creature to make Vicious Offering stronger?")
def test_when_something_dies():
    s = Scene(hand=["Doom Blade", "Raise the Alarm", "Village Rites"], theirs=["Blood Artist"], colours="WB").cast("Raise the Alarm").cast("Village Rites")
    assert through(s).life == (19, 21), "my token died"
    s = Scene(hand=["Doom Blade"], mine=["Blood Artist"], theirs=[ELVES], colours="B").cast("Doom Blade", ELVES)
    s.pick("them") if asked(s) else None
    assert s.life == (21, 19)
    s = Scene(hand=["Tragic Slip", "Tragic Slip"], mine=["Mogg Fanatic"], theirs=[BEAR], colours="B").cast("Tragic Slip", BEAR)
    assert s.size(BEAR) == (6, 6)
    assert s.use("Mogg Fanatic", "them").cast("Tragic Slip", BEAR).zone(BEAR) == "grave"
    for kick, dies in ((False, False), (True, True)):
        s = Scene(hand=["Vicious Offering"], mine=[ELVES], theirs=["Deadbridge Goliath"], colours="B").cast("Vicious Offering", "Deadbridge Goliath", kick=kick)
        s.pick(ELVES) if asked(s) else None
        assert (s.zone("Deadbridge Goliath") == "grave") == dies


@plays("draft", "Why did Gatekeeper of Malakir take my small creature?", "How much life does Gray Merchant of Asphodel take?", "Which creature should I bring back with Reanimate?", "What can Unearth bring back?",
       "Do I need three creatures for Victimize?")
def test_black_creatures_and_the_graveyard():
    s = Scene(hand=["Gatekeeper of Malakir"], theirs=[BEAR, ELVES], colours="B", lands=3).cast("Gatekeeper of Malakir", kick=True)
    chosen(s, D.PLAYERS[1])
    if asked(s, 1):
        D.apply(s.g, ("pick", s.id(ELVES)))
    assert on_table(s, BEAR, 1) and not on_table(s, ELVES, 1), "they choose"
    assert Scene(hand=["Gray Merchant of Asphodel"], colours="B").cast("Gray Merchant of Asphodel").life == (22, 18)
    s = Scene(hand=["Reanimate"], their_grave=["Grave Titan"], colours="B").cast("Reanimate", "Grave Titan")
    assert s.life[0] == 14 and s.count("Zombie") == 2
    s = Scene(hand=["Unearth"], grave=[ELVES, "Hellrider"], colours="B")
    assert aims(s, "Unearth") == {ELVES} and on_table(s.cast("Unearth", ELVES), ELVES)
    assert not Scene(hand=["Victimize"], mine=[ELVES], grave=[BEAR], colours="B").ways("Victimize")
    s = Scene(hand=["Victimize"], mine=[ELVES], grave=[BEAR, "Grave Titan"], colours="B").cast("Victimize", BEAR, "Grave Titan")
    s.pick(ELVES) if asked(s) else None
    assert s.obj(BEAR).tapped and on_table(s, "Grave Titan") and s.zone(ELVES) == "grave"


@plays("draft", "How often does Reassembling Skeleton come back?", "When should I cast Village Rites?", "How do I beat Grave Titan?", "How many Snakes does Ophiomancer bring?",
       "Do I choose what I throw away for Hypnotic Specter?")
def test_more_black():
    s = Scene(hand=["Village Rites", "Village Rites"], mine=["Reassembling Skeleton"], colours="B").cast("Village Rites")
    s.pick("Reassembling Skeleton") if asked(s) else None
    s.use("Reassembling Skeleton")
    assert s.obj("Reassembling Skeleton").tapped and len(s.names("hand")) == 3
    s.cast("Village Rites")
    s.pick("Reassembling Skeleton") if asked(s) else None
    assert s.use("Reassembling Skeleton").count("Reassembling Skeleton") == 1
    s = Scene(mine=["Grave Titan"]).attack("Grave Titan")
    assert s.count("Zombie") == 2 and not Scene(hand=["Doom Blade"], theirs=["Grave Titan"], colours="B").ways("Doom Blade")
    s = Scene(mine=["Ophiomancer"]).end()
    assert s.count("Snake") == 1 and s.end().count("Snake") == 1 and s.has("Snake", "deathtouch")
    s = Scene(mine=["Hypnotic Specter"], their_hand=[ELVES, BEAR]).attack("Hypnotic Specter")
    assert len(s.names("hand", 1)) == 1 and not asked(s)


# ------------------------------------------------------------------------------------------------ red

@plays("draft", "What do I do with a creature I borrowed?", "What should I borrow with Zealous Conscripts?", "Why did Flametongue Kavu hit my own creature?", "When should I use Goblin Bombardment?")
def test_borrowed_creatures_and_bombardment():
    s = Scene(hand=["Claim the Firstborn"], mine=["Goblin Bombardment"], theirs=["Blade Splicer"], colours="R").cast("Claim the Firstborn", "Blade Splicer").attack("Blade Splicer")
    assert through(s).life[1] == 19
    s.use("Goblin Bombardment", "them")
    s.pick("Blade Splicer") if asked(s) else None
    assert s.life[1] == 18 and "Blade Splicer" in s.end().names("grave", 1)
    s = Scene(hand=["Claim the Firstborn"], theirs=["Blade Splicer"], colours="R").cast("Claim the Firstborn", "Blade Splicer").end()
    assert on_table(s, "Blade Splicer", 1)
    s = Scene(hand=["Zealous Conscripts"], theirs=[BEAR, "Skullclamp"], colours="R").cast("Zealous Conscripts")
    assert {s.g.obj[o].card.name for o in s.ask.options if o in s.g.obj} >= {BEAR, "Skullclamp"}
    assert s.pick(BEAR).attack(BEAR, "Zealous Conscripts").life[1] == 10 and on_table(s.end(), BEAR, 1)
    s = Scene(hand=["Flametongue Kavu"], colours="R").cast("Flametongue Kavu")
    s.pick("Flametongue Kavu") if asked(s) else None
    assert s.zone("Flametongue Kavu") == "grave"


@plays("draft", "Should I exert Glorybringer?", "How much damage does Hellrider add?", "Does the Monkey of Kari Zev stay?", "Must Juggernaut attack?", "Does Fiery Cannonade hit my own creatures?",
       "When should I cast Temur Battle Rage?")
def test_red_attackers():
    s = Scene(mine=["Glorybringer"], theirs=["Penumbra Spider"]).attack("Glorybringer")
    chosen(s, "Penumbra Spider", True)
    assert "Penumbra Spider" in s.names("grave", 1)
    assert s.end().end().obj("Glorybringer").tapped and not s.end().end().obj("Glorybringer").tapped
    s = Scene(mine=["Hellrider", ELVES, "Soul Warden"]).attack("Hellrider", ELVES, "Soul Warden")
    assert s.life[1] == 20 - 3 - 5
    s = Scene(mine=["Kari Zev, Skyship Raider"]).attack("Kari Zev, Skyship Raider")
    assert s.life[1] == 17 and s.end().count("Ragavan") == 0
    s = Scene(mine=["Juggernaut", ELVES]).pass_()
    assert all(s.id("Juggernaut") in m[1] for m in D.moves(s.g) if m[0] == "attack")
    s = Scene(hand=["Fiery Cannonade"], mine=[ELVES, "Kari Zev, Skyship Raider"], theirs=["Soul Warden", "Spectral Sailor"], colours="R").cast("Fiery Cannonade")
    assert not on_table(s, ELVES) and not on_table(s, "Soul Warden", 1) and on_table(s, "Spectral Sailor", 1)
    assert {n for n in CREATURES if "Pirate" in D.card_named(n).subs} == {"Kari Zev, Skyship Raider", "Spectral Sailor"}
    s = Scene(hand=["Temur Battle Rage"], mine=[BEAR], theirs=["Penumbra Spider"], colours="R").attack(BEAR).block(("Penumbra Spider", BEAR)).cast("Temur Battle Rage", BEAR)
    while s.g.ask.kind == "respond":
        D.apply(s.g, D.PASS)
    assert s.life[1] == 20 - 3 - 7


# ------------------------------------------------------------------------------------------------ green

@plays("draft", "Why did Strangleroot Geist not come back?", "Does Good-Fortune Unicorn help a creature with undying?", "When should I cast Overrun?", "Do I lose Rancor when the creature dies?")
def test_geist_overrun_and_rancor():
    s = Scene(hand=["Doom Blade", "Doom Blade"], mine=["Strangleroot Geist"], colours="B").cast("Doom Blade", "Strangleroot Geist")
    assert s.obj("Strangleroot Geist").plus == 1 and s.cast("Doom Blade", "Strangleroot Geist").zone("Strangleroot Geist") == "grave"
    s = Scene(hand=["Strangleroot Geist", "Doom Blade"], mine=["Good-Fortune Unicorn"], colours="GB").cast("Strangleroot Geist").cast("Doom Blade", "Strangleroot Geist")
    assert s.zone("Strangleroot Geist") == "grave"
    s = Scene(hand=["Overrun"], mine=[ELVES, "Soul Warden", "Mogg Fanatic"], colours="G").cast("Overrun").attack(ELVES, "Soul Warden", "Mogg Fanatic")
    assert through(s).life[1] == 20 - 12
    s = Scene(hand=["Rancor"], mine=[ELVES], theirs=["Mogg Fanatic"], colours="G")
    s.g.wary = 2
    D.apply(s.g, next(m for m in s.ways("Rancor") if m[3] == (s.id(ELVES),)))
    s.do(("act", s.id("Mogg Fanatic"), 0, (s.id(ELVES),)))
    while s.g.stack:
        D.apply(s.g, D.PASS)
    assert s.names("grave") == [ELVES, "Rancor"], "it had not landed yet"
    s = Scene(hand=["Rancor", "Doom Blade"], mine=[ELVES], colours="GB").cast("Rancor", ELVES).cast("Doom Blade", ELVES)
    assert s.names("hand") == ["Rancor"]


@plays("draft", "When should I give up Sakura-Tribe Elder?", "Can I sacrifice a creature that has blocked?", "How do I block Steel Leaf Champion?", "Do I get the Beast when Thragtusk is exiled?",
       "Whose spells make Managorger Hydra grow?")
def test_green_creatures():
    s = theirs(BEAR, mine=["Sakura-Tribe Elder"], theirs=[BEAR])
    s.do(("block", ((s.id("Sakura-Tribe Elder"), s.id(BEAR)),)))
    lands = len([i for i in s.g.bf if s.g.obj[i].card.land and s.g.obj[i].ctl == 0])
    s.use("Sakura-Tribe Elder")
    while s.g.active == 1 and not s.g.over:
        s.pick(s.ask.options[0]) if asked(s) else s.do(D.PASS)
    assert s.life[0] == 20 and len([i for i in s.g.bf if s.g.obj[i].card.land and s.g.obj[i].ctl == 0]) == lands + 1
    s = Scene(mine=["Steel Leaf Champion"], theirs=["Attended Knight", "Deadbridge Goliath"]).attack("Steel Leaf Champion")
    champion = s.id("Steel Leaf Champion")
    assert D.check_blocks(s.g, ((s.id("Attended Knight"), champion),)) and not D.check_blocks(s.g, ((s.id("Deadbridge Goliath"), champion),))
    s = Scene(hand=["Swords to Plowshares"], mine=["Thragtusk"], colours="W").cast("Swords to Plowshares", "Thragtusk")
    assert s.size("Beast") == (3, 3)
    s = Scene(hand=[ELVES], theirs=["Managorger Hydra"], colours="G").cast(ELVES)
    assert s.obj("Managorger Hydra").plus == 1


@plays("draft", "What do I do with a Clue?", "Where should the four counters of Verdurous Gearhulk go?")
def test_tracker_and_gearhulk():
    s = Scene(hand=["Forest"], mine=["Tireless Tracker"], colours="G")
    s.do(("land", s.id("Forest", ("hand",))))
    assert s.count("Clue") == 1
    s.use("Clue")
    assert s.obj("Tireless Tracker").plus == 1 and len(s.names("hand")) == 1
    s = Scene(hand=["Verdurous Gearhulk"], colours="G").cast("Verdurous Gearhulk")
    while asked(s):
        s.do(("pick", s.ask.options[0]))
    assert s.size("Verdurous Gearhulk") == (8, 8)


# ------------------------------------------------------------------------------------------------ two colours

@plays("draft", "Does Figure of Destiny stay large?", "What counts for Mayhem Devil?", "What do I get with Bloodbraid Elf?", "How do I kill Falkenrath Aristocrat?")
def test_gold_creatures():
    s = Scene(mine=["Figure of Destiny"], colours="R", lands=10)
    s.use("Figure of Destiny", n=0)
    assert s.size("Figure of Destiny") == (2, 2)
    s.use("Figure of Destiny", n=1).use("Figure of Destiny", n=2)
    assert s.size("Figure of Destiny") == (8, 8) and s.has("Figure of Destiny", "flying")
    s = Scene(mine=["Figure of Destiny"], colours="R").use("Figure of Destiny", n=0).end().end()
    assert s.size("Figure of Destiny") == (2, 2)
    s = Scene(mine=["Clue"], theirs=["Mayhem Devil"]).use("Clue")
    while asked(s, 1):
        D.apply(s.g, ("pick", D.PLAYERS[0]))
    assert s.life[0] == 19
    s = Scene(hand=["Bloodbraid Elf"], library=["Forest", "Hellrider", "Raise the Alarm", BEAR], colours="RG").cast("Bloodbraid Elf")
    s.do(("pick", s.ask.options[0]))
    assert s.count("Soldier") == 2 and s.id("Bloodbraid Elf") in D.can_attack(s.g, 0)
    s = Scene(hand=["Terminate", "Swords to Plowshares", "Tragic Slip"], mine=["Falkenrath Aristocrat", ELVES], colours="BRW", lands=9).use("Falkenrath Aristocrat")
    s.pick(ELVES) if asked(s) else None
    s.cast("Terminate", "Falkenrath Aristocrat")
    assert on_table(s, "Falkenrath Aristocrat") and s.cast("Tragic Slip", "Falkenrath Aristocrat").zone("Falkenrath Aristocrat") == "grave"


@plays("draft", "Is it dangerous to put Armadillo Cloak on a creature?", "What may I do with the cards Fallen Shinobi takes?")
def test_cloak_and_shinobi():
    s = Scene(hand=["Armadillo Cloak", "Doom Blade"], mine=[ELVES], colours="GWB", lands=9).cast("Armadillo Cloak", ELVES).attack(ELVES)
    assert through(s).life == (23, 17)
    assert s.cast("Doom Blade", ELVES).zone("Armadillo Cloak") == "grave"
    s = Scene(mine=["Fallen Shinobi"], lands=0)
    s.g.lib[1][:0] = []
    for name in ("Lightning Bolt", "Forest"):
        oid = D.new_id(s.g)
        s.g.obj[oid] = D.Obj(oid, D.card_named(name), 1, "lib")
        s.g.lib[1].insert(0, oid)
    s.attack("Fallen Shinobi")
    s._unblocked()
    may = {(m[0], s.g.obj[m[1]].card.name) for m in D.moves(s.g) if m[0] in ("cast", "land")}
    assert ("cast", "Lightning Bolt") in may and ("land", "Forest") in may, may
    s.end()
    assert not [m for m in D.moves(s.g) if m[0] in ("cast", "land") and s.g.ask.seat == 0]


# ------------------------------------------------------------------------------------------------ no colour

@plays("draft", "Does Skullclamp kill a 1/1?", "Why can’t Smuggler’s Copter attack?", "How do I kill Smuggler’s Copter?", "Who should carry Loxodon Warhammer?", "What is Ornithopter good for?")
def test_equipment_and_the_copter():
    copter = "Smuggler's Copter"
    s = Scene(hand=["Raise the Alarm"], mine=["Skullclamp"], colours="W").cast("Raise the Alarm").use("Skullclamp", "Soldier")
    assert s.count("Soldier") == 1 and len(s.names("hand")) == 2
    s = Scene(hand=[copter], mine=[ELVES]).cast(copter).use(copter)
    s.pick(ELVES) if asked(s) else None
    assert s.id(copter) not in D.can_attack(s.g, 0)
    s = Scene(hand=[ELVES], mine=[copter], colours="G")
    s.pass_()
    assert s.id(copter) not in D.can_attack(s.g, 0), "nobody has crewed it"
    s = Scene(hand=[ELVES], mine=[copter], colours="G").cast(ELVES).use(copter)
    s.pick(ELVES) if asked(s) else None
    assert s.id(copter) in D.can_attack(s.g, 0), "one that came this turn may crew"
    s = Scene(hand=["Terminate", "Putrefy", "Flame Slash"], theirs=[copter], colours="BRG", lands=9)
    assert not s.ways("Terminate") and not s.ways("Flame Slash") and s.ways("Putrefy")
    s = Scene(mine=["Loxodon Warhammer", "Healer's Hawk"]).use("Loxodon Warhammer", "Healer's Hawk").attack("Healer's Hawk")
    assert s.life == (24, 16)
    s = Scene(hand=["Ornithopter"], lands=0).cast("Ornithopter")
    assert s.size("Ornithopter") == (0, 2) and s.has("Ornithopter", "flying")


@plays("draft", "Can Walking Ballista still shoot when I kill it?")
def test_a_dying_ballista_shoots():
    s = when_they_cast("Lightning Bolt", "Doom Blade", "Walking Ballista", mine=["Walking Ballista+2"], colours="RB")
    assert s.zone("Doom Blade") == "stack"
    s.use("Walking Ballista", "them").use("Walking Ballista", "them")
    assert s.life[1] == 18 and s.zone("Walking Ballista") == "grave"


@plays("draft", "How much should I pay for X in Walking Ballista?", "How much should I pay for X in Hangarback Walker?", "When should I use the counters of Triskelion?")
def test_creatures_made_of_counters():
    for name in ("Walking Ballista", "Hangarback Walker"):
        assert Scene(hand=[name], lands=4).cast(name, x=2).size(name) == (2, 2)
        assert {m[4] for m in Scene(hand=[name], lands=4).ways(name)} == {1, 2}, "nothing for X would lose it"
    s = Scene(hand=["Putrefy"], mine=["Hangarback Walker+2"], colours="BG").cast("Putrefy", "Hangarback Walker")
    assert s.count("Thopter") == 2
    s = Scene(mine=["Triskelion+3"])
    for _ in range(3):
        s.use("Triskelion", "them")
    assert s.life[1] == 17 and s.size("Triskelion") == (1, 1)
    assert Scene(mine=["Walking Ballista+2"]).use("Walking Ballista", "them").life[1] == 19


# ------------------------------------------------------------------------------------------------ about no one card

@plays("draft", "How does ninjutsu work?", "What happens to a token I take back for a ninja?")
@pytest.mark.parametrize("name", said.NINJAS)
def test_every_ninja_comes_attacking(name):
    s = Scene(hand=[name, "Raise the Alarm"], mine=["Cloudkin Seer"], colours="WUB", lands=12).cast("Raise the Alarm").attack("Cloudkin Seer").block()
    s.use(name, "Cloudkin Seer")
    assert through(chosen(s, None)).life[1] == 20 - s.size(name)[0], "in the same fight, and the other deals none"
    while asked(s):
        s.do(("pick", s.ask.options[-1]))
    assert "Cloudkin Seer" in s.names("hand")
    held = len(s.names("hand"))
    s.cast("Cloudkin Seer")
    assert len(s.names("hand")) == held, "and she draws once more"
    s = Scene(hand=[name, "Raise the Alarm"], colours="WUB", lands=12).cast("Raise the Alarm").end().end().attack("Soldier").block()
    s.use(name, "Soldier")
    assert s.count("Soldier") == 1 and "Soldier" not in s.names("hand") and on_table(s, name)


@plays("draft", "Why did my creature with evolve not grow?")
@pytest.mark.parametrize("name", said.GROWING)
def test_every_evolve_creature_compares_with_what_it_is_now(name):
    p, t = D.card_named(name).p, D.card_named(name).t
    for other in [n for n in CREATURES if not re.search(r"enters|counters|enter\b", D.card_named(n).text) and D.card_named(n).mv <= 4 and n != name][:14]:
        s = Scene(hand=[other], mine=[name], theirs=[BEAR], colours="WUBRG", lands=15).cast(other)
        q, u = s.size(other)
        assert (s.obj(name).plus > 0) == (q > p or u > t), (name, other)
    s = Scene(hand=["Raise the Alarm"], mine=["Cloudfin Raptor"], colours="W").cast("Raise the Alarm")
    assert s.obj("Cloudfin Raptor").plus == 1, "a token counts, and the second is no larger any more"


@plays("draft", "How do I get rid of a creature that does something as it dies?")
@pytest.mark.parametrize("name", said.DYING)
def test_what_is_exiled_or_sent_back_has_not_died(name):
    def after(answer: str, colours: str) -> Scene:
        s = Scene(hand=[answer], theirs=[name + "+1"], colours=colours)
        s.cast(answer, *([] if answer in ("Journey to Nowhere", "Banisher Priest") else [name]))
        s.pick(name) if asked(s) else None
        return s
    for answer, colours in (("Swords to Plowshares", "W"), ("Vraska's Contempt", "B"), ("Journey to Nowhere", "W"), ("Banisher Priest", "W"), ("Into the Roil", "U"), ("Control Magic", "U")):
        s = after(answer, colours)
        assert not on_table(s, name, 1) and s.g.ask.seat == 0 and s.g.ask.kind == "main" and not s.names("hand", 1)[1:], (name, answer)
        assert [s.g.obj[i].card.name for i in s.g.bf if s.g.obj[i].ctl == 1 and s.g.obj[i].card.name != name] == [], "nothing is left behind"
        assert s.life[0] == (22 if answer == "Vraska's Contempt" else 20)


@plays("draft", "How do I get rid of an enchantment or an artifact?")
def test_what_takes_an_enchantment_or_an_artifact():
    anthem, sword = "Glorious Anthem", "Vulshok Morningstar"
    for answer, colours, at in (("Mortify", "WB", {anthem}), ("Putrefy", "BG", {sword}), ("Into the Roil", "UW", {anthem, sword})):
        assert aims(Scene(hand=[answer], theirs=[anthem, sword], colours=colours), answer) == at
    assert Scene(hand=["Into the Roil"], theirs=[anthem], colours="UW").cast("Into the Roil", anthem).zone(anthem) == "hand"
    for name in (anthem, sword):
        s = Scene(mine=["Thrashing Brontodon"], theirs=[name], colours="GW", lands=1).use("Thrashing Brontodon", name)
        assert s.zone(name) == "grave" and s.zone("Thrashing Brontodon") == "grave"
        assert chosen(Scene(hand=["Meteor Golem"], theirs=[name, BEAR], their_lands=1).cast("Meteor Golem"), name).zone(name) == "grave"


@plays("draft", "Do the others take cards so that I do not get them?", "Can I see their deck before we play?")
def test_the_others_look_only_at_their_own_cards():
    """A drafter is asked about a pack and knows its own cards: there is nothing of yours it could look at."""
    import inspect
    assert list(inspect.signature(Drafter.choose).parameters) == ["self", "pack", "take", "part", "number"]
    held = {k for k in vars(Drafter(1))}
    assert not {k for k in held if "other" in k or "table" in k or "seat" in k}, held


@plays("draft", "What is the number under my name in a match?")
def test_the_number_under_a_name_is_the_mana_left():
    from src.table.games import _draft_board
    source = open(_draft_board.__file__, encoding="utf-8").read()
    assert '"mana"' in source


@plays("draft", *(f"Why does {n} get bigger?" for n in CUBE if said.grows(n)))
def test_what_makes_a_creature_larger():
    growing = [n for n in CUBE if said.grows(n)]
    assert len(growing) == 11
    for name in growing:
        why, stays = said.grows(name)
        s = Scene(hand=["Raise the Alarm", "Bone Splinters", ELVES, "Lone Missionary"], mine=[name], theirs=[BEAR], colours="WBG", lands=12)
        was, by = s.size(name), {}
        for card in (ELVES, "Raise the Alarm", "Lone Missionary"):
            before = s.size(name)
            s.cast(card)
            chosen(s)
            by[card] = s.size(name) != before
        p, t = D.card_named(name).p, D.card_named(name).t
        assert by["Raise the Alarm"] == ("evolve" not in D.card_named(name).kw and "life" not in why), name
        assert by[ELVES] == ("side gives" in why and (p < 1 or t < 1)), name
        assert "life" not in why or by["Lone Missionary"], name
        assert (s.obj(name).plus > 0) == (stays and s.size(name) != was), name
        assert (s.end().size(name) != was) == (stays and s.obj(name).plus > 0), name


@plays("draft", *(f"What do {listed([said._COLOUR[c] for c in pair])} do together?" for pair in ("WU", "UB", "BR", "RG", "WG", "WB", "UR", "BG", "WR", "UG")))
def test_each_pair_of_colours_has_its_plan():
    """The sentence is the plan's own, which the ready deck of the pair is built by."""
    from src.cards.cube.decks import DECKS
    from src.cards.cube.plans import PLANS
    for pair in DECKS:
        assert PLANS[pair].line in {a.answer.split(" The wiki calls")[0] for a in read("draft")}


@plays("draft", "Can one creature carry two Equipment?", "Can I sacrifice a creature that is tapped?", "Does deathtouch count when a card makes two creatures fight?", "How did a dead creature come back?")
def test_what_may_be_done_with_a_creature():
    s = Scene(hand=["Doom Blade"], mine=["Bonesplitter", "Loxodon Warhammer", ELVES], colours="B", lands=9).use("Bonesplitter", ELVES).use("Loxodon Warhammer", ELVES)
    assert s.size(ELVES) == (1 + 2 + 3, 1)
    s.cast("Doom Blade", ELVES)
    assert on_table(s, "Bonesplitter") and on_table(s, "Loxodon Warhammer")
    s = Scene(mine=["Goblin Bombardment", BEAR]).attack(BEAR)
    assert through(s).obj(BEAR).tapped
    s.use("Goblin Bombardment", "them")
    chosen(s, BEAR)
    assert s.life[1] == 20 - 7 - 1 and s.zone(BEAR) == "grave"
    s = Scene(hand=[ELVES], mine=["Goblin Bombardment"], colours="G").cast(ELVES).use("Goblin Bombardment", "them")
    assert chosen(s, ELVES).zone(ELVES) == "grave"
    s = Scene(hand=["Prey Upon"], mine=["Snake"], theirs=[BEAR], colours="G").cast("Prey Upon", "Snake", BEAR)
    assert s.zone(BEAR) == "grave"
    s = Scene(hand=["Eternal Witness"], grave=[BEAR], colours="G").cast("Eternal Witness")
    assert BEAR in chosen(s, BEAR).names("hand")


def test_every_question_is_played():
    assert unplayed("draft") == ([], [])


@plays("draft", "Are tokens real creatures?")
def test_a_creature_token_is_a_creature_like_any_other():
    s = Scene(hand=["Raise the Alarm", "Overrun"], mine=[BEAR], colours="WG", lands=12).cast("Raise the Alarm")
    assert s.id("Soldier") not in D.can_attack(s.g, 0)
    s.cast("Overrun")
    assert s.size("Soldier") == (4, 4)
    s = Scene(hand=["Raise the Alarm", "Village Rites"], colours="WB", lands=12).cast("Raise the Alarm")
    s.cast("Village Rites")
    assert s.count("Soldier") == 1 and "Soldier" not in s.names("grave")
    s = Scene(hand=["Raise the Alarm"], colours="WU", lands=12).cast("Raise the Alarm").end().end()
    assert s.id("Soldier") in D.can_attack(s.g, 0)
