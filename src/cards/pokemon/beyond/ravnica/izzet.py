"""
Beyond Ravnica — Pokemon-style cards based on MTG's Ravnica plane.

PoC scope: 8 Izzet (R+W in Pokemon-color terms = R+U in MTG) cards.
Covers all major engine card types: Basic / Stage 1 / Stage 2 ex / Stadium /
Supporter / Item. Tool and Special Energy deferred to full set.

Naming convention: cute pre-evolution names for Magic characters, with the
final stage keeping the MTG name. Pokedex-style flavor on the babies.
"""

import random

from src.engine.game import (
    make_pokemon, make_trainer_item, make_trainer_supporter,
    make_trainer_stadium,
)
from src.engine.types import PokemonType, Event, EventType, ZoneType, CardType

# Spice-pack v1 — see docs/sets/pkm_brv_spice_designs.md
from src.cards.pokemon._helpers import (
    pkm_modal_choice,
    pkm_target_card_in_hand_choice,
    pkm_reveal_opp_hand,
    _get_opp_id,
)


# =============================================================================
# Shared helpers — shrink-to-fit versions of sv_starter patterns
# =============================================================================

def _draw_cards(state, player_id: str, count: int) -> list[Event]:
    return [Event(type=EventType.DRAW,
                  payload={'player': player_id, 'count': count})]


def _discard_attached_energy(state, pokemon_id: str, count: int) -> list[Event]:
    """Discard `count` energy cards from a Pokemon."""
    pkm = state.objects.get(pokemon_id)
    if not pkm:
        return []
    events = []
    discarded = 0
    grave = state.zones.get(f"graveyard_{pkm.controller}")
    for energy_id in list(pkm.state.attached_energy):
        if discarded >= count:
            break
        pkm.state.attached_energy.remove(energy_id)
        if grave:
            grave.objects.append(energy_id)
        ev_obj = state.objects.get(energy_id)
        if ev_obj:
            ev_obj.zone = ZoneType.GRAVEYARD
        discarded += 1
        events.append(Event(
            type=EventType.PKM_DISCARD_ENERGY,
            payload={'pokemon_id': pokemon_id, 'energy_id': energy_id},
        ))
    return events


# =============================================================================
# Niv-Mizzet evolution line — Izzet parun
# =============================================================================

def _synapse_spark_effect(attacker, state):
    return _draw_cards(state, attacker.controller, 1)


def _firemind_research_effect(attacker, state):
    events = _draw_cards(state, attacker.controller, 2)
    events.extend(_discard_attached_energy(state, attacker.id, 1))
    return events


def _sparkbite_effect(attacker, state):
    return _draw_cards(state, attacker.controller, 1)


def _voltage_coil_effect(attacker, state):
    events = _draw_cards(state, attacker.controller, 1)
    opp_id = next((p for p in state.players if p != attacker.controller), None)
    if not opp_id:
        return events
    active_zone = state.zones.get(f"active_spot_{opp_id}")
    if not active_zone or not active_zone.objects:
        return events
    target_id = active_zone.objects[0]
    target = state.objects.get(target_id)
    if target:
        target.state.damage_counters += 1
        events.append(Event(
            type=EventType.PKM_PLACE_DAMAGE_COUNTERS,
            payload={'pokemon_id': target_id, 'counters': 1,
                     'source': 'Mizzling'},
        ))
    return events


NIVLET = make_pokemon(
    name="Nivlet",
    hp=60,
    pokemon_type=PokemonType.FIRE.value,
    evolution_stage="Basic",
    attacks=[
        {"name": "Sparkbite",
         "cost": [{"type": "R", "count": 1}],
         "damage": 30,
         "text": "Draw a card.",
         "effect_fn": _sparkbite_effect},
    ],
    weakness_type=PokemonType.WATER.value,
    retreat_cost=1,
    text=("A bookish dragonling that hatches in steam vents. "
          "Its tiny snorts already smell of ink and ozone."),
    rarity="common",
)

MIZZLING = make_pokemon(
    name="Mizzling",
    hp=90,
    pokemon_type=PokemonType.FIRE.value,
    evolution_stage="Stage 1",
    evolves_from="Nivlet",
    attacks=[
        {"name": "Voltage Coil",
         "cost": [{"type": "R", "count": 1}, {"type": "C", "count": 1}],
         "damage": 70,
         "text": "Draw a card. Place 1 damage counter on your opponent's Active Pokemon.",
         "effect_fn": _voltage_coil_effect},
    ],
    weakness_type=PokemonType.WATER.value,
    retreat_cost=1,
    text=("Its scales hum with ambient mana. Mizzlings are often found "
          "asleep on Izzet research notes, having read them overnight."),
    rarity="uncommon",
)

NIV_MIZZET_PARUN_EX = make_pokemon(
    name="Niv-Mizzet, Parun ex",
    hp=280,
    pokemon_type=PokemonType.FIRE.value,
    evolution_stage="Stage 2",
    evolves_from="Mizzling",
    attacks=[
        {"name": "Synapse Spark",
         "cost": [{"type": "R", "count": 1}, {"type": "W", "count": 1}],
         "damage": 80,
         "text": "Draw a card.",
         "effect_fn": _synapse_spark_effect},
        {"name": "Firemind's Research",
         "cost": [{"type": "R", "count": 2}, {"type": "W", "count": 1}],
         "damage": 200,
         "text": "Draw 2 cards. Discard 1 Energy from this Pokemon.",
         "effect_fn": _firemind_research_effect},
    ],
    weakness_type=PokemonType.WATER.value,
    retreat_cost=2,
    is_ex=True,
    text="The Firemind itself, hatched of guildpact and lightning.",
    rarity="rare",
)


# =============================================================================
# Stand-alone Basic Pokemon
# =============================================================================

def _inventors_spark_effect(attacker, state):
    return _draw_cards(state, attacker.controller, 1)


GOBLIN_ELECTROMANCER = make_pokemon(
    name="Goblin Electromancer",
    hp=80,
    pokemon_type=PokemonType.FIRE.value,
    evolution_stage="Basic",
    attacks=[
        {"name": "Inventor's Spark",
         "cost": [{"type": "R", "count": 1}, {"type": "C", "count": 1}],
         "damage": 30,
         "text": "Draw a card.",
         "effect_fn": _inventors_spark_effect},
    ],
    weakness_type=PokemonType.WATER.value,
    retreat_cost=1,
    text=("Will short out any device near him. The Izzet pay him "
          "in salvaged scrap and lozenges."),
    rarity="uncommon",
)


def _cantrip_effect(attacker, state):
    return _draw_cards(state, attacker.controller, 1)


MERCURIAL_MAGELING = make_pokemon(
    name="Mercurial Mageling",
    hp=70,
    pokemon_type=PokemonType.WATER.value,
    evolution_stage="Basic",
    attacks=[
        {"name": "Cantrip",
         "cost": [{"type": "W", "count": 1}],
         "damage": 20,
         "text": "Draw a card.",
         "effect_fn": _cantrip_effect},
    ],
    weakness_type=PokemonType.LIGHTNING.value,
    retreat_cost=1,
    text=("A shape-shifting ink-blot that mimics whatever spell it overhears. "
          "Researchers keep notebooks shut around them."),
    rarity="common",
)


# =============================================================================
# Meklet evolution line — Melek, Izzet Paragon
# =============================================================================

MEKLET = make_pokemon(
    name="Meklet",
    hp=70,
    pokemon_type=PokemonType.FIRE.value,
    evolution_stage="Basic",
    attacks=[
        {"name": "Tuft Spark",
         "cost": [{"type": "R", "count": 1}, {"type": "C", "count": 1}],
         "damage": 30, "text": ""},
    ],
    weakness_type=PokemonType.WATER.value,
    retreat_cost=1,
    text=("A baby wizard-mouse whose ear-tufts crackle whenever it sneezes. "
          "Apprentice mages adore them; their robes regret it."),
    rarity="common",
)


def _melek_copyspell_effect(attacker, state):
    """Draw 1 card and place 1 damage counter on opponent's Active."""
    events = _draw_cards(state, attacker.controller, 1)
    opp_id = next((p for p in state.players if p != attacker.controller), None)
    if not opp_id:
        return events
    active_zone = state.zones.get(f"active_spot_{opp_id}")
    if not active_zone or not active_zone.objects:
        return events
    target_id = active_zone.objects[0]
    target = state.objects.get(target_id)
    if target:
        target.state.damage_counters += 1
        events.append(Event(
            type=EventType.PKM_PLACE_DAMAGE_COUNTERS,
            payload={'pokemon_id': target_id, 'counters': 1, 'source': 'Melek, Izzet Paragon'},
        ))
    return events


MELEK_IZZET_PARAGON = make_pokemon(
    name="Melek, Izzet Paragon",
    hp=120,
    pokemon_type=PokemonType.FIRE.value,
    evolution_stage="Stage 1",
    evolves_from="Meklet",
    attacks=[
        {"name": "Spell Echo",
         "cost": [{"type": "R", "count": 1}, {"type": "W", "count": 1}],
         "damage": 80,
         "text": "Draw a card. Place 1 damage counter on your opponent's Active Pokemon.",
         "effect_fn": _melek_copyspell_effect},
    ],
    weakness_type=PokemonType.WATER.value,
    retreat_cost=2,
    text=("Two-headed weird-paragon. One head reads the spell, the other "
          "casts it twice for good measure."),
    rarity="rare",
)


# =============================================================================
# Additional stand-alone Basics
# =============================================================================

def _crackling_drake_effect(attacker, state):
    """+10 damage per Trainer in your discard, capped at +50."""
    grave = state.zones.get(f"graveyard_{attacker.controller}")
    if not grave:
        return []
    trainer_count = 0
    for cid in grave.objects:
        obj = state.objects.get(cid)
        if obj and obj.characteristics and CardType.TRAINER in obj.characteristics.types:
            trainer_count += 1
    bonus = min(trainer_count, 5) * 10
    if bonus <= 0:
        return []
    opp_id = next((p for p in state.players if p != attacker.controller), None)
    if not opp_id:
        return []
    active_zone = state.zones.get(f"active_spot_{opp_id}")
    if not active_zone or not active_zone.objects:
        return []
    target_id = active_zone.objects[0]
    target = state.objects.get(target_id)
    if not target:
        return []
    counters = bonus // 10
    target.state.damage_counters += counters
    return [Event(
        type=EventType.PKM_PLACE_DAMAGE_COUNTERS,
        payload={'pokemon_id': target_id, 'counters': counters, 'source': 'Crackling Drake'},
    )]


CRACKLING_DRAKE = make_pokemon(
    name="Crackling Drake",
    hp=80,
    pokemon_type=PokemonType.FIRE.value,
    evolution_stage="Basic",
    attacks=[
        {"name": "Spell Surge",
         "cost": [{"type": "R", "count": 1}, {"type": "C", "count": 1}],
         "damage": 40,
         "text": "This attack does 10 more damage for each Trainer card in your discard pile (max +50).",
         "effect_fn": _crackling_drake_effect},
    ],
    weakness_type=PokemonType.WATER.value,
    retreat_cost=1,
    text=("Drinks ambient spellfire and exhales it as crackling breath. "
          "Wizards leave their failed scrolls out as snacks."),
    rarity="uncommon",
)


def _steamcore_weird_effect(attacker, state):
    return _draw_cards(state, attacker.controller, 1)


STEAMCORE_WEIRD = make_pokemon(
    name="Steamcore Weird",
    hp=70,
    pokemon_type=PokemonType.WATER.value,
    evolution_stage="Basic",
    attacks=[
        {"name": "Steam Jet",
         "cost": [{"type": "W", "count": 1}, {"type": "C", "count": 1}],
         "damage": 40,
         "text": "Draw a card.",
         "effect_fn": _steamcore_weird_effect},
    ],
    weakness_type=PokemonType.LIGHTNING.value,
    retreat_cost=1,
    text=("A pressure-vessel weird with a habit of whistling when nervous. "
          "Half the safety valves in the Izzet labs are really weirds in disguise."),
    rarity="uncommon",
)


def _pteramander_effect(attacker, state):
    return _draw_cards(state, attacker.controller, 1)


PTERAMANDER = make_pokemon(
    name="Pteramander",
    hp=60,
    pokemon_type=PokemonType.WATER.value,
    evolution_stage="Basic",
    attacks=[
        {"name": "Quickflight",
         "cost": [{"type": "W", "count": 1}],
         "damage": 20,
         "text": "Draw a card.",
         "effect_fn": _pteramander_effect},
    ],
    weakness_type=PokemonType.LIGHTNING.value,
    retreat_cost=1,
    text=("A leathery-winged salamander that darts through Izzet ductwork. "
          "Catches scribbled notes mid-flight and delivers them, mostly."),
    rarity="common",
)


def _beamsplitter_mage_effect(attacker, state):
    """Place 2 damage counters on each of opponent's Benched Pokemon."""
    opp_id = next((p for p in state.players if p != attacker.controller), None)
    if not opp_id:
        return []
    bench = state.zones.get(f"bench_{opp_id}")
    if not bench:
        return []
    events = []
    for bid in bench.objects:
        target = state.objects.get(bid)
        if not target:
            continue
        target.state.damage_counters += 2
        events.append(Event(
            type=EventType.PKM_PLACE_DAMAGE_COUNTERS,
            payload={'pokemon_id': bid, 'counters': 2, 'source': 'Beamsplitter Mage'},
        ))
    return events


BEAMSPLITTER_MAGE = make_pokemon(
    name="Beamsplitter Mage",
    hp=90,
    pokemon_type=PokemonType.WATER.value,
    evolution_stage="Basic",
    attacks=[
        {"name": "Split Beam",
         "cost": [{"type": "W", "count": 1}, {"type": "C", "count": 1}],
         "damage": 30,
         "text": "Place 2 damage counters on each of your opponent's Benched Pokemon.",
         "effect_fn": _beamsplitter_mage_effect},
    ],
    weakness_type=PokemonType.LIGHTNING.value,
    retreat_cost=1,
    text=("A prism-handed mage who refracts a single ray into many. "
          "Spectacular for fireworks shows; less so for the audience."),
    rarity="uncommon",
)


# =============================================================================
# Trainer cards
# =============================================================================

def _niv_mizzets_tower_effect(event, state):
    """Each player draws; the caster's spent Trainers spark damage."""
    events = []
    for pid in state.players:
        events.extend(_draw_cards(state, pid, 1))
    player_id = event.payload.get('player')
    if not player_id:
        return events
    trainer_count = 0
    grave = state.zones.get(f"graveyard_{player_id}")
    if grave:
        for cid in grave.objects:
            obj = state.objects.get(cid)
            if obj and obj.characteristics and CardType.TRAINER in obj.characteristics.types:
                trainer_count += 1
    counters = min(trainer_count, 2)
    if counters <= 0:
        return events
    opp_id = next((p for p in state.players if p != player_id), None)
    if not opp_id:
        return events
    active_zone = state.zones.get(f"active_spot_{opp_id}")
    if not active_zone or not active_zone.objects:
        return events
    target_id = active_zone.objects[0]
    target = state.objects.get(target_id)
    if target:
        target.state.damage_counters += counters
        events.append(Event(
            type=EventType.PKM_PLACE_DAMAGE_COUNTERS,
            payload={'pokemon_id': target_id, 'counters': counters,
                     'source': "Niv-Mizzet's Tower"},
        ))
    return events


NIV_MIZZETS_TOWER = make_trainer_stadium(
    name="Niv-Mizzet's Tower",
    text=("When you play Niv-Mizzet's Tower, each player draws a card. "
          "Then place 1 damage counter on your opponent's Active Pokemon "
          "for each Trainer card in your discard pile (max 2)."),
    rarity="uncommon",
    resolve=_niv_mizzets_tower_effect,
)


def _ral_storm_conduit_effect(event, state):
    """Mill the top card of your deck. If it's a Trainer, do 30 damage to opp Active."""
    player_id = event.payload.get('player')
    if not player_id:
        return []
    library = state.zones.get(f"library_{player_id}")
    grave = state.zones.get(f"graveyard_{player_id}")
    if not library or not library.objects:
        return []
    top_id = library.objects.pop(0)
    top_obj = state.objects.get(top_id)
    if grave:
        grave.objects.append(top_id)
    if top_obj:
        top_obj.zone = ZoneType.GRAVEYARD
    events = []
    is_trainer = (
        top_obj
        and top_obj.characteristics
        and CardType.TRAINER in top_obj.characteristics.types
    )
    if not is_trainer:
        return events
    # Find opponent's Active and place 3 damage counters (= 30 damage)
    opp_id = next((p for p in state.players if p != player_id), None)
    if not opp_id:
        return events
    active_zone = state.zones.get(f"active_spot_{opp_id}")
    if not active_zone or not active_zone.objects:
        return events
    target_id = active_zone.objects[0]
    target = state.objects.get(target_id)
    if target:
        target.state.damage_counters += 3  # 10 dmg per counter
        events.append(Event(
            type=EventType.PKM_PLACE_DAMAGE_COUNTERS,
            payload={'pokemon_id': target_id, 'counters': 3, 'source': 'Ral, Storm Conduit'},
        ))
    return events


RAL_STORM_CONDUIT = make_trainer_supporter(
    name="Ral, Storm Conduit",
    text=("Discard the top card of your deck. If it is a Trainer card, "
          "do 30 damage to your opponent's Active Pokemon."),
    rarity="rare",
    resolve=_ral_storm_conduit_effect,
)


def _izzet_signet_effect(event, state):
    """Search deck for a Fire Energy and a Water Energy, put them in hand."""
    player_id = event.payload.get('player')
    if not player_id:
        return []
    library = state.zones.get(f"library_{player_id}")
    hand = state.zones.get(f"hand_{player_id}")
    if not library or not hand:
        return []
    found_fire = None
    found_water = None
    for card_id in library.objects:
        obj = state.objects.get(card_id)
        if not obj or not obj.characteristics:
            continue
        if CardType.ENERGY not in obj.characteristics.types:
            continue
        ptype = getattr(obj.card_def, 'pokemon_type', None) if obj.card_def else None
        if ptype == PokemonType.FIRE.value and not found_fire:
            found_fire = card_id
        elif ptype == PokemonType.WATER.value and not found_water:
            found_water = card_id
        if found_fire and found_water:
            break
    moved = []
    for cid in (found_fire, found_water):
        if cid:
            library.objects.remove(cid)
            hand.objects.append(cid)
            obj = state.objects.get(cid)
            if obj:
                obj.zone = ZoneType.HAND
            moved.append(cid)
    random.shuffle(library.objects)
    return []


IZZET_SIGNET = make_trainer_item(
    name="Izzet Signet",
    text=("Search your deck for a Fire Energy and a Water Energy, "
          "reveal them, and put them into your hand. Then, shuffle your deck."),
    rarity="uncommon",
    resolve=_izzet_signet_effect,
)


def _izzet_blend_energy_effect(event, state):
    """Search deck for one Fire Energy and one Water Energy; attach BOTH to active."""
    player_id = event.payload.get('player')
    if not player_id:
        return []
    library = state.zones.get(f"library_{player_id}")
    active_zone = state.zones.get(f"active_spot_{player_id}")
    if not library or not active_zone or not active_zone.objects:
        return []
    active_id = active_zone.objects[0]
    active = state.objects.get(active_id)
    if not active:
        return []
    found_fire = None
    found_water = None
    for card_id in library.objects:
        obj = state.objects.get(card_id)
        if not obj or not obj.characteristics:
            continue
        if CardType.ENERGY not in obj.characteristics.types:
            continue
        ptype = getattr(obj.card_def, 'pokemon_type', None) if obj.card_def else None
        if ptype == PokemonType.FIRE.value and not found_fire:
            found_fire = card_id
        elif ptype == PokemonType.WATER.value and not found_water:
            found_water = card_id
        if found_fire and found_water:
            break
    events = []
    for cid in (found_fire, found_water):
        if not cid:
            continue
        library.objects.remove(cid)
        active.state.attached_energy.append(cid)
        ev_obj = state.objects.get(cid)
        if ev_obj:
            ev_obj.zone = ZoneType.BATTLEFIELD
        events.append(Event(
            type=EventType.PKM_ATTACH_ENERGY,
            payload={'pokemon_id': active_id, 'energy_id': cid, 'player': player_id},
        ))
    random.shuffle(library.objects)
    return events


IZZET_BLEND_ENERGY = make_trainer_item(
    name="Izzet Blend Energy",
    text=("Search your deck for a Fire Energy and a Water Energy and attach "
          "both to your Active Pokemon. Then, shuffle your deck."),
    rarity="uncommon",
    resolve=_izzet_blend_energy_effect,
)


# =============================================================================
# Spice pack v1 — Decision Pressure
# =============================================================================

def _tezzys_test_mode_draw(state, player_id, source='Tezzy\'s Test'):
    """Mode 1: draw 3 cards."""
    library = state.zones.get(f"library_{player_id}")
    hand = state.zones.get(f"hand_{player_id}")
    if not library or not hand:
        return []
    events = []
    drawn = 0
    while drawn < 3 and library.objects:
        top = library.objects.pop(0)
        hand.objects.append(top)
        top_obj = state.objects.get(top)
        if top_obj:
            top_obj.zone = ZoneType.HAND
        drawn += 1
    if drawn > 0:
        events.append(Event(type=EventType.DRAW,
                            payload={'player': player_id, 'count': drawn}))
    return events


def _tezzys_test_mode_tutor(state, player_id, source='Tezzy\'s Test'):
    """Mode 2: search deck for an Item, put it in hand, shuffle."""
    library = state.zones.get(f"library_{player_id}")
    hand = state.zones.get(f"hand_{player_id}")
    if not library or not hand:
        return []
    for cid in list(library.objects):
        obj = state.objects.get(cid)
        if not obj or not obj.characteristics:
            continue
        if CardType.ITEM in obj.characteristics.types:
            library.objects.remove(cid)
            hand.objects.append(cid)
            obj.zone = ZoneType.HAND
            random.shuffle(library.objects)
            return [Event(
                type=EventType.PKM_REVEAL,
                payload={'card_id': cid, 'player': player_id,
                         'destination': 'hand', 'source': source},
            )]
    random.shuffle(library.objects)
    return []


def _tezzys_test_mode_disrupt(state, player_id, source='Tezzy\'s Test'):
    """Mode 3: opp reveals hand; pick a Trainer to shuffle back into their deck."""
    opp_id = _get_opp_id(player_id, state)
    if not opp_id:
        return []
    events = list(pkm_reveal_opp_hand(opp_id, state, source=source))
    target = pkm_target_card_in_hand_choice(
        state, target_controller=opp_id, card_type_filter=CardType.TRAINER,
    )
    if target is not None:
        hand = state.zones[f"hand_{opp_id}"]
        library = state.zones[f"library_{opp_id}"]
        if target in hand.objects:
            hand.objects.remove(target)
            library.objects.append(target)
            tobj = state.objects.get(target)
            if tobj:
                tobj.zone = ZoneType.LIBRARY
            random.shuffle(library.objects)
            events.append(Event(
                type=EventType.PKM_REVEAL,
                payload={'target_player': opp_id, 'card_id': target,
                         'destination': 'library', 'source': source},
            ))
    return events


def _tezzys_test_effect(event, state):
    """Modal Supporter: choose one — draw 3 / tutor Item / disrupt opp Trainer.

    Heuristic mode pick (v1): mode 3 (disrupt) if opp has Trainer cards in
    hand, else mode 2 (tutor) if a deck has Items, else mode 1 (draw). This
    is the simplest legal decision policy and ensures the card always does
    SOMETHING.
    """
    player_id = event.payload.get('player')
    if not player_id:
        return []
    opp_id = _get_opp_id(player_id, state)
    # Heuristic pick.
    pick = 0
    if opp_id:
        opp_hand = state.zones.get(f"hand_{opp_id}")
        if opp_hand:
            for cid in opp_hand.objects:
                obj = state.objects.get(cid)
                if obj and obj.characteristics and CardType.TRAINER in obj.characteristics.types:
                    pick = 2
                    break
    if pick == 0:
        lib = state.zones.get(f"library_{player_id}")
        if lib:
            for cid in lib.objects:
                obj = state.objects.get(cid)
                if obj and obj.characteristics and CardType.ITEM in obj.characteristics.types:
                    pick = 1
                    break
    return pkm_modal_choice(
        player_id, state,
        source='Tezzy\'s Test',
        mode_names=('Draw 3', 'Tutor Item', 'Disrupt Trainer'),
        mode_effects=(
            lambda s: _tezzys_test_mode_draw(s, player_id),
            lambda s: _tezzys_test_mode_tutor(s, player_id),
            lambda s: _tezzys_test_mode_disrupt(s, player_id),
        ),
        heuristic_pick=pick,
    )


TEZZYS_TEST = make_trainer_supporter(
    name="Tezzy's Test",
    text=("Choose one — Draw 3 cards; OR search your deck for an Item card "
          "and put it into your hand, then shuffle; OR your opponent reveals "
          "their hand and you choose 1 Trainer card in it; they shuffle that "
          "card into their deck."),
    rarity="rare",
    resolve=_tezzys_test_effect,
)


# =============================================================================
# Set registry
# =============================================================================

BEYOND_RAVNICA_IZZET = {
    "Nivlet": NIVLET,
    "Mizzling": MIZZLING,
    "Niv-Mizzet, Parun ex": NIV_MIZZET_PARUN_EX,
    "Goblin Electromancer": GOBLIN_ELECTROMANCER,
    "Mercurial Mageling": MERCURIAL_MAGELING,
    "Meklet": MEKLET,
    "Melek, Izzet Paragon": MELEK_IZZET_PARAGON,
    "Crackling Drake": CRACKLING_DRAKE,
    "Steamcore Weird": STEAMCORE_WEIRD,
    "Pteramander": PTERAMANDER,
    "Beamsplitter Mage": BEAMSPLITTER_MAGE,
    "Niv-Mizzet's Tower": NIV_MIZZETS_TOWER,
    "Ral, Storm Conduit": RAL_STORM_CONDUIT,
    "Izzet Signet": IZZET_SIGNET,
    "Izzet Blend Energy": IZZET_BLEND_ENERGY,
    # Spice pack v1
    "Tezzy's Test": TEZZYS_TEST,
}


def make_izzet_deck() -> list:
    """60-card Izzet deck."""
    from src.cards.pokemon.sv_starter import FIRE_ENERGY, WATER_ENERGY
    from src.cards.pokemon.beyond.ravnica._deck_helpers import standard_trainer_suite
    deck = []
    # Pokemon (16)
    deck.extend([NIVLET] * 4)
    deck.extend([MIZZLING] * 3)
    deck.extend([NIV_MIZZET_PARUN_EX] * 2)
    deck.extend([MEKLET] * 2)
    deck.extend([MELEK_IZZET_PARAGON] * 2)
    deck.extend([GOBLIN_ELECTROMANCER] * 1)
    deck.extend([MERCURIAL_MAGELING] * 2)
    # Guild trainers (10: +2 Tezzy's Test, -1 Signet)
    deck.extend([NIV_MIZZETS_TOWER] * 2)
    deck.extend([RAL_STORM_CONDUIT] * 2)
    deck.extend([IZZET_SIGNET] * 2)
    deck.extend([IZZET_BLEND_ENERGY] * 2)
    deck.extend([TEZZYS_TEST] * 2)
    # Standard sv_starter trainer suite (21 — trimmed 1)
    deck.extend(standard_trainer_suite()[:-1])
    # Energy (13)
    deck.extend([FIRE_ENERGY] * 8)
    deck.extend([WATER_ENERGY] * 5)
    return deck
