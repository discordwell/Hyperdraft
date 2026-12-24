

def test_a_land_that_is_a_creature_already_still_wakes_itself():
    """Reported 2026-12-24: a Soulstone Sanctuary that Badgermole Cub had made a creature had lost its {4}."""
    wakes = [name for name, card in CARDS.items() if "land becomes a" in (card.text or "")]
    assert {"Soulstone Sanctuary", "Restless Cottage", "Restless Anchorage", "Restless Reef"} <= set(wakes)
    for name in wakes:
        t = Table()
        land, city = t.card(name), t.card("Ba Sing Se")
        for basic in ("Plains", "Island", "Swamp", "Forest"):
            t.lands(basic, 4)
        t.activate(city, "Earthbend 2")
        t.resolve(answers=[[land.id]])
        assert (get_power(land, t.state), get_toughness(land, t.state)) == (2, 2)
        t.activate(land, "becomes a")
        t.resolve()
        power, toughness = CARDS[name].text.split("becomes a ")[1].split()[0].split("/")
        assert (get_power(land, t.state), get_toughness(land, t.state)) == (int(power) + 2, int(toughness) + 2), name
        assert not [la for la in t.offered(land) if "becomes a" in la.description], f"{name} is that creature already"


def test_what_taps_itself_for_its_ability_pays_none_of_the_mana():
    """Reported 2026-12-24: Demolition Field went off with one other land, its own mana paying for the second. Every card
    of the decks and every small one that can be tapped for mana and taps itself for an ability with a cost in mana."""
    seen = set()
    for name, card in CARDS.items():
        if not re.search(r"\}, \{T\}", card.text or ""):
            continue
        for others in (0, 1):  # how many lands are there beyond what is one too few
            t = Table()
            thing = t.card(name)
            t.card("Restless Reef", owner=t.opp)
            for ability in [a for a in thing.state.activated_abilities if a.requires_tap and a.mana_cost]:
                needs = ability.mana_cost.mana_value
                t = Table()
                thing = t.card(name)
                t.card("Restless Reef", owner=t.opp)
                t.lands("Multicolour", needs - 1 + others)
                offered = [la for la in t.offered(thing) if ability.description in la.description]
                assert bool(offered) == bool(others), f"{name} with {needs - 1 + others} other lands: {ability.description}"
                seen.add(name)
    assert {"Demolition Field", "Promising Vein", "Agna Qel'a", "Ba Sing Se", "Mistrise Village"} <= seen


def test_demolition_field_is_paid_by_two_other_lands():
    t = Table()
    theirs = t.card("Restless Reef", owner=t.opp)
    field, plains = t.card("Demolition Field"), t.lands("Plains", 3)
    t.activate(field, "Destroy target nonbasic land", [theirs.id])
    assert sum(land.state.tapped for land in plains) == 2 and field.zone == ZoneType.GRAVEYARD
