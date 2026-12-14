"""
Pokemon TCG Starter Set — Scarlet & Violet Era

Hand-curated set of real SV-era cards for engine testing.
Includes a mix of types, evolution lines, trainers, and energy
sufficient for 2 playable 30-card decks.
"""

from src.engine.game import (
    make_pokemon, make_trainer_item, make_trainer_supporter,
    make_trainer_stadium, make_pokemon_tool, make_basic_energy,
)
from src.engine.pokemon_choices import PokemonChoice, open_choice
from src.engine.pokemon_energy import PokemonEnergySystem
from src.engine.pokemon_stack import put_on_top
from src.engine.pokemon_status import apply_status
from src.engine.turn_state import _get_rng
from src.engine.types import PokemonType, Event, EventType, ZoneType, CardType


# =============================================================================
# TRAINER CARD EFFECTS
# =============================================================================

def _with_card(state, object_ids):
    """The objects of ``object_ids`` that have a card definition, in order."""
    objects = (state.objects.get(object_id) for object_id in object_ids)
    return [obj for obj in objects if obj and obj.card_def]


def _one_per_name(objects):
    """The first object of each name, in order: a search lists a card once."""
    seen = set()
    firsts = []
    for obj in objects:
        if obj.name not in seen:
            seen.add(obj.name)
            firsts.append(obj)
    return firsts


def _is_pokemon(obj) -> bool:
    return CardType.POKEMON in (obj.characteristics.types if obj.characteristics else set())


def _professors_research_effect(event, state):
    """Discard your hand and draw 7 cards."""
    player_id = event.payload.get('player')
    if not player_id:
        return []
    hand_key = f"hand_{player_id}"
    hand = state.zones.get(hand_key)
    graveyard_key = f"graveyard_{player_id}"
    graveyard = state.zones.get(graveyard_key)
    if not hand:
        return []
    # Discard entire hand (the trainer card itself is already removed by _play_trainer)
    for card_id in list(hand.objects):
        obj = state.objects.get(card_id)
        if obj:
            hand.objects.remove(card_id)
            if graveyard:
                graveyard.objects.append(card_id)
            obj.zone = ZoneType.GRAVEYARD
    events = [Event(
        type=EventType.DRAW,
        payload={'player': player_id, 'count': 7},
    )]
    # Make partial draws visible so pilots can distinguish "card bug" from
    # "deck-out edge case" (Pro Research wants 7 but library may have <7).
    library_key = f"library_{player_id}"
    library = state.zones.get(library_key)
    available = len(library.objects) if library else 0
    if available < 7:
        events.append(Event(
            type=EventType.PKM_REVEAL,
            payload={
                'result': 'professors_research_partial_draw',
                'requested': 7,
                'available': available,
                'player': player_id,
            },
        ))
    return events


def _nest_ball_effect(event, state):
    """Search your deck for a Basic Pokemon and put it onto your Bench.

    The player chooses one Basic, listed once per name, or none. The card's
    own pick, a bot's fallback, is the most HP, +50 for a Basic whose
    evolution is in the hand: a deck's Stage 2 needs its own Basic more than
    a bigger one.
    """
    player_id = event.payload.get('player')
    if not player_id:
        return []
    bench = state.zones.get(f"bench_{player_id}")
    library = state.zones.get(f"library_{player_id}")
    if not bench or len(bench.objects) >= 5 or not library:
        return []
    basics = _one_per_name(
        obj for obj in _with_card(state, library.objects)
        if _is_pokemon(obj) and obj.card_def.evolution_stage == "Basic"
    )
    return open_choice(
        state, PokemonChoice.NEST_BALL, player_id, "Choose a Basic Pokémon to put on your Bench.",
        [(obj.id, obj.name) for obj in basics], pick=(0, 1), default=_basic_pick(state, player_id, basics),
        resolve=lambda ids, st: _nest_ball_resolve(player_id, ids, st), source="Nest Ball",
    )


def _basic_pick(state, player_id: str, basics) -> list[str]:
    """A deck search's own pick of a Basic for the Bench (Nest Ball, Artazon):
    the most HP, +50 for a Basic whose evolution is in the hand."""
    hand = state.zones.get(f"hand_{player_id}")
    evolution_bases = {
        held.card_def.evolves_from for held in _with_card(state, hand.objects if hand else [])
        if getattr(held.card_def, 'evolves_from', None)
    }
    return [max(basics, key=lambda obj: (obj.card_def.hp or 0)
                + (50 if obj.name in evolution_bases else 0)).id] if basics else []


def _nest_ball_resolve(player_id: str, ids: list[str], state) -> list[Event]:
    """Bench the chosen Basic from the deck and shuffle; nothing when none is chosen."""
    if not ids:
        return []
    library = state.zones[f"library_{player_id}"]
    library.objects.remove(ids[0])
    state.zones[f"bench_{player_id}"].objects.append(ids[0])
    obj = state.objects[ids[0]]
    obj.zone = ZoneType.BENCH
    obj.state.damage_counters = 0
    obj.state.turns_in_play = 0
    obj.state.evolved_this_turn = False
    obj.state.status_conditions = set()
    _get_rng(state).shuffle(library.objects)
    return [Event(
        type=EventType.PKM_PLAY_BASIC,
        payload={'player': player_id, 'pokemon_id': obj.id, 'pokemon_name': obj.name},
    )]


def discard_order(state, player_id, held) -> list:
    """``held``, cards of ``player_id``'s hand, most discardable first: the order
    a card's own discard pick takes them (Ultra Ball, Refinement).

    Keeps Energy, and an assembled Rare Candy line; a copy of a Pokemon
    already in play goes first, then Trainers, then Pokemon by HP.
    """
    has_rare_candy_stage2 = any(obj.name == "Rare Candy" for obj in held) and any(
        obj.card_def and obj.card_def.evolution_stage == "Stage 2" for obj in held)
    pokemon_names_on_board = {
        state.objects[pokemon_id].name
        for key in (f"active_spot_{player_id}", f"bench_{player_id}")
        for pokemon_id in (state.zones[key].objects if key in state.zones else [])
        if pokemon_id in state.objects
    }

    def keep_score(obj):
        """Lower is more discardable."""
        types = obj.characteristics.types if obj.characteristics else set()
        if CardType.ENERGY in types:
            score = 95  # Energy is curve-critical and expensive to get back
        elif CardType.POKEMON in types:
            # A copy of a Pokemon already in play is safe to discard
            score = 20 if obj.name in pokemon_names_on_board else (obj.card_def.hp or 0) if obj.card_def else 50
        else:
            score = 40
        if has_rare_candy_stage2 and (
                obj.name == "Rare Candy" or (obj.card_def and obj.card_def.evolution_stage == "Stage 2")):
            score += 90
        return score

    return sorted(held, key=keep_score)


def _ultra_ball_effect(event, state):
    """Discard 2 cards from your hand. Search your deck for a Pokemon and put it into your hand.

    The player chooses the two discards from the rest of the hand, then one
    Pokemon from the deck, listed once per name, or none. The card's own
    picks, a bot's fallback, keep Energy and an assembled Rare Candy line, and
    fetch the biggest Pokemon (a Basic while the Bench is empty).
    """
    player_id = event.payload.get('player')
    if not player_id:
        return []
    hand = state.zones.get(f"hand_{player_id}")
    if not hand or len(hand.objects) < 2:
        return []
    held = [state.objects[card_id] for card_id in hand.objects if card_id in state.objects]
    default = [obj.id for obj in discard_order(state, player_id, held)[:2]]
    return open_choice(
        state, PokemonChoice.ULTRA_BALL_DISCARD, player_id, "Discard 2 cards.",
        [(obj.id, obj.name) for obj in held], pick=(2, 2), default=default,
        resolve=lambda ids, st: _ultra_ball_discard(player_id, ids, st), source="Ultra Ball",
    )


def _ultra_ball_discard(player_id: str, ids: list[str], state) -> list[Event]:
    """Discard the chosen cards (a public reveal of the two), then ask for the search."""
    hand = state.zones[f"hand_{player_id}"]
    graveyard = state.zones.get(f"graveyard_{player_id}")
    for card_id in ids:
        hand.objects.remove(card_id)
        if graveyard is not None:
            graveyard.objects.append(card_id)
        state.objects[card_id].zone = ZoneType.GRAVEYARD

    library = state.zones.get(f"library_{player_id}")
    pokemon = [obj for obj in _with_card(state, library.objects if library else []) if _is_pokemon(obj)]
    # With an empty Bench only a Basic is worth fetching: a Stage 2 ex with
    # nothing to evolve leaves the win condition stranded.
    bench = state.zones.get(f"bench_{player_id}")
    candidates = [obj for obj in pokemon if bench and bench.objects or obj.card_def.evolution_stage == 'Basic']

    def fetch_score(obj):
        score = obj.card_def.hp or 0
        if obj.card_def.is_ex:
            score += 100
        if obj.card_def.evolution_stage in ('Stage 1', 'Stage 2'):
            score += 50
        return score

    default = [max(candidates, key=fetch_score).id] if candidates else []
    discarded = Event(
        type=EventType.PKM_REVEAL,
        payload={'player': player_id, 'result': 'ultra_ball_discard', 'card_ids': list(ids)},
    )
    return [discarded] + open_choice(
        state, PokemonChoice.ULTRA_BALL_SEARCH, player_id, "Choose a Pokémon to put into your hand.",
        [(obj.id, obj.name) for obj in _one_per_name(pokemon)], pick=(0, 1), default=default,
        resolve=lambda chosen, st: _ultra_ball_search(player_id, chosen, st), source="Ultra Ball",
    )


def _ultra_ball_search(player_id: str, ids: list[str], state) -> list[Event]:
    """Put the chosen Pokemon into the hand and shuffle; with none, say so.
    A found card is hidden: its event names no card."""
    if not ids:
        # The discard is already paid: the whiff is shown, not silent.
        return [Event(
            type=EventType.PKM_REVEAL,
            payload={'result': 'ultra_ball_no_basic_in_deck', 'player': player_id},
        )]
    library = state.zones[f"library_{player_id}"]
    library.objects.remove(ids[0])
    state.zones[f"hand_{player_id}"].objects.append(ids[0])
    state.objects[ids[0]].zone = ZoneType.HAND
    _get_rng(state).shuffle(library.objects)
    return [Event(type=EventType.PKM_REVEAL, payload={'player': player_id, 'result': 'ultra_ball_search'})]


def rare_candy_pairs(state, player_id) -> list[tuple[str, str]]:
    """The (Basic id, Stage 2 id) pairs Rare Candy can evolve for ``player_id``.

    A Basic of the seat's in play that has been in play a turn and has not
    evolved this turn, with a Stage 2 in the seat's hand whose Stage 1
    evolves from that Basic. The Stage 1 is read from its card definition in
    this set, so the pair does not depend on a Stage 1 card being in the
    game; a Stage 1 of another set (Beyond Ravnica's) is found as an object
    in the game by name, a card beneath a Pokémon in play included.
    """
    hand = state.zones.get(f"hand_{player_id}")
    if not hand:
        return []

    basics = []
    for zone_key, zone in state.zones.items():
        if zone.owner != player_id:
            continue
        if zone.type not in (ZoneType.ACTIVE_SPOT, ZoneType.BENCH):
            continue
        for pokemon_id in zone.objects:
            pokemon = state.objects.get(pokemon_id)
            if not pokemon or not pokemon.card_def:
                continue
            if pokemon.card_def.evolution_stage != "Basic":
                continue
            if pokemon.state.turns_in_play < 1 or pokemon.state.evolved_this_turn:
                continue
            basics.append(pokemon)

    stage2_cards = []
    for card_id in list(hand.objects):
        obj = state.objects.get(card_id)
        if not obj or not obj.card_def:
            continue
        if CardType.POKEMON not in (obj.characteristics.types if obj.characteristics else set()):
            continue
        if obj.card_def.evolution_stage == "Stage 2":
            stage2_cards.append(obj)

    pairs = []
    for basic in basics:
        for stage2 in stage2_cards:
            stage1_name = stage2.card_def.evolves_from
            if not stage1_name:
                continue
            stage1 = SV_STARTER_CARDS.get(stage1_name)
            if stage1 is not None:
                stage1_matches_basic = stage1.evolves_from == basic.name
            else:
                stage1_matches_basic = any(
                    obj.card_def
                    and obj.name == stage1_name
                    and obj.card_def.evolves_from == basic.name
                    for obj in state.objects.values()
                )
            if stage1_matches_basic:
                pairs.append((basic.id, stage2.id))
    return pairs


def _rare_candy_condition(state, player_id):
    """Rare Candy is played only after the first two turns and with a pair to evolve."""
    game = getattr(state, '_game', None)
    turn_mgr = getattr(game, 'turn_manager', None)
    pkm_turn_state = getattr(turn_mgr, 'pkm_turn_state', None)
    if pkm_turn_state and pkm_turn_state.in_opening_turns():
        return "Rare Candy can't be played on a player's first turn."
    if not rare_candy_pairs(state, player_id):
        return "Rare Candy needs a Basic Pokémon that has been in play a turn and its Stage 2 in your hand."
    return None


def _rare_candy_effect(event, state):
    """Evolve a Basic Pokemon directly into a matching Stage 2 from hand.

    The player chooses the pair, one option per Basic and Stage 2 name. The
    card's own pick, a bot's fallback, is the Stage 2 with the most HP plus
    attack damage, an ex first.
    """
    player_id = event.payload.get('player')
    if not player_id:
        return []

    game = getattr(state, '_game', None)
    turn_mgr = getattr(game, 'turn_manager', None)
    pkm_turn_state = getattr(turn_mgr, 'pkm_turn_state', None)
    if pkm_turn_state and pkm_turn_state.in_opening_turns():
        return []
    if not state.zones.get(f"hand_{player_id}"):
        return []

    pairs = []
    for basic_id, stage2_id in rare_candy_pairs(state, player_id):
        basic, stage2 = state.objects[basic_id], state.objects[stage2_id]
        if not any(b.id == basic_id and s2.name == stage2.name for b, s2 in pairs):
            pairs.append((basic, stage2))
    if not pairs:
        # Card is still consumed (Pokemon TCG rule: playing commits it),
        # but emit a public marker so pilots see the whiff.
        return [Event(
            type=EventType.PKM_REVEAL,
            payload={'result': 'rare_candy_no_target', 'player': player_id},
        )]

    def strength(pair):
        stage2 = pair[1]
        attack_damage = max((attack.get('damage', 0) for attack in (stage2.card_def.attacks or [])), default=0)
        return (stage2.card_def.hp or 0) + attack_damage + (100 if stage2.card_def.is_ex else 0)

    bench = state.zones.get(f"bench_{player_id}")
    bench_ids = bench.objects if bench else []

    def label(basic, stage2):
        text = f"{basic.name} → {stage2.name}"
        if len({b.id for b, _ in pairs if b.name == basic.name}) > 1:
            where = f"Bench {bench_ids.index(basic.id) + 1}" if basic.id in bench_ids else "Active"
            text += f" ({where})"
        return text

    best = max(pairs, key=strength)
    return open_choice(
        state, PokemonChoice.RARE_CANDY, player_id, "Choose the Pokémon to evolve.",
        [(f"{basic.id}/{stage2.id}", label(basic, stage2)) for basic, stage2 in pairs],
        pick=(1, 1), default=[f"{best[0].id}/{best[1].id}"],
        resolve=lambda ids, st: _rare_candy_resolve(player_id, ids[0], st), source="Rare Candy",
    )


def _rare_candy_resolve(player_id: str, pair_id: str, state) -> list[Event]:
    """Evolve the pair's Basic into its Stage 2, skipping the Stage 1."""
    basic_id, stage2_id = pair_id.split("/")
    basic, stage2 = state.objects[basic_id], state.objects[stage2_id]
    old_name = basic.name
    put_on_top(state, basic, stage2, stages=2)
    basic.state.evolved_this_turn = True
    basic.state.status_conditions = set()

    return [Event(
        type=EventType.PKM_EVOLVE,
        payload={
            'pokemon_id': basic.id,
            'from_name': old_name,
            'to_name': basic.name,
            'player': player_id,
            'via': 'Rare Candy',
        },
        source=basic.id,
    )]


def _switch_resolve(player_id: str, target_id: str, state) -> list[Event]:
    """Swap player's Active with ``target_id`` from their Bench."""
    active_zone = state.zones.get(f"active_spot_{player_id}")
    bench_zone = state.zones.get(f"bench_{player_id}")
    if not active_zone or not active_zone.objects:
        return []
    if not bench_zone or target_id not in bench_zone.objects:
        return []
    old_active_id = active_zone.objects[0]
    active_zone.objects[0] = target_id
    bench_zone.objects.remove(target_id)
    bench_zone.objects.append(old_active_id)
    old_active = state.objects.get(old_active_id)
    new_active = state.objects.get(target_id)
    if old_active:
        old_active.zone = ZoneType.BENCH
        old_active.state.status_conditions = set()
    if new_active:
        new_active.zone = ZoneType.ACTIVE_SPOT
    return [Event(
        type=EventType.PKM_SWITCH,
        payload={'player': player_id, 'old_active': old_active_id,
                 'new_active': target_id},
    )]


def _switch_effect(event, state):
    """Switch your Active Pokemon with 1 of your Benched Pokemon.

    The player chooses the Benched Pokemon. The card's own pick, a bot's
    fallback, is the most HP plus 5 per attached Energy.
    """
    player_id = event.payload.get('player')
    if not player_id:
        return []
    active_zone = state.zones.get(f"active_spot_{player_id}")
    bench_zone = state.zones.get(f"bench_{player_id}")
    if not active_zone or not active_zone.objects or not bench_zone:
        return []
    benched = _with_card(state, bench_zone.objects)
    if not benched:
        return []
    best = max(benched, key=lambda pkm: (pkm.card_def.hp or 0) / 10.0
               + len(getattr(pkm.state, 'attached_energy', [])) * 5)
    return open_choice(
        state, PokemonChoice.SWITCH, player_id, "Choose your new Active Pokémon.",
        [(pkm.id, pkm.name) for pkm in benched], pick=(1, 1), default=[best.id],
        resolve=lambda ids, st: _switch_resolve(player_id, ids[0], st), source="Switch",
    )


def _iono_effect(event, state):
    """Each player shuffles hand into deck, draws cards = remaining prizes."""
    player_id = event.payload.get('player')
    if not player_id:
        return []
    events = []
    for pid in state.players:
        hand_key = f"hand_{pid}"
        lib_key = f"library_{pid}"
        hand = state.zones.get(hand_key)
        library = state.zones.get(lib_key)
        if not hand or not library:
            continue
        # Shuffle hand into deck
        for card_id in list(hand.objects):
            hand.objects.remove(card_id)
            library.objects.append(card_id)
            obj = state.objects.get(card_id)
            if obj:
                obj.zone = ZoneType.LIBRARY
        _get_rng(state).shuffle(library.objects)
        # Draw = remaining prizes
        draw_count = state.players[pid].prizes_remaining
        for _ in range(min(draw_count, len(library.objects))):
            if library.objects:
                drawn_id = library.objects.pop(0)
                hand.objects.append(drawn_id)
                obj = state.objects.get(drawn_id)
                if obj:
                    obj.zone = ZoneType.HAND
    return events


def _judge_effect(event, state):
    """Each player shuffles their hand into their deck and draws 4 cards."""
    if not event.payload.get('player'):
        return []
    draws = []
    for pid in state.players:
        hand = state.zones.get(f"hand_{pid}")
        library = state.zones.get(f"library_{pid}")
        if not hand or not library:
            continue
        for card_id in list(hand.objects):
            hand.objects.remove(card_id)
            library.objects.append(card_id)
            state.objects[card_id].zone = ZoneType.LIBRARY
        _get_rng(state).shuffle(library.objects)
        draws.append(Event(type=EventType.DRAW, payload={'player': pid, 'count': 4}))
    return draws


def _boss_orders_resolve(opp_id: str, target_id: str, state) -> list[Event]:
    """Pull opp's bench ``target_id`` into the Active Spot."""
    active_zone = state.zones.get(f"active_spot_{opp_id}")
    bench_zone = state.zones.get(f"bench_{opp_id}")
    if not active_zone or not active_zone.objects:
        return []
    if not bench_zone or target_id not in bench_zone.objects:
        return []
    old_active_id = active_zone.objects[0]
    active_zone.objects[0] = target_id
    bench_zone.objects.remove(target_id)
    bench_zone.objects.append(old_active_id)
    old_active = state.objects.get(old_active_id)
    new_active = state.objects.get(target_id)
    if old_active:
        old_active.zone = ZoneType.BENCH
    if new_active:
        new_active.zone = ZoneType.ACTIVE_SPOT
    return [Event(
        type=EventType.PKM_SWITCH,
        payload={'player': opp_id, 'old_active': old_active_id,
                 'new_active': target_id},
    )]


def _boss_orders_effect(event, state):
    """Switch in 1 of your opponent's Benched Pokemon to the Active Spot.

    The player chooses the Benched Pokemon. The card's own pick, a bot's
    fallback, is the one with the least HP left.
    """
    player_id = event.payload.get('player')
    if not player_id:
        return []
    opp_id = next((pid for pid in state.players if pid != player_id), None)
    if not opp_id:
        return []
    active_zone = state.zones.get(f"active_spot_{opp_id}")
    bench_zone = state.zones.get(f"bench_{opp_id}")
    if not active_zone or not active_zone.objects or not bench_zone:
        return []
    benched = _with_card(state, bench_zone.objects)
    if not benched:
        return []
    weakest = min(benched, key=lambda pkm: (pkm.card_def.hp or 0) - pkm.state.damage_counters * 10)
    return open_choice(
        state, PokemonChoice.BOSS_ORDERS, player_id, "Choose your opponent's new Active Pokémon.",
        [(pkm.id, pkm.name) for pkm in benched], pick=(1, 1), default=[weakest.id],
        resolve=lambda ids, st: _boss_orders_resolve(opp_id, ids[0], st), source="Boss's Orders",
    )


def _super_rod_effect(event, state):
    """Choose up to 3 Pokemon/Energy from discard and shuffle into deck.

    The player chooses none to three. The card's own pick, a bot's fallback,
    is the first three in discard order.
    """
    player_id = event.payload.get('player')
    if not player_id:
        return []
    graveyard = state.zones.get(f"graveyard_{player_id}")
    library = state.zones.get(f"library_{player_id}")
    if not graveyard or not library or not graveyard.objects:
        return []
    cards = [
        obj for obj in (state.objects.get(card_id) for card_id in graveyard.objects)
        if obj and (obj.characteristics.types if obj.characteristics else set()) & {CardType.POKEMON, CardType.ENERGY}
    ]
    most = min(3, len(cards))
    return open_choice(
        state, PokemonChoice.SUPER_ROD, player_id, "Choose up to 3 cards to shuffle into your deck.",
        [(obj.id, obj.name) for obj in cards], pick=(0, most), default=[obj.id for obj in cards[:most]],
        resolve=lambda ids, st: _super_rod_resolve(player_id, ids, st), source="Super Rod",
    )


def _super_rod_resolve(player_id: str, ids: list[str], state) -> list[Event]:
    """Shuffle the chosen cards from the discard into the deck."""
    graveyard = state.zones[f"graveyard_{player_id}"]
    library = state.zones[f"library_{player_id}"]
    for card_id in ids:
        graveyard.objects.remove(card_id)
        library.objects.append(card_id)
        state.objects[card_id].zone = ZoneType.LIBRARY
    if not ids:
        return []
    _get_rng(state).shuffle(library.objects)
    return [Event(type=EventType.PKM_REVEAL, payload={'player': player_id, 'result': 'super_rod', 'card_ids': list(ids)})]


def _potion_resolve(target_id: str, state) -> list[Event]:
    """Heal up to 30 damage (3 counters) from ``target_id``."""
    pkm = state.objects.get(target_id)
    if not pkm or pkm.state.damage_counters <= 0:
        return []
    heal_counters = min(3, pkm.state.damage_counters)
    pkm.state.damage_counters -= heal_counters
    return [Event(
        type=EventType.PKM_HEAL,
        payload={'pokemon_id': target_id, 'amount': heal_counters * 10},
    )]


def _potion_effect(event, state):
    """Heal 30 damage from 1 of your Pokemon.

    The player chooses among their damaged Pokemon. The card's own pick, a
    bot's fallback, is the one with the most damage.
    """
    player_id = event.payload.get('player')
    if not player_id:
        return []
    damaged = []
    for zone in state.zones.values():
        if zone.type in (ZoneType.ACTIVE_SPOT, ZoneType.BENCH) and zone.owner == player_id:
            damaged.extend(pkm for pkm in _with_card(state, zone.objects) if pkm.state.damage_counters > 0)
    if not damaged:
        return []
    most = max(damaged, key=lambda pkm: pkm.state.damage_counters)
    return open_choice(
        state, PokemonChoice.POTION, player_id, "Choose a Pokémon to heal.",
        [(pkm.id, pkm.name) for pkm in damaged], pick=(1, 1), default=[most.id],
        resolve=lambda ids, st: _potion_resolve(ids[0], st), source="Potion",
    )


# =============================================================================
# ATTACK EFFECTS
# =============================================================================
# An attack's ``damage_bonus`` and ``after_damage`` keys (``declare_attack``).
# An effect returns its events; the combat manager emits them.

def _place_counters(pokemon, count: int) -> list[Event]:
    """Put ``count`` damage counters on ``pokemon`` (no Weakness or Resistance)."""
    pokemon.state.damage_counters += count
    return [Event(
        type=EventType.PKM_PLACE_DAMAGE_COUNTERS,
        payload={'pokemon_id': pokemon.id, 'count': count, 'total_counters': pokemon.state.damage_counters},
        source=pokemon.id,
    )]


def _burning_dark_bonus(attacker, defender, state) -> int:
    """30 more for each Prize card the opponent has taken (6 are dealt)."""
    return 30 * max(0, 6 - state.players[defender.controller].prizes_remaining)


def _heat_tackle_recoil(attacker, defender_id, state) -> list[Event]:
    """This Pokemon also does 30 damage to itself."""
    return _place_counters(attacker, 3)


def _icy_wind_sleep(attacker, defender_id, state) -> list[Event]:
    """Your opponent's Active Pokemon is now Asleep."""
    return apply_status(defender_id, 'asleep', state) if defender_id else []


def _thunder_shock_flip(attacker, defender_id, state) -> list[Event]:
    """Flip a coin. If heads, your opponent's Active Pokemon is now Paralyzed."""
    flip = _get_rng(state).choice(['heads', 'tails'])
    events = [Event(type=EventType.PKM_COIN_FLIP,
                    payload={'result': flip, 'reason': 'Thunder Shock', 'pokemon_id': attacker.id},
                    source=attacker.id)]
    if flip == 'heads' and defender_id:
        events += apply_status(defender_id, 'paralyzed', state)
    return events


def _thunderbolt_discard(attacker, defender_id, state) -> list[Event]:
    """Discard all Energy from this Pokemon."""
    return PokemonEnergySystem(state).discard_energy(attacker.id, list(attacker.state.attached_energy))


def _aura_sphere_bench(attacker, defender_id, state) -> list[Event]:
    """This attack also does 30 damage to 1 of your opponent's Benched Pokemon.

    The attacker's player chooses the Benched Pokemon. The card's own pick, a
    bot's fallback, is one that 30 knocks out (the most Prizes first), else
    the one with the least HP left. A knockout is found by the next knockout
    check (the attack's own, or the turn's after a person's answer).
    """
    opponent = next(pid for pid in state.players if pid != attacker.controller)
    benched = _with_card(state, state.zones[f"bench_{opponent}"].objects)
    if not benched:
        return []

    def hp_left(pokemon):
        return (pokemon.card_def.hp or 0) - pokemon.state.damage_counters * 10

    knocked_out = [pokemon for pokemon in benched if hp_left(pokemon) <= 30]
    best = max(knocked_out, key=lambda pokemon: pokemon.card_def.prize_count) if knocked_out \
        else min(benched, key=hp_left)
    return open_choice(
        state, PokemonChoice.AURA_SPHERE, attacker.controller, "Choose a Benched Pokémon to take 30 damage.",
        [(pokemon.id, pokemon.name) for pokemon in benched], pick=(1, 1), default=[best.id],
        resolve=lambda ids, st: _place_counters(st.objects[ids[0]], 3), source="Aura Sphere",
    )


def _refinement_condition(pokemon, state):
    hand = state.zones.get(f"hand_{pokemon.controller}")
    return None if hand and hand.objects else "You have no card in your hand to discard."


def _refinement_effect(pokemon, state) -> list[Event]:
    """Discard a card from your hand. If you do, draw 2 cards.

    Using the Ability is the "may"; the player then chooses the card. The
    card's own pick, a bot's answer, is the card Ultra Ball's own pick would
    discard first.
    """
    player_id = pokemon.controller
    held = _with_card(state, state.zones[f"hand_{player_id}"].objects)
    return open_choice(
        state, PokemonChoice.REFINEMENT, player_id, "Choose a card to discard.",
        [(obj.id, obj.name) for obj in held], pick=(1, 1), default=[discard_order(state, player_id, held)[0].id],
        resolve=lambda ids, st: _refinement_resolve(player_id, ids[0], st), source="Refinement",
    )


def _refinement_resolve(player_id: str, card_id: str, state) -> list[Event]:
    state.zones[f"hand_{player_id}"].objects.remove(card_id)
    state.zones[f"graveyard_{player_id}"].objects.append(card_id)
    state.objects[card_id].zone = ZoneType.GRAVEYARD
    return [Event(type=EventType.DRAW, payload={'player': player_id, 'count': 2})]


def _psychic_pokemon(state, player_id) -> list:
    return [
        pokemon for key in (f"active_spot_{player_id}", f"bench_{player_id}")
        for pokemon in _with_card(state, state.zones[key].objects)
        if pokemon.card_def.pokemon_type == PokemonType.PSYCHIC.value
    ]


def _psychic_energy_in_discard(state, player_id) -> list[str]:
    return [obj.id for obj in _with_card(state, state.zones[f"graveyard_{player_id}"].objects)
            if obj.name == "Psychic Energy" and CardType.ENERGY in obj.characteristics.types]


def _psychic_embrace_condition(pokemon, state):
    if not _psychic_energy_in_discard(state, pokemon.controller):
        return "There is no Basic Psychic Energy in your discard pile."
    if not _psychic_pokemon(state, pokemon.controller):
        return "You have no Psychic Pokémon in play."
    return None


def _psychic_embrace_effect(pokemon, state) -> list[Event]:
    """Attach a Basic Psychic Energy from your discard pile to 1 of your Psychic
    Pokemon; put 2 damage counters on that Pokemon.

    Using the Ability is the "may", as often as you like; the player then
    chooses the Pokemon. The card's own pick, a bot's answer, is the one with
    the most HP left.
    """
    player_id = pokemon.controller
    psychic = _psychic_pokemon(state, player_id)
    best = max(psychic, key=lambda pkm: (pkm.card_def.hp or 0) - pkm.state.damage_counters * 10)
    return open_choice(
        state, PokemonChoice.PSYCHIC_EMBRACE, player_id, "Choose a Psychic Pokémon to attach Psychic Energy to.",
        [(pkm.id, pkm.name) for pkm in psychic], pick=(1, 1), default=[best.id],
        resolve=lambda ids, st: _psychic_embrace_resolve(player_id, ids[0], st), source="Psychic Embrace",
    )


def _psychic_embrace_resolve(player_id: str, target_id: str, state) -> list[Event]:
    """The first Psychic Energy of the discard pile goes on the Pokemon, as attach_energy
    leaves one (the turn's attachment is not used), then 2 damage counters."""
    energy_id = _psychic_energy_in_discard(state, player_id)[0]
    state.zones[f"graveyard_{player_id}"].objects.remove(energy_id)
    energy = state.objects[energy_id]
    energy.zone = ZoneType.BATTLEFIELD
    energy.entered_zone_at = state.timestamp
    target = state.objects[target_id]
    target.state.attached_energy.append(energy_id)
    attached = Event(
        type=EventType.PKM_ATTACH_ENERGY,
        payload={'player': player_id, 'energy_id': energy_id, 'target_id': target_id,
                 'energy_type': PokemonType.PSYCHIC.value},
        source=energy_id,
    )
    return [attached] + _place_counters(target, 2)


def _giant_bloom_heal(attacker, defender_id, state) -> list[Event]:
    """Heal 30 damage from this Pokemon."""
    return _potion_resolve(attacker.id, state)


# =============================================================================
# FIRE POKEMON
# =============================================================================

CHARMANDER = make_pokemon(
    name="Charmander",
    hp=70,
    pokemon_type=PokemonType.FIRE.value,
    evolution_stage="Basic",
    attacks=[
        {"name": "Ember", "cost": [{"type": "R", "count": 1}], "damage": 30,
         "text": "Discard an Energy from this Pokemon.", "discard_cost": [{"type": "C", "count": 1}]},
    ],
    weakness_type=PokemonType.WATER.value,
    retreat_cost=1,
    rarity="common",
)

CHARMELEON = make_pokemon(
    name="Charmeleon",
    hp=100,
    pokemon_type=PokemonType.FIRE.value,
    evolution_stage="Stage 1",
    evolves_from="Charmander",
    attacks=[
        {"name": "Slash", "cost": [{"type": "C", "count": 2}], "damage": 30, "text": ""},
        {"name": "Fire Fang", "cost": [{"type": "R", "count": 1}, {"type": "C", "count": 2}], "damage": 60, "text": ""},
    ],
    weakness_type=PokemonType.WATER.value,
    retreat_cost=2,
    rarity="uncommon",
)

CHARIZARD_EX = make_pokemon(
    name="Charizard ex",
    hp=330,
    pokemon_type=PokemonType.FIRE.value,
    evolution_stage="Stage 2",
    evolves_from="Charmeleon",
    attacks=[
        {"name": "Brave Wing", "cost": [{"type": "R", "count": 1}], "damage": 60, "text": ""},
        {"name": "Burning Dark", "cost": [{"type": "R", "count": 2}, {"type": "C", "count": 1}],
         "damage": 180, "text": "This attack does 30 more damage for each Prize card your opponent has taken.",
         "damage_bonus": _burning_dark_bonus},
    ],
    weakness_type=PokemonType.WATER.value,
    retreat_cost=2,
    is_ex=True,
    rarity="rare",
)

ARCANINE = make_pokemon(
    name="Arcanine",
    hp=130,
    pokemon_type=PokemonType.FIRE.value,
    evolution_stage="Stage 1",
    evolves_from="Growlithe",
    attacks=[
        {"name": "Heat Tackle", "cost": [{"type": "R", "count": 2}, {"type": "C", "count": 1}],
         "damage": 120, "text": "This Pokemon also does 30 damage to itself.",
         "after_damage": _heat_tackle_recoil},
    ],
    weakness_type=PokemonType.WATER.value,
    retreat_cost=2,
    rarity="uncommon",
)

GROWLITHE = make_pokemon(
    name="Growlithe",
    hp=80,
    pokemon_type=PokemonType.FIRE.value,
    evolution_stage="Basic",
    attacks=[
        {"name": "Bite", "cost": [{"type": "C", "count": 1}], "damage": 10, "text": ""},
        {"name": "Flare", "cost": [{"type": "R", "count": 1}, {"type": "C", "count": 1}], "damage": 30, "text": ""},
    ],
    weakness_type=PokemonType.WATER.value,
    retreat_cost=2,
    rarity="common",
)

# =============================================================================
# WATER POKEMON
# =============================================================================

SQUIRTLE = make_pokemon(
    name="Squirtle",
    hp=70,
    pokemon_type=PokemonType.WATER.value,
    evolution_stage="Basic",
    attacks=[
        {"name": "Water Gun", "cost": [{"type": "W", "count": 1}], "damage": 20, "text": ""},
    ],
    weakness_type=PokemonType.LIGHTNING.value,
    retreat_cost=1,
    rarity="common",
)

WARTORTLE = make_pokemon(
    name="Wartortle",
    hp=100,
    pokemon_type=PokemonType.WATER.value,
    evolution_stage="Stage 1",
    evolves_from="Squirtle",
    attacks=[
        {"name": "Wave Splash", "cost": [{"type": "W", "count": 1}, {"type": "C", "count": 1}], "damage": 40, "text": ""},
    ],
    weakness_type=PokemonType.LIGHTNING.value,
    retreat_cost=2,
    rarity="uncommon",
)

BLASTOISE_EX = make_pokemon(
    name="Blastoise ex",
    hp=330,
    pokemon_type=PokemonType.WATER.value,
    evolution_stage="Stage 2",
    evolves_from="Wartortle",
    attacks=[
        {"name": "Surf", "cost": [{"type": "W", "count": 1}, {"type": "C", "count": 1}], "damage": 60, "text": ""},
        {"name": "Twin Cannons", "cost": [{"type": "W", "count": 2}, {"type": "C", "count": 1}],
         "damage": 280, "text": "Discard 2 Energy from this Pokemon.", "discard_cost": [{"type": "C", "count": 2}]},
    ],
    weakness_type=PokemonType.LIGHTNING.value,
    retreat_cost=3,
    is_ex=True,
    rarity="rare",
)

LAPRAS = make_pokemon(
    name="Lapras",
    hp=130,
    pokemon_type=PokemonType.WATER.value,
    evolution_stage="Basic",
    attacks=[
        {"name": "Icy Wind", "cost": [{"type": "W", "count": 1}], "damage": 30,
         "text": "Your opponent's Active Pokemon is now Asleep.", "after_damage": _icy_wind_sleep},
        {"name": "Splash Arch", "cost": [{"type": "W", "count": 2}, {"type": "C", "count": 1}],
         "damage": 100, "text": ""},
    ],
    weakness_type=PokemonType.LIGHTNING.value,
    retreat_cost=2,
    rarity="uncommon",
)

# =============================================================================
# GRASS POKEMON
# =============================================================================

BULBASAUR = make_pokemon(
    name="Bulbasaur",
    hp=70,
    pokemon_type=PokemonType.GRASS.value,
    evolution_stage="Basic",
    attacks=[
        {"name": "Vine Whip", "cost": [{"type": "G", "count": 1}, {"type": "C", "count": 1}], "damage": 30, "text": ""},
    ],
    weakness_type=PokemonType.FIRE.value,
    retreat_cost=1,
    rarity="common",
)

IVYSAUR = make_pokemon(
    name="Ivysaur",
    hp=100,
    pokemon_type=PokemonType.GRASS.value,
    evolution_stage="Stage 1",
    evolves_from="Bulbasaur",
    attacks=[
        {"name": "Razor Leaf", "cost": [{"type": "G", "count": 1}, {"type": "C", "count": 1}], "damage": 50, "text": ""},
    ],
    weakness_type=PokemonType.FIRE.value,
    retreat_cost=2,
    rarity="uncommon",
)

VENUSAUR_EX = make_pokemon(
    name="Venusaur ex",
    hp=340,
    pokemon_type=PokemonType.GRASS.value,
    evolution_stage="Stage 2",
    evolves_from="Ivysaur",
    attacks=[
        {"name": "Razor Leaf", "cost": [{"type": "G", "count": 2}], "damage": 80, "text": ""},
        {"name": "Giant Bloom", "cost": [{"type": "G", "count": 2}, {"type": "C", "count": 2}],
         "damage": 260, "text": "Heal 30 damage from this Pokemon.", "after_damage": _giant_bloom_heal},
    ],
    weakness_type=PokemonType.FIRE.value,
    retreat_cost=3,
    is_ex=True,
    rarity="rare",
)

# =============================================================================
# LIGHTNING POKEMON
# =============================================================================

PIKACHU = make_pokemon(
    name="Pikachu",
    hp=60,
    pokemon_type=PokemonType.LIGHTNING.value,
    evolution_stage="Basic",
    attacks=[
        {"name": "Thunder Shock", "cost": [{"type": "L", "count": 1}], "damage": 20,
         "text": "Flip a coin. If heads, your opponent's Active Pokemon is now Paralyzed.",
         "after_damage": _thunder_shock_flip},
    ],
    weakness_type=PokemonType.FIGHTING.value,
    retreat_cost=1,
    rarity="common",
)

RAICHU = make_pokemon(
    name="Raichu",
    hp=120,
    pokemon_type=PokemonType.LIGHTNING.value,
    evolution_stage="Stage 1",
    evolves_from="Pikachu",
    attacks=[
        {"name": "Thunderbolt", "cost": [{"type": "L", "count": 2}, {"type": "C", "count": 1}],
         "damage": 140, "text": "Discard all Energy from this Pokemon.", "after_damage": _thunderbolt_discard},
    ],
    weakness_type=PokemonType.FIGHTING.value,
    retreat_cost=1,
    rarity="rare",
)

# =============================================================================
# PSYCHIC POKEMON
# =============================================================================

RALTS = make_pokemon(
    name="Ralts",
    hp=60,
    pokemon_type=PokemonType.PSYCHIC.value,
    evolution_stage="Basic",
    attacks=[
        {"name": "Smack", "cost": [{"type": "C", "count": 1}], "damage": 10, "text": ""},
    ],
    weakness_type=PokemonType.DARKNESS.value,
    resistance_type=PokemonType.FIGHTING.value,
    retreat_cost=1,
    rarity="common",
)

KIRLIA = make_pokemon(
    name="Kirlia",
    hp=80,
    pokemon_type=PokemonType.PSYCHIC.value,
    evolution_stage="Stage 1",
    evolves_from="Ralts",
    attacks=[
        {"name": "Psychic Shot", "cost": [{"type": "P", "count": 1}, {"type": "C", "count": 1}], "damage": 30, "text": ""},
    ],
    ability={"name": "Refinement", "text": "Once during your turn, you may discard a card from your hand. If you do, draw 2 cards.", "ability_type": "Ability",
             "effect_fn": _refinement_effect, "condition": _refinement_condition},
    weakness_type=PokemonType.DARKNESS.value,
    resistance_type=PokemonType.FIGHTING.value,
    retreat_cost=1,
    rarity="uncommon",
)

GARDEVOIR_EX = make_pokemon(
    name="Gardevoir ex",
    hp=310,
    pokemon_type=PokemonType.PSYCHIC.value,
    evolution_stage="Stage 2",
    evolves_from="Kirlia",
    attacks=[
        {"name": "Miracle Force", "cost": [{"type": "P", "count": 1}, {"type": "C", "count": 2}],
         "damage": 190, "text": ""},
    ],
    ability={"name": "Psychic Embrace", "text": "As often as you like during your turn, you may attach a Basic Psychic Energy from your discard pile to 1 of your Psychic Pokemon. If you attached Energy this way, put 2 damage counters on that Pokemon.", "ability_type": "Ability",
             "effect_fn": _psychic_embrace_effect, "condition": _psychic_embrace_condition, "once_per_turn": False},
    weakness_type=PokemonType.DARKNESS.value,
    resistance_type=PokemonType.FIGHTING.value,
    retreat_cost=2,
    is_ex=True,
    rarity="rare",
)

# =============================================================================
# FIGHTING POKEMON
# =============================================================================

RIOLU = make_pokemon(
    name="Riolu",
    hp=70,
    pokemon_type=PokemonType.FIGHTING.value,
    evolution_stage="Basic",
    attacks=[
        {"name": "Jab", "cost": [{"type": "F", "count": 1}], "damage": 30, "text": ""},
    ],
    weakness_type=PokemonType.PSYCHIC.value,
    retreat_cost=1,
    rarity="common",
)

LUCARIO = make_pokemon(
    name="Lucario",
    hp=120,
    pokemon_type=PokemonType.FIGHTING.value,
    evolution_stage="Stage 1",
    evolves_from="Riolu",
    attacks=[
        {"name": "Aura Sphere", "cost": [{"type": "F", "count": 1}, {"type": "C", "count": 1}],
         "damage": 50, "text": "This attack also does 30 damage to 1 of your opponent's Benched Pokemon.",
         "after_damage": _aura_sphere_bench},
    ],
    weakness_type=PokemonType.PSYCHIC.value,
    retreat_cost=1,
    rarity="rare",
)

# =============================================================================
# COLORLESS POKEMON
# =============================================================================

PIDGEY = make_pokemon(
    name="Pidgey",
    hp=60,
    pokemon_type=PokemonType.COLORLESS.value,
    evolution_stage="Basic",
    attacks=[
        {"name": "Gust", "cost": [{"type": "C", "count": 1}], "damage": 10, "text": ""},
    ],
    weakness_type=PokemonType.LIGHTNING.value,
    resistance_type=PokemonType.FIGHTING.value,
    retreat_cost=1,
    rarity="common",
)

PIDGEOT_EX = make_pokemon(
    name="Pidgeot ex",
    hp=280,
    pokemon_type=PokemonType.COLORLESS.value,
    evolution_stage="Stage 2",
    evolves_from="Pidgeotto",
    attacks=[
        {"name": "Blustery Wind", "cost": [{"type": "C", "count": 3}],
         "damage": 120, "text": "You may have your opponent switch their Active Pokemon with 1 of their Benched Pokemon."},
    ],
    ability={"name": "Quick Search", "text": "Once during your turn, you may search your deck for a card and put it into your hand. Then, shuffle your deck.", "ability_type": "Ability"},
    weakness_type=PokemonType.LIGHTNING.value,
    resistance_type=PokemonType.FIGHTING.value,
    retreat_cost=1,
    is_ex=True,
    rarity="rare",
)

# =============================================================================
# TRAINER CARDS
# =============================================================================

NEST_BALL = make_trainer_item(
    name="Nest Ball",
    text="Search your deck for a Basic Pokemon and put it onto your Bench. Then, shuffle your deck.",
    rarity="common",
    resolve=_nest_ball_effect,
)

ULTRA_BALL = make_trainer_item(
    name="Ultra Ball",
    text="Discard 2 cards from your hand. Search your deck for a Pokemon and put it into your hand. Then, shuffle your deck.",
    rarity="common",
    resolve=_ultra_ball_effect,
)


def _ultra_ball_condition(state, player_id):
    """Ultra Ball discards 2 other cards from the hand as its cost."""
    hand = state.zones.get(f"hand_{player_id}")
    if not hand or len(hand.objects) - 1 < 2:
        return "Ultra Ball needs 2 other cards in your hand."
    return None


ULTRA_BALL.play_condition = _ultra_ball_condition

RARE_CANDY = make_trainer_item(
    name="Rare Candy",
    text="Choose 1 of your Basic Pokemon in play. If you have a Stage 2 card in your hand that evolves from that Pokemon, put that card onto the Basic Pokemon to evolve it, skipping the Stage 1.",
    rarity="uncommon",
    resolve=_rare_candy_effect,
)
RARE_CANDY.play_condition = _rare_candy_condition

SWITCH = make_trainer_item(
    name="Switch",
    text="Switch your Active Pokemon with 1 of your Benched Pokemon.",
    rarity="common",
    resolve=_switch_effect,
)

POTION = make_trainer_item(
    name="Potion",
    text="Heal 30 damage from 1 of your Pokemon.",
    rarity="common",
    resolve=_potion_effect,
)

SUPER_ROD = make_trainer_item(
    name="Super Rod",
    text="Choose up to 3 in any combination of Pokemon and basic Energy cards from your discard pile and shuffle them into your deck.",
    rarity="uncommon",
    resolve=_super_rod_effect,
)

BOSS_ORDERS = make_trainer_supporter(
    name="Boss's Orders",
    text="Switch in 1 of your opponent's Benched Pokemon to the Active Spot.",
    rarity="uncommon",
    resolve=_boss_orders_effect,
)

PROFESSOR_RESEARCH = make_trainer_supporter(
    name="Professor's Research",
    text="Discard your hand and draw 7 cards.",
    rarity="uncommon",
    resolve=_professors_research_effect,
)

IONO = make_trainer_supporter(
    name="Iono",
    text="Each player shuffles their hand into their deck. Then, each player draws a card for each of their remaining Prize cards.",
    rarity="uncommon",
    resolve=_iono_effect,
)

JUDGE = make_trainer_supporter(
    name="Judge",
    text="Each player shuffles their hand into their deck and draws 4 cards.",
    rarity="uncommon",
    resolve=_judge_effect,
)

ARTAZON = make_trainer_stadium(
    name="Artazon",
    text="Once during each player's turn, that player may search their deck for a Basic Pokemon that doesn't have a Rule Box and put it onto their Bench. Then, that player shuffles their deck.",
    rarity="uncommon",
)

def _artazon_condition(state, player_id):
    bench = state.zones.get(f"bench_{player_id}")
    return "Your Bench is full." if bench is not None and len(bench.objects) >= 5 else None


def _artazon_effect(state, player_id) -> list[Event]:
    """Search your deck for a Basic Pokemon that doesn't have a Rule Box and put it
    onto your Bench. Then, shuffle your deck.

    The player chooses one, listed once per name, or none; the card's own
    pick, a bot's answer, is Nest Ball's.
    """
    library = state.zones[f"library_{player_id}"]
    basics = _one_per_name(
        obj for obj in _with_card(state, library.objects)
        if _is_pokemon(obj) and obj.card_def.evolution_stage == "Basic"
        and not obj.card_def.is_ex and not obj.card_def.rule_box
    )
    return open_choice(
        state, PokemonChoice.ARTAZON, player_id, "Choose a Basic Pokémon to put on your Bench.",
        [(obj.id, obj.name) for obj in basics], pick=(0, 1), default=_basic_pick(state, player_id, basics),
        resolve=lambda ids, st: _nest_ball_resolve(player_id, ids, st), source="Artazon",
    )


# A Stadium's use (PKM_USE_STADIUM): ``effect_fn(state, player_id)`` and
# ``condition(state, player_id)``, once during each player's turn.
ARTAZON.ability = {
    "name": "Artazon", "ability_type": "Stadium", "text": ARTAZON.text,
    "effect_fn": _artazon_effect, "condition": _artazon_condition,
}

CHOICE_BELT = make_pokemon_tool(
    name="Choice Belt",
    text="The attacks of the Pokemon this card is attached to do 30 more damage to your opponent's Active Pokemon ex.",
    rarity="uncommon",
)


def _choice_belt_bonus(attacker, defender, state) -> int:
    """30 more damage to the opponent's Active Pokemon ex, before Weakness and Resistance."""
    against_active_ex = (defender.zone == ZoneType.ACTIVE_SPOT and defender.controller != attacker.controller
                         and defender.card_def is not None and defender.card_def.is_ex)
    return 30 if against_active_ex else 0


CHOICE_BELT.damage_bonus = _choice_belt_bonus  # read by PokemonCombatManager.calculate_damage

# =============================================================================
# ENERGY CARDS
# =============================================================================

FIRE_ENERGY = make_basic_energy("Fire Energy", PokemonType.FIRE.value)
WATER_ENERGY = make_basic_energy("Water Energy", PokemonType.WATER.value)
GRASS_ENERGY = make_basic_energy("Grass Energy", PokemonType.GRASS.value)
LIGHTNING_ENERGY = make_basic_energy("Lightning Energy", PokemonType.LIGHTNING.value)
PSYCHIC_ENERGY = make_basic_energy("Psychic Energy", PokemonType.PSYCHIC.value)
FIGHTING_ENERGY = make_basic_energy("Fighting Energy", PokemonType.FIGHTING.value)
DARKNESS_ENERGY = make_basic_energy("Darkness Energy", PokemonType.DARKNESS.value)
METAL_ENERGY = make_basic_energy("Metal Energy", PokemonType.METAL.value)

# =============================================================================
# CARD REGISTRY
# =============================================================================

SV_STARTER_CARDS = {
    # Fire
    "Charmander": CHARMANDER,
    "Charmeleon": CHARMELEON,
    "Charizard ex": CHARIZARD_EX,
    "Growlithe": GROWLITHE,
    "Arcanine": ARCANINE,
    # Water
    "Squirtle": SQUIRTLE,
    "Wartortle": WARTORTLE,
    "Blastoise ex": BLASTOISE_EX,
    "Lapras": LAPRAS,
    # Grass
    "Bulbasaur": BULBASAUR,
    "Ivysaur": IVYSAUR,
    "Venusaur ex": VENUSAUR_EX,
    # Lightning
    "Pikachu": PIKACHU,
    "Raichu": RAICHU,
    # Psychic
    "Ralts": RALTS,
    "Kirlia": KIRLIA,
    "Gardevoir ex": GARDEVOIR_EX,
    # Fighting
    "Riolu": RIOLU,
    "Lucario": LUCARIO,
    # Colorless
    "Pidgey": PIDGEY,
    "Pidgeot ex": PIDGEOT_EX,
    # Trainers
    "Nest Ball": NEST_BALL,
    "Ultra Ball": ULTRA_BALL,
    "Rare Candy": RARE_CANDY,
    "Switch": SWITCH,
    "Potion": POTION,
    "Super Rod": SUPER_ROD,
    "Boss's Orders": BOSS_ORDERS,
    "Professor's Research": PROFESSOR_RESEARCH,
    "Iono": IONO,
    "Judge": JUDGE,
    "Artazon": ARTAZON,
    "Choice Belt": CHOICE_BELT,
    # Energy
    "Fire Energy": FIRE_ENERGY,
    "Water Energy": WATER_ENERGY,
    "Grass Energy": GRASS_ENERGY,
    "Lightning Energy": LIGHTNING_ENERGY,
    "Psychic Energy": PSYCHIC_ENERGY,
    "Fighting Energy": FIGHTING_ENERGY,
    "Darkness Energy": DARKNESS_ENERGY,
    "Metal Energy": METAL_ENERGY,
}

# Pre-built decks for testing
def make_fire_deck() -> list:
    """60-card Fire deck."""
    deck = []
    # Pokemon (16)
    deck.extend([CHARMANDER] * 4)
    deck.extend([CHARMELEON] * 3)
    deck.extend([CHARIZARD_EX] * 2)
    deck.extend([GROWLITHE] * 3)
    deck.extend([ARCANINE] * 2)
    deck.extend([PIDGEY] * 2)
    # Trainers (22)
    deck.extend([NEST_BALL] * 4)
    deck.extend([ULTRA_BALL] * 2)
    deck.extend([RARE_CANDY] * 2)
    deck.extend([SWITCH] * 2)
    deck.extend([POTION] * 2)
    deck.extend([SUPER_ROD] * 1)
    deck.extend([PROFESSOR_RESEARCH] * 3)
    deck.extend([IONO] * 2)
    deck.extend([BOSS_ORDERS] * 2)
    deck.extend([JUDGE] * 2)
    # Energy (22)
    deck.extend([FIRE_ENERGY] * 22)
    return deck  # 60 cards


def make_water_deck() -> list:
    """60-card Water deck."""
    deck = []
    # Pokemon (16)
    deck.extend([SQUIRTLE] * 4)
    deck.extend([WARTORTLE] * 3)
    deck.extend([BLASTOISE_EX] * 2)
    deck.extend([LAPRAS] * 3)
    deck.extend([PIDGEY] * 2)
    deck.extend([RIOLU] * 2)
    # Trainers (22)
    deck.extend([NEST_BALL] * 4)
    deck.extend([ULTRA_BALL] * 2)
    deck.extend([RARE_CANDY] * 2)
    deck.extend([SWITCH] * 2)
    deck.extend([POTION] * 2)
    deck.extend([SUPER_ROD] * 1)
    deck.extend([PROFESSOR_RESEARCH] * 3)
    deck.extend([IONO] * 2)
    deck.extend([BOSS_ORDERS] * 2)
    deck.extend([JUDGE] * 2)
    # Energy (22)
    deck.extend([WATER_ENERGY] * 22)
    return deck  # 60 cards
