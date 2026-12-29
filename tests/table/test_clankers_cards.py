"""What a card of Clankers prints is what it does (promised with the table, 22 December 2026), deck by deck, most of all where two cards meet."""
from __future__ import annotations

from src.engine import clankers_core as C
from src.engine.clankers_core import WORKSHOP
from src.table.games.clankers import GAME
from tests.table.clankers_floor import attack, floor, give, names, piece, stand, told

NOBODY = C.Card("Nobody", C.CORE, "forge")
SAW = "Buzzsaw Arm"


class At:
    """My turn, with these robots about: "Chassis: part, part", the parts from the inside out. Both sides are led by an AI that does
    nothing for them, unless one is named."""

    def __init__(self, *mine: str, theirs: tuple[str, ...] = (), hand: str = "", yard: str = "", set_up: str = "", ai: str = "", compute: int = 10):
        s = self.s = floor(compute=compute)
        for seat, leader in zip(s.seats, (ai, "")):
            seat.lib.clear()
            seat.core = C.card(leader) if leader else NOBODY
        self.mine, self.theirs = [self.robot(0, r) for r in mine], [self.robot(1, r) for r in theirs]
        for n in self.split(hand):
            give(s, 0, n)
        s.yard += [piece(s, n) for n in self.split(yard)]
        s.seats[1].machines += [piece(s, n) for n in self.split(set_up)]

    @staticmethod
    def split(said: str) -> list[str]:
        return [x.strip() for x in said.split(",") if x.strip()]

    def robot(self, seat: int, said: str) -> C.Robot:
        chassis, _, parts = said.partition(":")
        return stand(self.s, seat, chassis, *self.split(parts))

    def do(self, *moves: tuple) -> At:
        for m in moves:
            assert m in C.moves(self.s), (m, C.moves(self.s))
            C.do(self.s, m)
        return self

    def play(self, name: str, on: C.Robot | str | None = None) -> C.Robot | None:
        """Play a card out of my hand, on a robot or a part where it takes one."""
        x, c = next(x for x in self.s.seats[self.s.active].hand if self.s.names[x].name == name), C.card(name)
        verb = "build" if c.kind == C.CHASSIS else "weld" if c.kind in C.PARTS else "set up" if c.kind == C.MACHINE else "run"
        self.do((verb, x, *([on if isinstance(on, str) else on.id] if on is not None else [])))
        return C.find(self.s, x)[1] if verb == "build" else None

    def can(self, name: str) -> set[str]:
        """What this card of my hand can be played on, "" where it needs nothing."""
        ids = {x for x in self.s.seats[self.s.active].hand if self.s.names[x].name == name}
        return {(*m, "")[2] for m in C.moves(self.s) if len(m) > 1 and m[1] in ids}

    def attack(self, *robots: C.Robot, by: C.Robot | None = None) -> At:
        attack(self.s, *robots, block=(by, robots[0]) if by else None)
        return self

    def sends(self) -> set[str]:
        return {m[1] for m in C.moves(self.s) if m[0] == "send"}

    def end(self) -> At:
        return self.do(("end",))

    def power(self, r: C.Robot) -> int:
        return C.power(self.s, C.find(self.s, r.id)[0], r)

    def price(self, name: str, *on, **how) -> int:
        return C.price(self.s, 0, C.card(name), *on, **how)

    @property
    def lost(self) -> tuple[int, int]:
        """What my workshop and theirs have lost."""
        return tuple(WORKSHOP - seat.life for seat in self.s.seats)

    def held(self, seat: int = 0) -> list[str]:
        return [self.s.names[x].name for x in self.s.seats[seat].hand]


def test_forges_prices_and_guns():
    at = At("Bastion Frame: Vault Bracer, Vault Bracer", "Bastion Frame: Vault Bracer", ai="FORGE-Δ")
    gun = C.card("Modular Railgun").cost
    assert [at.price("Modular Railgun", r) for r in at.mine] == [gun - 1, gun], "each part from the third on is 1 cheaper"
    at = At("Salvager-7", "Smelter Frame", yard="Buzzsaw Arm, Vault Bracer", compute=0)
    had = at.power(at.mine[1])
    at.do(("yard", at.s.yard[0].id, at.mine[1].id))
    assert at.power(at.mine[1]) == had + 1 + C.card(SAW).power, "the yard is free, and Smelter Frame grows with what is welded on"
    assert At(yard=f"{SAW}, {SAW}").price("Tungsten Walker") == C.card("Tungsten Walker").cost - 2
    at = At("Bastion Frame: Modular Railgun", "Apex Hulk")
    at.attack(at.mine[0]).do(("act", at.mine[0].parts[0].id, "0", at.mine[1].id))
    assert names(at.mine[1].parts) == ["Modular Railgun"] and not any(m[0] == "act" for m in C.moves(at.s)), "it moves once a turn"
    for part in ("BUZZSAW MK-III", "Tickle-Saw"):  # it cuts the outermost part off whoever it fights, and nobody it does not
        at = At(f"Bastion Frame: {part}", theirs=("Bastion Frame: Vault Bracer",))
        assert not names(at.attack(at.mine[0]).s.yard)
        at = At("Bastion Frame: Vault Bracer", theirs=(f"Bastion Frame: {part}",))
        assert "Vault Bracer" in names(at.attack(at.mine[0], by=at.theirs[0]).s.yard)
    at = At("Smelter Frame: Riot Mortar, Sacrificial Plating, Forge-Cannon")
    hit = at.power(at.mine[0])
    assert at.attack(at.mine[0]).lost[1] == hit and names(at.mine[0].parts) == ["Riot Mortar", "Forge-Cannon"]
    assert at.end().end().s.seats[0].compute == C.compute_on(7) + 2, "Sacrificial Plating pays when it comes off"
    at = At("Bastion Frame: Reactor Shell", "Apex Hulk", compute=3)
    at.attack(at.mine[0]).do(("act", at.mine[0].parts[0].id, "0"))
    assert at.s.seats[0].compute == 0 and at.sends() == {r.id for r in at.mine}, "a second attack"
    at = At("Bastion Frame: Vault Bracer, Buzzsaw Arm", hand="Hammer-On, Forge Stoke", yard=SAW, compute=C.card("Hammer-On").cost)
    r = at.mine[0]
    r.parts[0].dmg = 3
    at.play("Hammer-On", r.parts[0].id), at.play("Forge Stoke", at.s.yard[0].id)
    assert names(r.parts) == [SAW, "Vault Bracer"] and not r.parts[-1].dmg and at.s.seats[0].compute == 2 and not at.s.yard


def test_heavy_assembly_takes_over_a_robots_parts_in_their_order():
    at = At("Carbon-Steel Drudge: Buzzsaw Arm, Tungsten Carapace", hand="Heavy Assembly")
    old = at.mine[0]
    old.parts[1].dmg = 4
    new = at.play("Heavy Assembly")
    assert not at.sends()
    at.do(("pick", old.id))
    assert names(new.parts) == [SAW, "Tungsten Carapace"] and new.parts[1].dmg == 4 and not old.parts and new.id in at.sends()


def test_big_hits_and_what_stops_them():
    at = At("Bastion Frame: Apex Coilgun")
    hit = at.power(at.mine[0])
    assert at.attack(at.mine[0]).lost[1] == 2 * hit
    crawler = C.card("Linked Crawler").body
    at = At("Bastion Frame: Apex Coilgun", theirs=("Linked Crawler",))
    assert at.attack(at.mine[0], by=at.theirs[0]).lost[1] == 2 * (hit - crawler), "only what gets through is doubled"
    at = At("Apex Hulk", "Apex Hulk: Apex Coilgun", set_up="Containment Baffle")
    assert at.attack(*at.mine).lost[1] == 2 * 5, "5 from each robot"
    at = At("Bastion Frame: Apex Coilgun", theirs=("Embankment", "Embankment: Tungsten Carapace"), hand="Big Swing", set_up="Containment Baffle, Workshop Sprinkler")
    at.attack(at.mine[0])
    before, body = at.lost[1], C.body(at.mine[0])
    at.play("Big Swing", at.mine[0])
    assert {m[1] for m in C.moves(at.s)} == {"p2", at.theirs[0].id}, "nobody behind a Carapace"
    at.do(("pick", "p2"))
    assert at.lost[1] == before + hit and C.body(at.mine[0]) == body, "neither doubled nor stopped nor hit back"
    for over, through in (("Bunker Cradle", False), ("Logic Buffer", False), ("Vault Bracer", True)):
        at = At("Apex Hulk: Riot Mortar, Riot Mortar", theirs=(f"Whirring Initiate: {over}",))
        assert at.power(at.mine[0]) > C.body(at.theirs[0])
        assert (at.attack(at.mine[0], by=at.theirs[0]).lost[1] > 0) is through, over


def test_who_gets_what_comes_off():
    at = At("Carbon-Steel Drudge: Buzzsaw Arm, Vault Bracer", hand="Joybomb")
    at.play("Joybomb", at.mine[0])
    assert sorted(at.held()) == [SAW, "Vault Bracer"] and not at.s.yard, "a Drudge keeps its parts when it breaks"
    for name in ("Garbage Collector", "Containment Recall", "Burnout Protocol"):
        at = At(theirs=("Carbon-Steel Drudge: Buzzsaw Arm",), hand=name)
        at.play(name, *([] if name == "Burnout Protocol" else [at.theirs[0]]))
        assert SAW in at.held(1) and SAW not in at.held() and not at.s.yard, "and whoever took them off"
    rotor = "Bastion Frame: Cipher Rotor, Vault Bracer"
    for theirs, mine, melted, seats in (("Bastion Frame: Buzzsaw Arm", rotor, 0, (1, 0)), ("Bastion Frame: Buzzsaw Arm", "Apex Hulk", 1, (0, 0)), ("Carbon-Steel Drudge: Buzzsaw Arm", rotor, 0, (0, 1))):
        at = At(mine, theirs=(theirs, "Foundryman"))
        at.attack(at.mine[0], by=at.theirs[0])
        assert (at.s.seats[1].bonus, (at.held().count(SAW), at.held(1).count(SAW))) == (melted, seats) and SAW not in names(at.s.yard)
    # It came off, lay nowhere, and no word told it (a new player, 2026-12-28).
    gone = [name for name in sorted({n for d in C.decks().values() for n in d.cards}) if C.card(name).keeps == "gone"]
    assert gone == ["Containment Lattice"] and all(C.card(name).text.endswith("When it comes off it is gone.") for name in gone)
    at = At("Bastion Frame: Containment Lattice", hand="Scrap Salvo")
    at.play("Scrap Salvo", at.mine[0])
    assert not at.mine[0].parts and not at.s.yard and gone[0] not in at.held() + at.held(1)
    at = At("Foundryman: Buzzsaw Arm", theirs=("Bastion Frame",))
    assert names(at.attack(at.mine[0], by=at.theirs[0]).s.yard) == [SAW] and not at.s.seats[0].bonus, "in its own turn Foundryman melts nothing"
    for how, burst in (("fight", 5), ("shot", 5), ("Scrap Salvo", 0)):  # Reactive Shielding hits the robot that knocks it off
        at = At("Mortar Lieutenant: Buzzsaw Arm" if how == "shot" else "Bastion Frame: Buzzsaw Arm, Buzzsaw Arm", theirs=("Bastion Frame: Reactive Shielding",), hand="Scrap Salvo")
        r, shield = at.mine[0], at.theirs[0]
        had = C.body(r)
        at.attack(r, by=shield) if how == "fight" else at.do(("act", r.id, "0", shield.id)) if how == "shot" else at.play(how, shield)
        assert not shield.parts and had - C.body(r) == burst + (shield.card.power if how == "fight" else 0), how
    at = At("Containment Sergeant", "Bastion Frame: Buzzsaw Arm", theirs=("Bastion Frame: Buzzsaw Arm, Buzzsaw Arm", "Bastion Frame: Tungsten Carapace"), hand="Burnout Protocol")
    at.play("Burnout Protocol")
    assert at.lost[1] == 3 and not at.mine[1].parts and at.theirs[1].parts, "the parts of all, but behind a Carapace"


def test_ethos_runs_program_after_program():
    at = At("Subroutine Core", "Loop Engine", "Containment Scribe", theirs=("Bastion Frame",), hand="Reroute Power, Heuristic Loop, Subroutine Cascade", ai="ETHOS-7", compute=2)
    core, engine, _ = at.mine
    alone = at.power(core)
    assert not any(m[0] == "act" for m in C.moves(at.s)), "nothing was run yet"
    at.play("Reroute Power", engine), at.play("Heuristic Loop"), at.play("Subroutine Cascade")
    assert at.s.seats[0].compute == 0 and at.theirs[0].dmg == 3 and at.power(core) == alone + 2 * 3 and at.lost[1] == 2 * 3
    cascade = next(x for x in at.s.seats[0].spent if at.s.names[x].name == "Subroutine Cascade")
    at.do(("act", engine.id, "0", cascade))
    assert at.theirs[0].dmg == 3 + 4 and at.power(core) == alone + 2 * 4 and not any(m[0] == "act" for m in C.moves(at.s))
    assert at.price("Endurance Frame") == C.card("Endurance Frame").cost - 3, "each program of the match once"
    at.end().end()
    assert at.power(core) == alone and at.price("Subroutine Cascade") == C.card("Subroutine Cascade").cost, "the count begins anew"
    at = At("Recursive Sentinel", "Subroutine Core", theirs=("Bastion Frame",), hand="Subroutine Cascade", ai="ETHOS-7")
    at.play("Subroutine Cascade")
    assert at.theirs[0].dmg == 2 and at.power(at.mine[1]) == alone + 2, "run twice, and it counts once"


def test_what_counts_programs_has_stood_there_for_a_turn():
    """A second Subroutine Core, built and woken at once, counted a whole chain with the first: 20 to 42 of 40 in the second player's second
    turn, and nobody could have seen it (2026-12-29)."""
    at = At("Subroutine Core", hand="Subroutine Core, Containment Scribe, Heuristic Lance, Reroute Power, Heuristic Loop", ai="ETHOS-7", compute=20)
    old, new, scribe = at.mine[0], at.play("Subroutine Core"), at.play("Containment Scribe")
    at.play("Heuristic Lance", old)
    lance = old.parts[0]
    begun = at.power(old), at.power(new), at.lost[1]
    at.play("Reroute Power", new)
    assert (at.power(old), at.power(new), at.lost[1]) == (begun[0] + 2, begun[1] + 2, begun[2]), "the Core that stood there counts; the new one has only what Reroute Power gives it"
    cards = told(at.s)["cards"]
    assert {x for x, c in cards.items() if c.get("not_yet_this_turn")} == {new.id, scribe.id, lance.id}, "and the board says who does not count yet"
    at.end().end()
    begun = at.power(old), at.power(new)
    at.play("Heuristic Loop")
    assert (at.power(old), at.power(new), at.lost[1]) == (begun[0] + 3, begun[1] + 2, 2)


def test_programs_on_a_robot_and_what_keeps_them_off():
    aimed = ("Scrap Salvo", "Diagnostic Sweep", "Garbage Collector", "Containment Recall")
    at = At("Bastion Frame", theirs=("Smelter Frame: Riot Mortar, Tungsten Carapace", "Smelter Frame: Riot Mortar", "Tinkerling"), hand=", ".join((*aimed, "Repair Subroutine", "Subroutine Cascade", "Burnout Protocol", "Containment Lattice")), compute=20)
    behind, bare, small = at.theirs
    assert all(behind.id not in at.can(name) and bare.id in at.can(name) for name in aimed) and not at.can("Repair Subroutine")
    at.mine[0].dmg = 4
    at.play("Repair Subroutine", at.mine[0]), at.play("Subroutine Cascade"), at.play("Burnout Protocol")
    assert not at.mine[0].dmg and not C.has(at.s, small.id) and len(behind.parts) == 2 and not behind.parts[1].dmg and not bare.parts
    at.play("Containment Lattice", behind)
    assert C.why_no_block(behind), "a part is no program"
    at = At("Sparkbot", theirs=("Vault Chassis", "Apex Hulk"), hand="Diagnostic Sweep, Diagnostic Sweep")
    vault, hulk = at.theirs
    dear = at.price("Scrap Salvo")
    at.play("Diagnostic Sweep", vault), at.play("Diagnostic Sweep", hulk)
    assert at.price("Scrap Salvo") == dear - 1 == C.card("Scrap Salvo").cost, "Vault Chassis does it while it is ready"
    seen = [hulk.ready, hulk.id in at.end().sends(), at.end() and hulk.ready, at.end() and hulk.ready]
    assert seen == [False, False, False, True], "through their next turn"
    at = At("Bastion Frame: Containment Lattice", hand="Vault Bracer, Garbage Collector")
    r = at.mine[0]
    assert not at.sends()
    at.play("Vault Bracer", r)
    assert at.sends() == {r.id}, "it holds while it is outermost"
    at.play("Garbage Collector", r)
    assert not at.sends() and at.held() == ["Vault Bracer"]
    at = At("Mortar Lieutenant: Containment Lattice", theirs=("Tinkerling",), ai="BULWARK-9")
    assert not at.sends() and any(m[:2] == ("act", at.mine[0].id) for m in C.moves(at.s)), "it can still shoot"
    assert at.end().lost == (0, 1), "and fires as the turn ends"
    for over, needle in (("Bunker Cradle", 5), ("Containment Lining", 3), ("Logic Buffer", 0)):
        at = At("Bastion Frame: Logic Lance", theirs=(f"Bastion Frame: {over}",))
        at.attack(at.mine[0], by=at.theirs[0])
        assert at.theirs[0].dmg == needle and at.theirs[0].parts, "past every part, and past none that works"


def test_mirths_crowd():
    at = At("Joyful Walker", "Sparkbot", "Magenta Buzzer", hand="Joybomb", ai="MIRTHBOT-1", set_up="Workshop Sprinkler")
    walker, spark, buzzer = at.mine
    spark.dmg = 1
    at.attack(spark, buzzer)
    assert at.lost[1] == 2 and names(at.s.seats[0].floor) == ["Joyful Walker", "Tinkerling", "Tinkerling"], "both broke on the water, and hit nothing"
    assert [e["out_of"] for e in at.s.log if e["what"] == "build"] == [spark.id, buzzer.id], "whose wreck each climbs out of is told"
    had = at.power(walker)
    at.play("Joybomb", at.s.seats[0].floor[1])
    assert at.lost[1] == 3 and len(at.s.seats[0].floor) == 2 and at.power(walker) > had, "out of a Tinkerling none climbs"
    at = At("Quickforge Drudge", hand="Skitterswarm, Swarm Surge")
    at.play("Skitterswarm")
    assert len(at.sends()) == 4, "what is built beside a Drudge attacks at once"
    at.attack(at.mine[0])
    at.play("Swarm Surge")
    assert at.mine[0].id in at.sends(), "a second attack"
    at = At("Magenta Buzzer", theirs=("Embankment", "Embankment: Buzzsaw Arm"))
    assert [C.can_block(at.s, 1, b, at.mine[0]) for b in at.theirs] == [True, False]
    at = At("Hum-Swarm Alpha: Buzzsaw Arm", "Sparkbot")
    bare = C.card("Sparkbot").power
    assert at.power(at.mine[1]) == bare + 1 and at.power(at.mine[0]) == at.mine[0].card.power + C.card(SAW).power + 1
    at = At("Crowd Marcher", "Bastion Frame", "Bastion Frame")
    alone, others = at.power(at.mine[0]), at.power(at.mine[1])
    assert at.attack(*at.mine).lost[1] == alone + 2 * (others + 1), "1 more for each that comes along"
    at = At("Affection-Bot", "Sparkbot", "Joybuzzer")
    assert at.do(("climb", at.mine[2].id, at.mine[0].id)).power(at.mine[1]) == bare + 1
    at = At("Tinkerling: Riot Baton", "Tinkerling", hand="Sparkbot, Sparkbot, Reroute Power")
    host, other = at.mine
    at.attack(host)
    at.play("Sparkbot")
    assert host.ready and not at.s.asks and not at.sends(), "ready again, and no second attack"
    host.ready = other.ready = False
    at.play("Sparkbot"), at.do(("pick", other.id))
    assert other.ready and not host.ready, "which one is asked where there are two"
    for riding in (True, False):
        at = At("Tinkerling: Scout Drone" if riding else "Scout Drone")
        assert at.attack(at.mine[0]).end().end().s.seats[0].compute == C.compute_on(at.s.turn) + riding, "the robot it rides on brings compute"


def test_bulwark_at_home():
    at = At("Bastion Frame", "Bastion Frame", hand="Embankment", ai="BULWARK-9")
    hurt, went = at.mine
    hurt.dmg = 3
    at.attack(went).play("Embankment")
    had = at.lost[1]
    at.end()
    assert hurt.dmg == 1 and at.lost[1] == had + 1, "whoever is ready repairs 2, or their workshop loses 1"
    assert At("Embankment: Riot Mortar").end().lost[1] == 2
    at = At("Mortar Lieutenant", theirs=("Vault Chassis",))
    gun, target = at.mine[0], at.theirs[0]
    at.do(("act", gun.id, "0", target.id))
    assert target.dmg == at.power(gun) - target.card.hard and not gun.dmg and not gun.ready and not at.s.fought, "it shoots from home"
    at = At("Bastion Frame: Riot Mortar", "Smelter Frame: Riot Mortar")
    assert at.attack(*at.mine).end().lost[1] == sum(map(at.power, at.mine)), "a mortar fires where its robot is ready"
    assert [C.why_no_block(r) for r in at.mine] == [None, "Exhausted"]
    at = At("Counterweight Walker: Bunker Cradle")
    at.mine[0].dmg = 2
    assert at.power(at.mine[0]) == C.body(at.mine[0]) // 2, "as strong as what is left of it"
    bare, baton = At("Bastion Frame", theirs=("Bastion Frame: Riot Baton",)), At("Bastion Frame: Riot Baton", theirs=("Bastion Frame",))
    for at in (bare, baton):
        at.attack(at.mine[0], by=at.theirs[0])
    assert bare.mine[0].dmg == baton.theirs[0].dmg + 3, "3 more while it blocks"
    at = At("Sparkbot: Buzzsaw Arm", hand="Vault Bracer, Riot Baton")
    assert at.can("Vault Bracer") == {at.mine[0].id} and not at.can("Riot Baton"), "a Bracer takes no mount"
    at = At("Sentinel Crane", "Sparkbot", yard=SAW).end().end()
    at.s.seats[0].compute = 0
    at.do(("pick", f"{at.s.yard[0].id}>{at.mine[1].id}"))
    assert names(at.mine[1].parts) == [SAW]


def test_a_sprinkler_lasts_so_many_attacks_and_is_gone():
    """It hit whoever came for the rest of the match, and laid at once it won 79 of 100 against Mirth, never laid 10 (24)."""
    at = At("Tinkerling", "Quickforge Drudge", set_up="Workshop Sprinkler")
    s, (small, large), machine = at.s, at.mine, at.s.seats[1].machines[0]
    machine.dmg = machine.card.on["water"] - 1
    C.do(s, ("send", small.id)), C.do(s, ("send", large.id))
    foreseen, s.log = told(s), []
    assert foreseen["cards"][machine.id]["water"] == 1 and foreseen["attack"]["water_after"] == {machine.id: 0}
    C.do(s, ("fight",))
    assert s.seats[0].floor == [large] and large.dmg == 1 and not s.seats[1].machines and GAME.tell(told(s))
    assert [e["robot"] for e in s.log if e["what"] == "hit"] == [small.id, large.id] and [e["machine"] for e in s.log if e["what"] == "dry"] == [machine.id]
