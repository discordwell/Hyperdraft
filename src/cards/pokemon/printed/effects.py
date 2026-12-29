"""What each printed effect does, as functions of ``src/engine/pokemon_core.py``'s game.

Keyed by what the card prints: an attack by (card, attack), an Ability by its name, a Trainer by its name. An attack
without an entry does its printed damage. A function that asks a seat something ends there and names the one that goes
on with the answer.
"""
from __future__ import annotations

from typing import Any, Callable, Optional

from src.engine.pokemon_core import (
    ENERGY, ITEM, POKEMON, STADIUM, SUPPORTER, TOOL, Attack, Card, Game, Mon, clear_stadium, strike,
)

ATTACKS: dict[tuple[str, str], dict[str, Any]] = {}
ABILITIES: dict[str, dict[str, Any]] = {}
TRAINERS: dict[str, dict[str, Any]] = {}


# ---------------------------------------------------------------- shared
def foe(g: Game, me: int):
    return g.seats[1 - me]


def ids(mons: list[Mon]) -> list[str]:
    return [m.id for m in mons]


def basic_energy(card: Card) -> bool:
    return card.kind == ENERGY


def no_rule_box(card: Card) -> bool:
    return not card.tags & {"ex", "radiant"}


def foe_bench(g: Game, me: int) -> list[str]:
    return ids(foe(g, me).bench)


def no_foe_bench(g: Game, me: int) -> Optional[str]:
    return None if foe(g, me).bench else "Their Bench is empty"


def own_bench(g: Game, me: int) -> list[str]:
    return ids(g.seats[me].bench)


def no_own_bench(g: Game, me: int) -> Optional[str]:
    return None if g.seats[me].bench else "Your Bench is empty"


def needs_deck(g: Game, me: int) -> Optional[str]:
    return None if g.seats[me].deck else "Your deck is empty"


def pull_up(g: Game, me: int, target: str) -> None:
    g.swap(1 - me, target)


def others(g: Game, me: int, n: int) -> Optional[str]:
    """Why ``n`` other cards cannot be discarded for a card still in the hand."""
    return None if len(g.seats[me].hand) > n else f"Needs {n} other card{'s' if n > 1 else ''} to discard"


def pay_cards(g: Game, me: int, n: int, name: str, then: Callable, *data: Any) -> None:
    """Discard ``n`` cards of the hand, chosen, then go on."""
    g.picks(me, "discard", f"{name}: discard {n}" if n > 1 else f"{name}: discard a card", g.seats[me].hand, n, n,
            _paid_cards, then, data, label="Discard {}", source=name)


def _paid_cards(g: Game, me: int, got: tuple, then: Callable, data: tuple) -> None:
    for c in got:
        g.toss(me, c)
    then(g, me, got, *data)


def search(g: Game, me: int, name: str, what: str, test: Callable[[Card], bool], high: int, then: Callable,
           *data: Any, label: str = "Take {}", secret: bool = False) -> None:
    """Look through the deck for up to ``high`` cards that pass."""
    g.picks(me, "search", f"{name}: {what}", g.look_through(me, test), 0, high, then, *data, where="deck",
            stop="No more", label=label, source=name, idle=high == 1, secret=secret)


def to_hand(g: Game, me: int, got: tuple, reveal: bool = True) -> None:
    for c in got:
        g.fetch(me, c, reveal=reveal)
    g.shuffle_deck(me)


def to_bench(g: Game, me: int, got: tuple) -> None:
    for c in got:
        if g.room(me) > 0:
            g.bench(me, c, g.seats[me].deck)
    g.shuffle_deck(me)


def fill_bench(g: Game, me: int, name: str, one: str, many: str, test: Callable[[Card], bool], high: int, words: str = "put {} on your Bench") -> None:
    most = min(high, g.room(me))  # "up to 2" was asked where one place was left (2026-12-29)
    search(g, me, name, words.format(f"up to {most} {many}" if most > 1 else f"a {one}"), test, most, to_bench, label="Put {} on the Bench")


def basic(card: Card) -> bool:
    return card.kind == POKEMON and card.stage == 0


def no_room(g: Game, me: int) -> Optional[str]:
    return "Your Bench is full" if g.room(me) <= 0 else needs_deck(g, me)


# ---------------------------------------------------------------- attacks
def attack(card: str, name: str, **what: Any) -> None:
    ATTACKS[card, name] = what


def then_do(after: Callable) -> Callable:
    """An attack that does its damage, then ``after(g, me)``."""
    def run(g: Game, me: int, a: Attack) -> None:
        strike(g, me, a)
        after(g, me)
    return run


def rest(g: Game, me: int) -> None:
    """It can't attack during its owner's next turn."""
    g.put_mark(g.seats[me].active, "rest", g.turn + 2)


def counters_on(m: Mon) -> int:
    return m.damage // 10


def strike_one(damage: Callable[[Game, int, Mon], int]) -> Callable:
    """An attack that does its damage to one of the other seat's Pokémon, chosen."""
    def run(g: Game, me: int, a: Attack) -> None:
        g.ask(me, "target", f"{a.name}: choose a Pokémon", ids(foe(g, me).mons()), _struck_one,
              damage(g, me, g.seats[me].active), source=a.name, label="Hit {}")
    return run


def _struck_one(g: Game, me: int, pick: str, amount: int) -> None:
    g.hit(me, amount, pick)


def under_counters(g: Game, me: int) -> list[str]:
    """The other seat's Pokémon that damage counters can be put on: a Battle Cage keeps them off the Bench."""
    s = foe(g, me)
    return ids([m for m in s.mons() if m is s.active] if g.stadium_name() == "Battle Cage" else s.mons())


def dive(g: Game, me: int, a: Attack) -> None:
    """It does its damage, and puts damage counters on the other seat's Bench in any way. It is over once the rest could change
    nothing: what falls is looked at after the attack all the same."""
    strike(g, me, a)
    _spread(g, me, None, a.spread)


def _spread(g: Game, me: int, pick: Optional[str], left: int, put: tuple[str, ...] = ()) -> None:
    bench = foe(g, me).bench
    floor = 0
    if pick is not None:
        g.hurt(g.mon(pick), 10)
        left, put = left - 1, tuple(sorted((*put, pick)))
        floor = next(i for i, m in enumerate(bench) if m.id == pick)
    if left > 0 and g.stadium_name() != "Battle Cage" and not g.spent(me):
        g.ask(me, "counter", f"Put {left} more damage counter{'s' if left > 1 else ''} on their Bench", ids(bench),
              _spread, left, put, label="1 damage counter on {}", floor=floor)


def ghost_eye(g: Game, me: int, a: Attack) -> None:
    g.hurt(foe(g, me).active, 10 * a.counters)


def volt_cyclone(g: Game, me: int) -> None:
    m = g.seats[me].active
    if m is not None and m.energy and g.seats[me].bench:
        g.ask(me, "energy", "Volt Cyclone: move which Energy to the Bench?", g.names(m.energy), _switch_to, "Volt Cyclone",
              where="energy", label="Move {}", source="Volt Cyclone")


def discard_stadium(g: Game, me: int, a: Attack) -> None:
    clear_stadium(g)


def scorch(g: Game, me: int) -> None:
    if g.stadium and g.stadium[1] != me:
        clear_stadium(g)
        g.seats[1 - me].barred = g.turn + 1


def may_discard_stadium(g: Game, me: int) -> None:
    if g.stadium:
        g.ask(me, "stadium", f"Discard {g.stadium_name()}?", ("yes", "no"), _stadium_chosen, where="words",
              words=(f"Discard {g.stadium_name()}", f"Leave {g.stadium_name()} in play"))


def _stadium_chosen(g: Game, me: int, pick: str) -> None:
    if pick == "yes":
        clear_stadium(g)


def shed_own(n: int) -> Callable:
    """Discard ``n`` Energy from the Pokémon that attacks."""
    def after(g: Game, me: int) -> None:
        g.picks(me, "energy", "Discard an Energy" if n == 1 else f"Discard {n} Energy", g.seats[me].active.energy, n, n,
                _shed_own, where="energy", label="Discard {}")
    return after


def _shed_own(g: Game, me: int, got: tuple) -> None:
    for e in got:
        g.shed(g.seats[me].active, e)


def shed_everything(g: Game, me: int) -> None:
    for e in list(g.seats[me].active.energy):
        g.shed(g.seats[me].active, e)


def thunder_wave(g: Game, me: int, a: Attack) -> None:
    if g.flip("Thunder Wave"):
        g.afflict(foe(g, me).active, "paralyzed")


def call_duskulls(g: Game, me: int, a: Attack) -> None:
    fallen = [c for c in g.seats[me].discard if g.cards[c].name == "Duskull"]
    g.picks(me, "recover", f"Put {up_to(g.room(me), fallen)} Duskull on your Bench", fallen, 0, min(3, g.room(me)), _duskulls, where="discard",
            label="Put {} on the Bench")


def _duskulls(g: Game, me: int, got: tuple) -> None:
    for c in got:
        g.bench(me, c, g.seats[me].discard)


def hail_most(g: Game, me: int, m: Mon) -> int:
    return 60 * sum(g.letters(x).count("W") for x in g.seats[me].mons())


def hail_blade(g: Game, me: int, a: Attack) -> None:
    _hail(g, me, None, 0, 0)


def _hail(g: Game, me: int, pick: Optional[str], thrown: int, floor: int) -> None:
    """Energy is thrown one at a time, from any Pokémon; stopping strikes."""
    mons = g.seats[me].mons()
    if pick is not None:
        at = next(i for i, m in enumerate(mons) if pick in m.energy)
        g.shed(mons[at], pick)
        mons = g.seats[me].mons()
        thrown, floor = thrown + 1, at
    waters = [next((e for e in m.energy if g.cards[e].type == "W"), None) for m in mons]
    options = tuple(e for e in waters if e is not None)
    if not options:
        g.hit(me, 60 * thrown)
        return
    now, then, most = (g.dealt(me, g.seats[me].active, foe(g, me).active, 60 * n) for n in (thrown, thrown + 1, thrown + hail_most(g, me, mons[0]) // 60))
    g.ask(me, "energy", f"Hail Blade does {now} damage now. Each Water Energy you discard adds {then - now}", options, _hailed, thrown, floor,
          where="energy", stop=f"Strike for {now}", label=f"Discard {{}}: {then - now} more",
          floor=sum(1 for e in waters[:floor] if e is not None), source="Hail Blade", comes_to=(now, most))


def _hailed(g: Game, me: int, pick: Optional[str], thrown: int, floor: int) -> None:
    if pick is None:
        g.hit(me, 60 * thrown)
    else:
        _hail(g, me, pick, thrown, floor)


def shuriken(g: Game, me: int, a: Attack) -> None:
    shed_own(2)(g, me)
    g.next((_shuriken, (me,)))


def _shuriken(g: Game, me: int) -> None:
    g.ask(me, "target", "Moonlight Shuriken: 90 damage to 2 of their Pokémon", ids(foe(g, me).mons()), _shuriken_two,
          None, label="Hit {}", source="Moonlight Shuriken")


def _shuriken_two(g: Game, me: int, pick: str, first: Optional[str]) -> None:
    g.hit(me, 90, pick)
    if first is None:
        rest_of = [m for m in ids(foe(g, me).mons()) if m != pick]
        if rest_of:
            g.ask(me, "target", "Moonlight Shuriken: 90 damage to one more", rest_of, _shuriken_two, pick,
                  label="Hit {}", source="Moonlight Shuriken")


def freeze_evolved(g: Game, me: int) -> None:
    target = foe(g, me).active
    if g.face(target).stage > 0:
        g.put_mark(target, "rest", g.turn + 1)


def hack(g: Game, me: int, a: Attack) -> None:
    """Genome Hacking: one of the other Active's own attacks, used as this one."""
    theirs = [x for x in g.face(foe(g, me).active).attacks if x.name != "Genome Hacking"]
    if theirs:
        g.ask(me, "attack", "Genome Hacking: use which attack?", tuple(str(i) for i in range(len(theirs))), _hacked,
              tuple(theirs), where="words", words=tuple(f"Use {x.name}" for x in theirs), source="Genome Hacking")


def _hacked(g: Game, me: int, pick: str, theirs: tuple[Attack, ...]) -> None:
    a = theirs[int(pick)]
    (a.run or strike)(g, me, a)


def hack_most(g: Game, me: int, m: Mon) -> int:
    target = foe(g, me).active
    if target is None:
        return 0
    return max((x.most or x.amount or _printed(x))(g, me, m) for x in g.face(target).attacks
               if x.name != "Genome Hacking") if any(x.name != "Genome Hacking" for x in g.face(target).attacks) else 0


def _printed(a: Attack) -> Callable:
    return lambda g, me, m: a.damage


def amp(g: Game, me: int, a: Attack) -> None:
    g.bounty = 1
    strike(g, me, a)


def motivate(g: Game, me: int) -> None:
    waiting = [c for c in g.seats[me].discard if g.cards[c].kind == ENERGY]
    if waiting and g.seats[me].bench:
        g.ask(me, "target", "Motivate: who gets the Energy?", own_bench(g, me), _motivate_who, stop="Nobody",
              label="Attach to {}", source="Motivate")


def _motivate_who(g: Game, me: int, pick: Optional[str]) -> None:
    if pick is not None:
        waiting = [c for c in g.seats[me].discard if g.cards[c].kind == ENERGY]
        g.picks(me, "recover", f"Motivate: attach {up_to(2, waiting)} Energy", waiting, 1, 2, _motivated, pick, where="discard",
                label="Attach {}", source="Motivate")


def _motivated(g: Game, me: int, got: tuple, target: str) -> None:
    for c in got:
        g.attach(me, c, g.seats[me].discard, g.mon(target))


def cure_self(g: Game, me: int) -> None:
    m = g.seats[me].active
    if m.status:
        g.touch(m).status = ()
        g.beat("well", on=m.id)


def shoot(g: Game, me: int, a: Attack) -> None:
    """Tumbling Attack: 20 more on heads."""
    g.hit(me, a.damage + (20 if g.flip(a.name) else 0))


def drum(g: Game, me: int) -> None:
    g.put_mark(foe(g, me).active, "dearer", g.turn + 1, 1)


def recoil(n: int) -> Callable:
    def after(g: Game, me: int) -> None:
        g.hurt(g.seats[me].active, n, "recoil")
    return after


def whirlpool(g: Game, me: int) -> None:
    target = foe(g, me).active
    if target.energy and g.flip("Whirlpool"):
        g.picks(me, "energy", "Whirlpool: discard an Energy", target.energy, 1, 1, _whirled, target.id, where="energy",
                label="Discard {}", source="Whirlpool")


def _whirled(g: Game, me: int, got: tuple, target: str) -> None:
    for e in got:
        g.shed(g.mon(target), e)


def evolution(g: Game, me: int, a: Attack) -> None:
    """Technical Machine: Evolution, for up to two Pokémon of the Bench."""
    g.look_through(me, lambda card: False)
    if not any([_grows_to(g, me, m) for m in g.seats[me].bench]):
        g.beat("nothing", seat=me, where="deck", name="Evolution")
    _evolve_next(g, me, (), 2)


def _grows_to(g: Game, me: int, m: Mon) -> list[str]:
    name = g.face(m).name
    return sorted((c for c in g.seats[me].deck if g.cards[c].evolves_from == name), key=lambda c: (g.cards[c].name, c))


def _evolve_next(g: Game, me: int, done: tuple, left: int) -> None:
    can = [m.id for m in g.seats[me].bench if m.id not in done and _grows_to(g, me, m)] if left else []
    if can:
        # The second is a choice of its own, also where only one is left: "Evolve Kirlia" evolved a Ralts as well (2026-12-29).
        g.ask(me, "target", "Evolution: which Pokémon evolves?" if not done else "Evolution: one more?", can, _evolve_who, done, left, stop="No more" if done else "None",
              label="Evolve {}", source="Evolution", idle=not done)
    else:
        if left and done and not g.quiet:  # one evolved, the turn went over, and nobody had said why the others did not (2026-12-29)
            s = g.seats[me]
            mine = [g.cards[c] for c in (*s.deck, *s.hand, *s.discard, *s.prizes)]
            stay = dict.fromkeys(g.face(m).name for m in s.bench if m.id not in done)
            grow = [n for n in stay if any(n in (c.evolves_from, c.root) for c in mine)]
            if grow:
                g.beat("nothing", seat=me, where="deck", name="Evolution", sought=f"For {', '.join(grow[:-1])}{' and ' if grow[1:] else ''}{grow[-1]}")
        g.shuffle_deck(me)


def _evolve_who(g: Game, me: int, pick: Optional[str], done: tuple, left: int) -> None:
    if pick is None:
        g.shuffle_deck(me)
        return
    g.next((_evolve_next, (me, (*done, pick), left - 1)))
    g.ask(me, "search", "Evolution: into which?", g.names(_grows_to(g, me, g.mon(pick))), _evolve_into, pick,
          where="deck", label="Evolve into {}", source="Evolution")


def _evolve_into(g: Game, me: int, pick: str, target: str) -> None:
    g.evolve(me, pick, g.mon(target), hand=False)


attack("Charmander", "Blazing Destruction", run=discard_stadium, harms=False)
attack("Charmeleon", "Fire Blast", run=then_do(shed_own(1)))
attack("Charizard ex", "Burning Darkness", amount=lambda g, me, m: 180 + 30 * g.taken(1 - me))
attack("Pidgeot ex", "Blustery Wind", run=then_do(may_discard_stadium))
attack("Duskull", "Come and Get You", run=call_duskulls, harms=False)
attack("Dusknoir", "Shadow Bind", run=then_do(lambda g, me: g.put_mark(foe(g, me).active, "held", g.turn + 1)))
attack("Fezandipiti ex", "Cruel Arrow", run=strike_one(lambda g, me, m: 100), most=lambda g, me, m: 100, anywhere=True)
attack("Chien-Pao ex", "Hail Blade", run=hail_blade, most=hail_most)
attack("Radiant Greninja", "Moonlight Shuriken", run=shuriken, most=lambda g, me, m: 90, anywhere=True)
attack("Iron Bundle", "Refrigerated Stream", run=then_do(freeze_evolved))
attack("Mew ex", "Genome Hacking", run=hack, most=hack_most)
attack("Miraidon ex", "Photon Blaster", run=then_do(rest))
attack("Iron Hands ex", "Amp You Very Much", run=amp)
attack("Latias ex", "Eon Blade", run=then_do(rest))
attack("Squawkabilly ex", "Motivate", run=then_do(motivate))
attack("Raikou", "Electro Fall", amount=lambda g, me, m: 30 + 90 * (
    sum(g.letters(x).count("L") for x in g.seats[me].mons()) >= 4))
attack("Gardevoir ex", "Miracle Force", run=then_do(cure_self))
attack("Drifloon", "Balloon Blast", amount=lambda g, me, m: 30 * counters_on(m))
attack("Scream Tail", "Roaring Scream", run=strike_one(lambda g, me, m: 20 * counters_on(m)),
       most=lambda g, me, m: 20 * counters_on(m), anywhere=True)
attack("Munkidori", "Mind Bend", run=then_do(lambda g, me: g.afflict(foe(g, me).active, "confused")))
attack("Flutter Mane", "Hex Hurl", run=dive, spread=2)
attack("Lillie's Clefairy ex", "Full Moon Rondo", amount=lambda g, me, m: 20 + 20 * (
    len(g.seats[me].bench) + len(g.seats[1 - me].bench)))
attack("Mimikyu", "Ghost Eye", run=ghost_eye, counters=7)
attack("Chi-Yu", "Scorching Earth", run=then_do(scorch))
attack("Zapdos", "Thunder Wave", run=thunder_wave)
attack("Zapdos", "Thunderbolt", run=then_do(shed_everything))
attack("Iron Thorns ex", "Volt Cyclone", run=then_do(volt_cyclone))
attack("Dragapult ex", "Phantom Dive", run=dive, spread=6)
attack("Bloodmoon Ursaluna ex", "Blood Moon", run=then_do(rest))
attack("Radiant Charizard", "Combustion Blast", run=then_do(rest))
attack("Applin", "Tumbling Attack", run=shoot, amount=lambda g, me, m: 10, most=lambda g, me, m: 30, flips=True)
attack("Dipplin", "Do the Wave", amount=lambda g, me, m: 20 * len(g.seats[me].bench))
attack("Rillaboom", "Drum Beating", run=then_do(drum))
attack("Rillaboom", "Wood Hammer", run=then_do(recoil(50)))
attack("Goldeen", "Whirlpool", run=then_do(whirlpool))
attack("Seaking", "Rapid Draw", run=then_do(lambda g, me: g.draw(me, 2)))
attack("Technical Machine: Evolution", "Evolution", run=evolution, harms=False)


# ---------------------------------------------------------------- Abilities
def ability(name: str, **what: Any) -> None:
    ABILITIES[name] = what


def infernal_reign(g: Game, me: int, mid: str) -> None:
    fires = g.look_through(me, lambda card: card.name == "Fire Energy")
    if not fires:
        g.beat("nothing", seat=me, where="deck", name="Infernal Reign")
    _reign(g, me, None, min(3, len(fires)), 0)


def _reign(g: Game, me: int, pick: Optional[str], left: int, floor: int) -> None:
    mons = g.seats[me].mons()
    if pick is not None:
        fire = next(c for c in g.seats[me].deck if g.cards[c].name == "Fire Energy")
        g.attach(me, fire, g.seats[me].deck, g.mon(pick))
        left -= 1
        floor = next(i for i, m in enumerate(mons) if m.id == pick)
    if left > 0:
        g.ask(me, "attach", f"Infernal Reign: attach up to {left} more Fire Energy", ids(mons), _reigned, left, floor,
              stop="No more", label="Fire Energy to {}", floor=floor, source="Infernal Reign")
    else:
        g.shuffle_deck(me)


def _reigned(g: Game, me: int, pick: Optional[str], left: int, floor: int) -> None:
    if pick is None:
        g.shuffle_deck(me)
    else:
        _reign(g, me, pick, left, floor)


def quick_search(g: Game, me: int, mid: str, target: None) -> None:
    search(g, me, "Quick Search", "take a card", lambda card: True, 1, to_hand, False, secret=True)


def cursed_blast(damage: int) -> Callable:
    def use(g: Game, me: int, mid: str, target: str) -> None:
        g.hurt(g.mon(target), damage)
        m = g.touch(g.mon(mid))
        m.damage = max(m.damage, g.max_hp(m))
    return use


def fell_last_turn(g: Game, me: int, m: Optional[Mon] = None) -> Optional[str]:
    return None if g.seats[me].fell and g.seats[me].fell == g.turn - 1 else "None of yours was Knocked Out last turn"


def shivery_chill(g: Game, me: int, mid: str, target: None) -> None:
    search(g, me, "Shivery Chill", "take up to 2 Water Energy", lambda card: card.name == "Water Energy", 2, to_hand)


def concealed_cards(g: Game, me: int, mid: str, target: None) -> None:
    energies = [c for c in g.seats[me].hand if g.cards[c].kind == ENERGY]
    g.picks(me, "discard", "Concealed Cards: discard an Energy", energies, 1, 1, _paid_cards, _draw_two, (),
            label="Discard {}", source="Concealed Cards")


def _draw_two(g: Game, me: int, got: tuple) -> None:
    g.draw(me, 2)


def hyper_blower(g: Game, me: int, mid: str, target: None) -> None:
    them = foe(g, me)
    g.next((_blown, (me, mid)))
    g.ask(1 - me, "promote", "Hyper Blower: choose your new Active Pokémon", ids(them.bench), _blow_in,
          label="Send in {}", source="Hyper Blower")


def _blow_in(g: Game, seat: int, pick: str) -> None:
    g.swap(seat, pick)


def _blown(g: Game, me: int, mid: str) -> None:
    m = g.mon(mid)
    g.beat("gone", seat=me, on=mid)
    g.leave(me, m)


def restart(g: Game, me: int, mid: str, target: None) -> None:
    g.draw(me, 3 - len(g.seats[me].hand))


def tandem_unit(g: Game, me: int, mid: str, target: None) -> None:
    fill_bench(g, me, "Tandem Unit", "Lightning Pokémon", "Lightning Pokémon",
               lambda card: basic(card) and card.type == "L", 2)


def squawk(g: Game, me: int, mid: str, target: None) -> None:
    for c in list(g.seats[me].hand):
        g.toss(me, c)
    g.draw(me, 6)


def refinement(g: Game, me: int, mid: str, target: None) -> None:
    pay_cards(g, me, 1, "Refinement", _draw_two)


def psychic_in_discard(g: Game, me: int) -> Optional[str]:
    return next((c for c in g.seats[me].discard if g.cards[c].name == "Psychic Energy"), None)


def embraceable(g: Game, me: int, m: Mon) -> list[str]:
    return [x.id for x in g.seats[me].mons() if g.face(x).type == "P" and g.left(x) > 20]


def psychic_embrace(g: Game, me: int, mid: str, target: str) -> None:
    m = g.mon(target)
    g.attach(me, psychic_in_discard(g, me), g.seats[me].discard, m)
    g.hurt(m, 20)


def brain_can(g: Game, me: int, m: Mon) -> Optional[str]:
    if "D" not in g.letters(m):
        return "Needs a Darkness Energy on it"
    return None if any(x.damage for x in g.seats[me].mons()) else "None of yours has damage"


def brain_gives(g: Game, me: int) -> dict[str, int]:
    """From whom Adrena-Brain may take damage counters, and how many at most."""
    return {m.id: min(3, counters_on(m)) for m in g.seats[me].mons() if m.damage}


def adrena_brain(g: Game, me: int, mid: str, target: str) -> None:
    g.ask(me, "target", "Adrena-Brain: take damage counters from", brain_gives(g, me), _brain_from, target, label="Take from {}",
          source="Adrena-Brain")


def _brain_from(g: Game, me: int, pick: str, target: str) -> None:
    most = brain_gives(g, me)[pick]
    g.ask(me, "count", "Adrena-Brain: how many?", tuple(str(n) for n in range(most, 0, -1)), _brain_move, pick, target,
          where="words", words=tuple(f"Move {n} damage counter{'s' if n > 1 else ''}" for n in range(most, 0, -1)),
          source="Adrena-Brain")


def _brain_move(g: Game, me: int, pick: str, source: str, target: str) -> None:
    n = 10 * int(pick)
    g.heal(g.mon(source), n)
    g.hurt(g.mon(target), n)


def recon(g: Game, me: int, mid: str, target: None) -> None:
    top = g.top(me, 2)
    g.beat("look", seat=me, private=list(top), n=len(top))
    g.ask(me, "look", "Recon Directive: take one, the other goes to the bottom", g.names(top), _reconned, top, where="deck",
          label="Take {}", look=top, source="Recon Directive", secret=True)


def _reconned(g: Game, me: int, pick: str, top: tuple) -> None:
    g.fetch(me, pick, reveal=False)
    deck = g.seats[me].deck
    for c in top:
        if c != pick:
            g.replace((c,))
            deck.remove(c)
            deck.append(c)


def groove(g: Game, me: int, mid: str, target: None) -> None:
    search(g, me, "Boom Boom Groove", "take a card", lambda card: True, 1, to_hand, False, secret=True)


def groove_can(g: Game, me: int, m: Mon) -> Optional[str]:
    if not g.has(g.seats[me].active, "Festival Lead"):
        return "Your Active needs Festival Lead"
    return needs_deck(g, me)


ability("Infernal Reign", entry=infernal_reign)
ability("Quick Search", use=quick_search, can=lambda g, me, m: needs_deck(g, me), shared=True, chance=True)
for _name, _damage in (("Dusclops", 50), ("Dusknoir", 130)):  # one name, two sizes
    ABILITIES[f"{_name}: Cursed Blast"] = {"use": cursed_blast(_damage),
                                           "aims": lambda g, me, m: under_counters(g, me)}
ability("Flip the Script", use=lambda g, me, mid, t: g.draw(me, 3), can=fell_last_turn, shared=True, chance=True)
ability("Shivery Chill", use=shivery_chill, chance=True, can=lambda g, me, m: (
    needs_deck(g, me) if m is g.seats[me].active else "Only while it is Active"))
ability("Super Cold", once=False, takes=lambda g, me: _water_in_hand(g, me), aims=lambda g, me, m: ids(g.seats[me].mons()),
        can=lambda g, me, m: None if _water_in_hand(g, me) else "No Water Energy in your hand",
        use=lambda g, me, mid, target: g.attach(me, _water_in_hand(g, me), g.seats[me].hand, g.mon(target)))
ability("Concealed Cards", use=concealed_cards, chance=True, can=lambda g, me, m: (
    None if any(g.cards[c].kind == ENERGY for c in g.seats[me].hand) else "Needs an Energy to discard"))
ability("Hyper Blower", use=hyper_blower, can=lambda g, me, m: (
    "Only from the Bench" if m is g.seats[me].active else no_foe_bench(g, me)))
ability("Restart", use=restart, chance=True, can=lambda g, me, m: (
    needs_deck(g, me) if len(g.seats[me].hand) < 3 else "You hold 3 cards or more"))
ability("Tandem Unit", use=tandem_unit, can=lambda g, me, m: no_room(g, me), chance=True)
ability("Skyliner")
ability("Squawk and Seize", use=squawk, shared=True, chance=True,
        can=lambda g, me, m: None if g.turn <= 2 else "Only on your first turn")
ability("Refinement", use=refinement, chance=True, can=lambda g, me, m: (
    needs_deck(g, me) if g.seats[me].hand else "Needs a card to discard"))
ability("Psychic Embrace", once=False, use=psychic_embrace, aims=embraceable,
        can=lambda g, me, m: None if psychic_in_discard(g, me) else "No Psychic Energy in your discard pile")
ability("Adrena-Brain", use=adrena_brain, can=brain_can, aims=lambda g, me, m: under_counters(g, me))
ability("Midnight Fluttering")
ability("Recon Directive", use=recon, can=lambda g, me, m: needs_deck(g, me), chance=True)
ability("Seasoned Skill")
ability("Excited Heart")
ability("Fairy Zone")
ability("Safeguard")
ability("Wave Veil")
ability("Initialization")
ability("Festival Lead")
ability("Boom Boom Groove", use=groove, can=groove_can, chance=True)


def _water_in_hand(g: Game, me: int) -> Optional[str]:
    return next((c for c in g.seats[me].hand if g.cards[c].name == "Water Energy"), None)


# ---------------------------------------------------------------- Trainers
def trainer(name: str, play: Optional[Callable] = None, **what: Any) -> None:
    TRAINERS[name] = {"play": play, **what}


def kind_of(kind: str) -> Callable[[Card], bool]:
    return lambda card: card.kind == kind


def fetch_kinds(name: str, *wants: tuple[str, Callable[[Card], bool]]) -> Callable:
    """Take one card for each want, one after the other."""
    def play(g: Game, me: int, target: None = None) -> None:
        _fetch_next(g, me, (), name, wants)
    return play


def _fetch_next(g: Game, me: int, got: tuple, name: str, wants: tuple) -> None:
    for c in got:
        g.fetch(me, c)
    if wants:
        (what, test), *more = wants
        search(g, me, name, f"take {what}", test, 1, _fetch_next, name, tuple(more))
    else:
        g.shuffle_deck(me)


def iono(g: Game, me: int, target: None) -> None:
    sent = [g.hand_under(i) for i in (me, 1 - me)]
    if any(sent):
        for i in (me, 1 - me):
            g.draw(i, len(g.seats[i].prizes))


def research(g: Game, me: int, target: None) -> None:
    for c in list(g.seats[me].hand):
        g.toss(me, c)
    g.draw(me, 7)


def crispin(g: Game, me: int, target: None) -> None:
    search(g, me, "Crispin", "an Energy for your hand", basic_energy, 1, _crispin_two)


def _crispin_two(g: Game, me: int, got: tuple) -> None:
    for c in got:
        g.fetch(me, c)
    have = {g.cards[c].type for c in got}
    search(g, me, "Crispin", "an Energy to attach", lambda card: card.kind == ENERGY and card.type not in have, 1,
           _crispin_who, label="Attach {}")


def _crispin_who(g: Game, me: int, got: tuple) -> None:
    if got:
        g.ask(me, "attach", f"Crispin: who gets the {g.cards[got[0]].name}?", ids(g.seats[me].mons()), _crispin_on, got[0],
              label=f"Attach {g.cards[got[0]].name} to {{}}", source="Crispin")
    else:
        g.shuffle_deck(me)


def _crispin_on(g: Game, me: int, pick: str, energy: str) -> None:
    g.attach(me, energy, g.seats[me].deck, g.mon(pick))
    g.shuffle_deck(me)


def kieran(g: Game, me: int, target: None) -> None:
    if g.seats[me].bench:
        g.ask(me, "mode", "Kieran", ("switch", "harder"), _kieran, where="words", source="Kieran",
              words=("Switch your Active Pokémon", "30 more damage to an Active ex this turn"))
    else:
        _kieran(g, me, "harder")


def _kieran(g: Game, me: int, pick: str) -> None:
    if pick == "harder":
        g.seats[me].boost += 30
        g.beat("boost", seat=me, n=30)
    else:
        switch_own(g, me, "Kieran")


def black_belt(g: Game, me: int, target: None) -> None:
    g.seats[me].boost += 40
    g.beat("boost", seat=me, n=40)


def switch_own(g: Game, me: int, name: str) -> None:
    g.ask(me, "switch", f"{name}: who comes in?", own_bench(g, me), _blow_in, label="Send in {}", source=name)


def ultra_ball(g: Game, me: int, target: None) -> None:
    pay_cards(g, me, 2, "Ultra Ball", _ultra)


def _ultra(g: Game, me: int, paid: tuple) -> None:
    search(g, me, "Ultra Ball", "take a Pokémon", kind_of(POKEMON), 1, to_hand)


def candies(g: Game, me: int, m: Mon) -> list[str]:
    name = g.face(m).name
    return [c for c in g.seats[me].hand if g.cards[c].stage == 2 and g.cards[c].root == name]


def candy_aims(g: Game, me: int) -> list[str]:
    return [m.id for m in g.seats[me].mons() if len(m.cards) == 1 and m.came < g.turn and candies(g, me, m)]


def candy_can(g: Game, me: int) -> Optional[str]:
    if g.turn <= 2:
        return "Nothing evolves on a player's first turn"
    return None if candy_aims(g, me) else "Needs a Stage 2 in your hand for a Basic of yours"


def rare_candy(g: Game, me: int, target: str) -> None:
    g.ask(me, "evolve", "Rare Candy: into which?", g.names(candies(g, me, g.mon(target))), _candied, target,
          where="hand", label="Evolve into {}", source="Rare Candy")


def _candied(g: Game, me: int, pick: str, target: str) -> None:
    g.evolve(me, pick, g.mon(target))


def body_or_energy(card: Card) -> bool:
    return card.kind in (POKEMON, ENERGY)


def fallen(g: Game, me: int, test: Callable[[Card], bool]) -> list[str]:
    return sorted((c for c in g.seats[me].discard if test(g.cards[c])), key=lambda c: (g.cards[c].kind, g.cards[c].name, c))


def up_to(most: int, lies: list[str]) -> str:
    """How many may be chosen, where fewer may lie there."""
    n = min(most, len(lies))
    return f"up to {n}" if n > 1 else "1"


def needs_fallen(test: Callable[[Card], bool], words: str) -> Callable:
    return lambda g, me: None if any(test(g.cards[c]) for c in g.seats[me].discard) else words


def super_rod(g: Game, me: int, target: None) -> None:
    lies = fallen(g, me, body_or_energy)
    g.picks(me, "recover", f"Super Rod: shuffle back {up_to(3, lies)}", lies, 1, 3, _rodded, where="discard",
            label="Shuffle back {}", source="Super Rod")


def _rodded(g: Game, me: int, got: tuple) -> None:
    s = g.seats[me]
    g.replace(got)
    for c in got:
        s.discard.remove(c)
        s.deck.append(c)
    g.beat("return", seat=me, cards=list(got))
    g.shuffle_deck(me)


def stretcher(g: Game, me: int, target: None) -> None:
    g.picks(me, "recover", "Night Stretcher: take back", fallen(g, me, body_or_energy), 1, 1, _recovered,
            where="discard", label="Take back {}", source="Night Stretcher")


def _recovered(g: Game, me: int, got: tuple) -> None:
    for c in got:
        g.recover(me, c)


def retrieval(g: Game, me: int, target: None) -> None:
    before = tuple(c for c in g.seats[me].discard if g.cards[c].kind == ENERGY)
    pay_cards(g, me, 2, "Superior Energy Retrieval", _retrieve, before)


def _retrieve(g: Game, me: int, paid: tuple, before: tuple) -> None:
    g.picks(me, "recover", f"Superior Energy Retrieval: take back {up_to(4, before)} Energy", before, 1, 4, _recovered, where="discard",
            label="Take back {}", source="Superior Energy Retrieval")


def generator(g: Game, me: int, target: None) -> None:
    top = g.top(me, 5)
    bolts = tuple(c for c in top if g.cards[c].name == "Lightning Energy")
    g.beat("look", seat=me, private=list(top), n=len(top))
    _generate(g, me, None, bolts, 2, top, 0)


def _generate(g: Game, me: int, pick: Optional[str], bolts: tuple, left: int, top: tuple, floor: int) -> None:
    if pick is not None:
        g.attach(me, bolts[0], g.seats[me].deck, g.mon(pick))
        bolts, left = bolts[1:], left - 1
    bench = [m.id for m in g.seats[me].bench if g.face(m).type == "L"]
    if bolts and left and bench:
        floor = bench.index(pick) if pick is not None else 0
        n = min(left, len(bolts))
        g.ask(me, "attach", f"Electric Generator: attach up to {n} Lightning Energy", bench, _generated, bolts, left, top,
              stop="No more", label="Lightning Energy to {}", look=top, floor=floor, idle=True, source="Electric Generator")
    else:
        g.shuffle_deck(me)


def _generated(g: Game, me: int, pick: Optional[str], bolts: tuple, left: int, top: tuple) -> None:
    if pick is None:
        g.shuffle_deck(me)
    else:
        _generate(g, me, pick, bolts, left, tuple(c for c in top if c != bolts[0]), 0)


def generator_can(g: Game, me: int) -> Optional[str]:
    if not any(g.face(m).type == "L" for m in g.seats[me].bench):
        return "Needs a Lightning Pokémon on your Bench"
    return needs_deck(g, me)


def vessel(g: Game, me: int, target: None) -> None:
    pay_cards(g, me, 1, "Earthen Vessel", _vessel)


def _vessel(g: Game, me: int, paid: tuple) -> None:
    search(g, me, "Earthen Vessel", "take up to 2 Energy", basic_energy, 2, to_hand)


def bug_set(g: Game, me: int, target: None) -> None:
    top = g.top(me, 7)
    g.beat("look", seat=me, private=list(top), n=len(top))
    found = [c for c in top if g.cards[c].type == "G"]
    g.picks(me, "look", "Bug Catching Set: take up to 2", found, 0, 2, to_hand, where="deck", stop="No more",
            label="Take {}", look=top, source="Bug Catching Set")


def energy_switch(g: Game, me: int, target: None) -> None:
    held = [e for m in g.seats[me].mons() for e in _one_of_each(g, m)]
    g.ask(me, "energy", "Energy Switch: move which Energy?", held, _switch_to, "Energy Switch", where="energy", label="Move {}",
          source="Energy Switch")


def _one_of_each(g: Game, m: Mon) -> list[str]:
    return g.names(m.energy)


def _switch_to(g: Game, me: int, pick: str, source: str) -> None:
    where = next(m for m in g.seats[me].mons() if pick in m.energy)
    g.ask(me, "attach", f"{source}: {g.cards[pick].name} to which Pokémon?", [m.id for m in g.seats[me].mons() if m is not where],
          _switched, pick, where.id, label="Move it to {}", source=source)


def _switched(g: Game, me: int, pick: str, energy: str, where: str) -> None:
    g.touch(g.mon(where)).energy.remove(energy)
    g.touch(g.mon(pick)).energy.append(energy)
    g.beat("move", seat=me, on=pick, off=where, cards=[energy])


def energy_switch_can(g: Game, me: int) -> Optional[str]:
    if not any(m.energy for m in g.seats[me].mons()):
        return "None of yours has Energy"
    return no_own_bench(g, me)


def unfair_stamp(g: Game, me: int, target: None) -> None:
    for i in (me, 1 - me):
        g.hand_back(i)
    g.draw(me, 5)
    g.draw(1 - me, 2)


def prime_catcher(g: Game, me: int, target: str) -> None:
    pull_up(g, me, target)
    if g.seats[me].bench:
        switch_own(g, me, "Prime Catcher")


def secret_box(g: Game, me: int, target: None) -> None:
    pay_cards(g, me, 3, "Secret Box", _box)


_box_play = fetch_kinds("Secret Box", ("an Item", kind_of(ITEM)), ("a Tool", kind_of(TOOL)),
                        ("a Supporter", kind_of(SUPPORTER)), ("a Stadium", kind_of(STADIUM)))


def _box(g: Game, me: int, paid: tuple) -> None:
    _box_play(g, me)


def artazon(g: Game, me: int, mid: None, target: None) -> None:
    fill_bench(g, me, "Artazon", "Basic Pokémon", "Basic Pokémon", lambda card: basic(card) and no_rule_box(card), 1)


trainer("Arven", fetch_kinds("Arven", ("an Item", kind_of(ITEM)), ("a Tool", kind_of(TOOL))), can=needs_deck, chance=True)
trainer("Iono", iono, chance=True)
trainer("Boss's Orders", pull_up, can=no_foe_bench, aims=foe_bench)
trainer("Professor's Research", research, can=needs_deck, chance=True)
trainer("Irida", fetch_kinds("Irida", ("a Water Pokémon", lambda card: card.kind == POKEMON and card.type == "W"),
                             ("an Item", kind_of(ITEM))), can=needs_deck, chance=True)
trainer("Crispin", crispin, can=needs_deck, chance=True)
trainer("Kieran", kieran)
trainer("Black Belt's Training", black_belt)
trainer("Buddy-Buddy Poffin", lambda g, me, t: fill_bench(
    g, me, "Buddy-Buddy Poffin", "Basic with 70 HP or less", "Basics with 70 HP or less", lambda card: basic(card) and card.hp <= 70, 2, "bench {}"),
    can=no_room, chance=True)
trainer("Nest Ball", lambda g, me, t: fill_bench(g, me, "Nest Ball", "Basic Pokémon", "Basic Pokémon", basic, 1),
        can=no_room, chance=True)
trainer("Ultra Ball", ultra_ball, can=lambda g, me: others(g, me, 2) or needs_deck(g, me), chance=True)
trainer("Rare Candy", rare_candy, can=candy_can, aims=candy_aims)
trainer("Super Rod", super_rod, can=needs_fallen(body_or_energy, "No Pokémon or Energy in your discard pile"))
trainer("Night Stretcher", stretcher, can=needs_fallen(body_or_energy, "No Pokémon or Energy in your discard pile"))
trainer("Counter Catcher", pull_up, aims=foe_bench, can=lambda g, me: (
    no_foe_bench(g, me) if g.behind(me) else "Only while you have more Prize cards left"))
trainer("Superior Energy Retrieval", retrieval, can=lambda g, me: (
    others(g, me, 2) or needs_fallen(basic_energy, "No Energy in your discard pile")(g, me)))
trainer("Electric Generator", generator, can=generator_can, chance=True)
trainer("Earthen Vessel", vessel, can=lambda g, me: others(g, me, 1) or needs_deck(g, me), chance=True)
trainer("Bug Catching Set", bug_set, can=needs_deck, chance=True)
trainer("Switch", lambda g, me, target: g.swap(me, target), can=no_own_bench, aims=own_bench)
trainer("Energy Switch", energy_switch, can=energy_switch_can)
trainer("Unfair Stamp", unfair_stamp, can=fell_last_turn, chance=True)
trainer("Prime Catcher", prime_catcher, can=no_foe_bench, aims=foe_bench)
trainer("Precious Trolley", lambda g, me, t: fill_bench(
    g, me, "Precious Trolley", "Basic Pokémon", "Basic Pokémon", basic, 5), can=no_room, chance=True)
trainer("Secret Box", secret_box, can=lambda g, me: others(g, me, 3) or needs_deck(g, me), chance=True)
trainer("Hyper Aroma", lambda g, me, t: search(
    g, me, "Hyper Aroma", "take up to 3 Stage 1 Pokémon", lambda card: card.stage == 1, 3, to_hand),
    can=needs_deck, chance=True)
trainer("Artazon", ability={"use": artazon, "can": lambda g, me, m: no_room(g, me), "chance": True})
for _tool in ("Defiance Band", "Technical Machine: Evolution", "Bravery Charm", "Rescue Board", "Maximum Belt", "Vitality Band",
              "Sparkling Crystal", "Beach Court", "Festival Grounds", "Battle Cage"):
    trainer(_tool)  # they work from where they lie: the core reads them
