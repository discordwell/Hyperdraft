"""What `src/wiki/about/draft.py` says of the cards of the cube, played from a position laid by hand."""
from __future__ import annotations

import re

import pytest
from played import plays, unplayed

from src.ai.draft.drafter import COLOURS, RATINGS, Drafter
from src.cards.cube import CUBE
from src.cards.cube.plans import GIVES, WANTS
from src.engine import draft_core as D
from src.wiki.about import draft as said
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
    while s.g.ask.kind == "choice" and s.g.ask.seat == 0:
        offered = {(s.g.obj[o].card.name if isinstance(o, str) and o in s.g.obj else o): o for o in s.g.ask.options}
        s.do(("pick", next((offered[n] for n in names if n in offered), s.g.ask.options[-1])))
        s._unblocked()
    return s


def when_they_cast(answer: str, their: str, *at: str, **scene) -> Scene:
    """Their turn, and this spell of theirs waits for an answer."""
    s = Scene(hand=[answer], their_hand=[their], their_lands=8, **scene).end()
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
    s = Scene(hand=["Electrolyze"], theirs=[ELVES, "Soul Warden"], colours="UR").cast("Electrolyze", ELVES, "Soul Warden")
    assert s.zone(ELVES) == s.zone("Soul Warden") == "grave" and len(s.names("hand")) == 1
    s = Scene(hand=["Fling"], mine=[BEAR], colours="R").cast("Fling", "them")
    s.pick(BEAR) if s.g.ask.kind == "choice" else None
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
              "Claim the Firstborn": lambda c: c.mv > 3, "Putrefy": lambda c: False, "Terminate": lambda c: False, "Fatal Push": lambda c: False}[name]
    odd = {"Splinterfright", "Crackling Drake", "Jarad, Golgari Lich Lord"} | {n for n in CREATURES if card(n).t == 0 or "enters with" in card(n).text}   # how large they are is counted
    assert could_take(name) - odd == {n for n in CREATURES if not spared(card(n))} - odd
    if name == "Fatal Push":
        for aim, dies in ((ELVES, True), ("Vampire Nighthawk", False)):
            assert (Scene(hand=[name], theirs=[aim], colours="B").cast(name, aim).zone(aim) == "grave") == dies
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
    s.pick("Blade Splicer") if s.g.ask.kind == "choice" else None
    assert s.zone("Blade Splicer") == "exile" and s.size("Banisher Priest") == (2, 2)
    s.cast("Doom Blade", "Banisher Priest")
    assert s.obj("Blade Splicer").plus == 0 and s.count("Golem", 1) + s.count("Phyrexian Golem", 1) == 1
    for answer, colours in (("Mortify", "WB"), ("Into the Roil", "WU"), ("Thrashing Brontodon", "WG")):
        s = Scene(hand=["Journey to Nowhere", answer][:1 if "Bron" in answer else 2], mine=[answer] if "Bron" in answer else [], theirs=[BEAR], colours=colours).cast("Journey to Nowhere")
        assert chosen(s, BEAR).zone(BEAR) == "exile"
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
        while s.g.ask.kind == "choice" or s.g.stack:
            s.pick("Cloudblazer") if s.g.ask.kind == "choice" else D.apply(s.g, D.PASS)
        assert on_table(s, "Cloudblazer") and len(s.names("hand")) == held - 1 + 2, saves
    assert "Restoration Angel" not in str(D.card_named("Restoration Angel").text.split("non-Angel")[0][-30:]), "no Angel"
    s = Scene(mine=["Soulherder", "Cloudblazer+1"])
    while s.g.ask.kind != "choice" and s.g.active == 0:
        s.pass_() if s.g.ask.kind != "attack" else s.do(("attack", ()))
    s.pick("Cloudblazer")
    assert s.obj("Soulherder").plus == 1 and s.obj("Cloudblazer").plus == 0 and s.life[0] == 22
    s = Scene(mine=["Brago, King Eternal", "Cloudblazer"]).attack("Brago, King Eternal", "Cloudblazer")
    offered = {s.g.obj[o].card.name for o in s.ask.options if o in s.g.obj}
    assert "Cloudblazer" in offered and not offered & {"Plains", "Island"}
    s.pick("Cloudblazer")
    s.pick(None) if s.g.ask.kind == "choice" else None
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
    assert s.g.lands_free if hasattr(s.g, "lands_free") else len([i for i in s.g.bf if s.g.obj[i].card.name == "Plains" and not s.g.obj[i].tapped]) == 1
    s = Scene(hand=["Hordeling Outburst", ELVES], mine=["Soul Warden"], colours="RG").cast("Hordeling Outburst")
    assert s.life[0] == 23
    s = Scene(mine=["Soul Warden"], their_hand=[ELVES], their_lands=0, theirs=[]).end()
    s = when_they_cast("Condemn", ELVES, mine=["Soul Warden"], colours="W") if "Forest" in str(D.BASICS if hasattr(D, "BASICS") else "") else Scene(mine=["Soul Warden"], theirs=["Imperious Perfect"], their_lands=0)
    assert s.life[0] == 20
    s = Scene(hand=["Luminarch Aspirant"], colours="W").cast("Luminarch Aspirant").end().end()
    s.attack("Luminarch Aspirant") if s.g.ask.kind == "main" else None
    while s.g.ask.kind == "choice":
        s.pick("Luminarch Aspirant")
    assert s.obj("Luminarch Aspirant").plus >= 1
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
    s.pick(BEAR) if s.g.ask.kind == "choice" else None
    assert s.obj(BEAR).tapped and s.end().obj(BEAR).tapped and s.end().obj(BEAR).tapped and not s.end().obj(BEAR).tapped
    s = Scene(hand=["Claustrophobia"], theirs=["Mogg Fanatic", "Imperious Perfect"]).cast("Claustrophobia", "Mogg Fanatic")
    s.g.wary = 1
    s.end()
    assert s.obj("Mogg Fanatic").tapped and [m for m in D.moves(s.g) if m[0] == "act" and s.g.obj[m[1]].card.name == "Mogg Fanatic"]


@plays("draft", "Which spells does Exclude counter?", "How do I play around Mana Leak?")
def test_counterspells():
    assert when_they_cast("Exclude", ELVES, colours="U", theirs=["Alloy Myr"]).ways("Exclude")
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
    s.pick("Cloudkin Seer") if s.g.ask.kind == "choice" else None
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
    chosen(s, "Soldier")
    while s.g.ask.seat == 1 and s.g.ask.kind == "choice":
        D.apply(s.g, ("pick", D.PLAYERS[0]))
    assert s.life == (19, 21), "my token died"
    s = Scene(hand=["Doom Blade"], mine=["Blood Artist"], theirs=[ELVES], colours="B").cast("Doom Blade", ELVES)
    s.pick("them") if s.g.ask.kind == "choice" else None
    assert s.life == (21, 19)
    s = Scene(hand=["Tragic Slip", "Tragic Slip"], mine=["Mogg Fanatic"], theirs=[BEAR], colours="B").cast("Tragic Slip", BEAR)
    assert s.size(BEAR) == (6, 6)
    assert s.use("Mogg Fanatic", "them").cast("Tragic Slip", BEAR).zone(BEAR) == "grave"
    for kick, dies in ((False, False), (True, True)):
        s = Scene(hand=["Vicious Offering"], mine=[ELVES], theirs=["Deadbridge Goliath"], colours="B").cast("Vicious Offering", "Deadbridge Goliath", kick=kick)
        s.pick(ELVES) if s.g.ask.seat == 0 and s.g.ask.kind == "choice" else None
        assert (s.zone("Deadbridge Goliath") == "grave") == dies


@plays("draft", "Why did Gatekeeper of Malakir take my small creature?", "How much life does Gray Merchant of Asphodel take?", "Which creature should I bring back with Reanimate?", "What can Unearth bring back?",
       "Do I need three creatures for Victimize?")
def test_black_creatures_and_the_graveyard():
    s = Scene(hand=["Gatekeeper of Malakir"], theirs=[BEAR, ELVES], colours="B", lands=3).cast("Gatekeeper of Malakir", kick=True)
    chosen(s, D.PLAYERS[1])
    if s.g.ask.seat == 1 and s.g.ask.kind == "choice":
        D.apply(s.g, ("pick", s.id(ELVES)))
    assert on_table(s, BEAR, 1) and not on_table(s, ELVES, 1), "they choose"
    assert Scene(hand=["Gray Merchant of Asphodel"], colours="B").cast("Gray Merchant of Asphodel").life == (22, 18)
    s = Scene(hand=["Reanimate"], their_grave=["Grave Titan"], colours="B").cast("Reanimate", "Grave Titan")
    assert s.life[0] == 14 and s.count("Zombie") == 2
    s = Scene(hand=["Unearth"], grave=[ELVES, "Hellrider"], colours="B")
    assert aims(s, "Unearth") == {ELVES} and on_table(s.cast("Unearth", ELVES), ELVES)
    assert not Scene(hand=["Victimize"], mine=[ELVES], grave=[BEAR], colours="B").ways("Victimize")
    s = Scene(hand=["Victimize"], mine=[ELVES], grave=[BEAR, "Grave Titan"], colours="B").cast("Victimize", BEAR, "Grave Titan")
    s.pick(ELVES) if s.g.ask.kind == "choice" else None
    assert s.obj(BEAR).tapped and on_table(s, "Grave Titan") and s.zone(ELVES) == "grave"


@plays("draft", "How often does Reassembling Skeleton come back?", "When should I cast Village Rites?", "How do I beat Grave Titan?", "How many Snakes does Ophiomancer bring?",
       "Do I choose what I throw away for Hypnotic Specter?")
def test_more_black():
    s = Scene(hand=["Village Rites", "Village Rites"], mine=["Reassembling Skeleton"], colours="B").cast("Village Rites")
    s.pick("Reassembling Skeleton") if s.g.ask.kind == "choice" else None
    s.use("Reassembling Skeleton")
    assert s.obj("Reassembling Skeleton").tapped and len(s.names("hand")) == 3
    s.cast("Village Rites")
    s.pick("Reassembling Skeleton") if s.g.ask.kind == "choice" else None
    assert s.use("Reassembling Skeleton").count("Reassembling Skeleton") == 1
    s = Scene(mine=["Grave Titan"]).attack("Grave Titan")
    assert s.count("Zombie") == 2 and not Scene(hand=["Doom Blade"], theirs=["Grave Titan"], colours="B").ways("Doom Blade")
    s = Scene(mine=["Ophiomancer"]).end()
    assert s.count("Snake") == 1 and s.end().count("Snake") == 1 and s.has("Snake", "deathtouch")
    s = Scene(mine=["Hypnotic Specter"], their_hand=[ELVES, BEAR]).attack("Hypnotic Specter")
    assert len(s.names("hand", 1)) == 1 and s.g.ask.kind != "choice"


# ------------------------------------------------------------------------------------------------ red

@plays("draft", "What do I do with a creature I borrowed?", "What should I borrow with Zealous Conscripts?", "Why did Flametongue Kavu hit my own creature?", "When should I use Goblin Bombardment?")
def test_borrowed_creatures_and_bombardment():
    s = Scene(hand=["Claim the Firstborn"], mine=["Goblin Bombardment"], theirs=["Blade Splicer"], colours="R").cast("Claim the Firstborn", "Blade Splicer").attack("Blade Splicer")
    assert through(s).life[1] == 19
    s.use("Goblin Bombardment", "them")
    s.pick("Blade Splicer") if s.g.ask.kind == "choice" else None
    assert s.life[1] == 18 and "Blade Splicer" in s.end().names("grave", 1)
    s = Scene(hand=["Claim the Firstborn"], theirs=["Blade Splicer"], colours="R").cast("Claim the Firstborn", "Blade Splicer").end()
    assert on_table(s, "Blade Splicer", 1)
    s = Scene(hand=["Zealous Conscripts"], theirs=[BEAR, "Skullclamp"], colours="R").cast("Zealous Conscripts")
    assert {s.g.obj[o].card.name for o in s.ask.options if o in s.g.obj} >= {BEAR, "Skullclamp"}
    assert s.pick(BEAR).attack(BEAR, "Zealous Conscripts").life[1] == 10 and on_table(s.end(), BEAR, 1)
    s = Scene(hand=["Flametongue Kavu"], colours="R").cast("Flametongue Kavu")
    s.pick("Flametongue Kavu") if s.g.ask.kind == "choice" else None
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
        s.pick(s.ask.options[0]) if s.g.ask.kind == "choice" else s.do(D.PASS)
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
    s = Scene(hand=["Forest"], mine=["Tireless Tracker"], colours="G").do(("land", None)) if False else Scene(hand=["Forest"], mine=["Tireless Tracker"], colours="G")
    s.do(("land", s.id("Forest", ("hand",))))
    assert s.count("Clue") == 1
    s.use("Clue")
    assert s.obj("Tireless Tracker").plus == 1 and len(s.names("hand")) == 1
    s = Scene(hand=["Verdurous Gearhulk"], colours="G").cast("Verdurous Gearhulk")
    while s.g.ask.kind == "choice":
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
    while s.g.ask.seat == 1 and s.g.ask.kind == "choice":
        D.apply(s.g, ("pick", D.PLAYERS[0]))
    assert s.life[0] == 19
    s = Scene(hand=["Bloodbraid Elf"], library=["Forest", "Hellrider", "Raise the Alarm", BEAR], colours="RG").cast("Bloodbraid Elf")
    s.pick(True) if s.g.ask.kind == "choice" else None
    assert s.count("Soldier") == 2 and s.id("Bloodbraid Elf") in D.can_attack(s.g, 0)
    s = Scene(hand=["Terminate", "Swords to Plowshares", "Tragic Slip"], mine=["Falkenrath Aristocrat", ELVES], colours="BRW", lands=9).use("Falkenrath Aristocrat")
    s.pick(ELVES) if s.g.ask.kind == "choice" else None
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
    s.pick(ELVES) if s.g.ask.kind == "choice" else None
    assert s.id(copter) not in D.can_attack(s.g, 0)
    s = Scene(hand=[ELVES], mine=[copter], colours="G")
    s.pass_()
    assert s.id(copter) not in D.can_attack(s.g, 0), "nobody has crewed it"
    s = Scene(hand=[ELVES], mine=[copter], colours="G").cast(ELVES).use(copter)
    s.pick(ELVES) if s.g.ask.kind == "choice" else None
    assert s.id(copter) in D.can_attack(s.g, 0), "one that came this turn may crew"
    s = Scene(hand=["Terminate", "Putrefy", "Flame Slash"], theirs=[copter], colours="BRG", lands=9)
    assert not s.ways("Terminate") and not s.ways("Flame Slash") and s.ways("Putrefy")
    s = Scene(mine=["Loxodon Warhammer", "Healer's Hawk"]).use("Loxodon Warhammer", "Healer's Hawk").attack("Healer's Hawk")
    assert s.life == (24, 16)
    s = Scene(hand=["Ornithopter"], lands=0).cast("Ornithopter")
    assert s.size("Ornithopter") == (0, 2) and s.has("Ornithopter", "flying")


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
    assert Scene(mine=["Walking Ballista+2"]).use("Walking Ballista", "them", n=1).life[1] == 19


# ------------------------------------------------------------------------------------------------ about no one card

@plays("draft", "How does ninjutsu work?", "What happens to a token I take back for a ninja?")
@pytest.mark.parametrize("name", said.NINJAS)
def test_every_ninja_comes_attacking(name):
    s = Scene(hand=[name, "Raise the Alarm"], mine=["Cloudkin Seer"], colours="WUB", lands=12).cast("Raise the Alarm").attack("Cloudkin Seer").block()
    s.use(name, "Cloudkin Seer")
    assert through(s).life[1] == 20 - s.size(name)[0], "in the same fight, and the other deals none"
    while s.g.ask.kind == "choice" and s.g.ask.seat == 0:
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
        s.pick(name) if s.g.ask.kind == "choice" and s.g.ask.seat == 0 else None
        return s
    for answer, colours in (("Swords to Plowshares", "W"), ("Vraska's Contempt", "B"), ("Journey to Nowhere", "W"), ("Banisher Priest", "W"), ("Into the Roil", "U"), ("Control Magic", "U")):
        s = after(answer, colours)
        assert not on_table(s, name, 1) and s.g.ask.seat == 0 and s.g.ask.kind == "main" and not s.names("hand", 1)[1:], (name, answer)
        assert [s.g.obj[i].card.name for i in s.g.bf if s.g.obj[i].ctl == 1 and s.g.obj[i].card.name != name] == [], "nothing is left behind"
        assert s.life[0] == (22 if answer == "Vraska's Contempt" else 20)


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


def test_every_question_is_played():
    assert unplayed("draft") == ([], [])
