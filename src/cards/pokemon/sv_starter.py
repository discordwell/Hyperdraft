"""
Pokemon TCG Starter Set — Scarlet & Violet Era

Hand-curated set of real SV-era cards for engine testing.
Includes a mix of types, evolution lines, trainers, and energy
sufficient for 2 playable 30-card decks.
"""

import copy

from src.engine.game import (
    make_pokemon, make_trainer_item, make_trainer_supporter,
    make_trainer_stadium, make_pokemon_tool, make_basic_energy,
)
from src.engine.turn_state import _get_rng
from src.engine.types import PokemonType, Event, EventType, ZoneType, CardType


# =============================================================================
# TRAINER CARD EFFECTS
# =============================================================================

def _choose_ai_bench_switch_target(state, player_id, candidates):
    """Use the active Pokemon AI's promotion heuristic for Switch targets."""
    game = getattr(state, '_game', None)
    turn_manager = getattr(game, 'turn_manager', None) if game else None
    ai_handler = getattr(turn_manager, 'pokemon_ai_handler', None)
    ai_players = getattr(turn_manager, 'ai_players', set())
    if not ai_handler or player_id not in ai_players:
        return None

    chooser = getattr(ai_handler, 'choose_promote', None)
    if not chooser:
        return None
    chosen = chooser(player_id, state)
    return chosen if chosen in candidates else None


def _choose_ai_boss_orders_target(state, player_id, candidates):
    """Let AI profiles select a Boss's Orders target when resolving the card."""
    game = getattr(state, '_game', None)
    turn_manager = getattr(game, 'turn_manager', None) if game else None
    ai_handler = getattr(turn_manager, 'pokemon_ai_handler', None)
    ai_players = getattr(turn_manager, 'ai_players', set())
    if not ai_handler or player_id not in ai_players:
        return None

    chooser = getattr(ai_handler, 'choose_boss_target', None)
    if not chooser:
        return None
    chosen = chooser(player_id, state, candidates)
    return chosen if chosen in candidates else None


def _choose_ai_potion_target(state, player_id, candidates):
    """Let AI profiles choose the highest-leverage Potion target."""
    game = getattr(state, '_game', None)
    turn_manager = getattr(game, 'turn_manager', None) if game else None
    ai_handler = getattr(turn_manager, 'pokemon_ai_handler', None)
    ai_players = getattr(turn_manager, 'ai_players', set())
    if not ai_handler or player_id not in ai_players:
        return None

    chooser = getattr(ai_handler, 'choose_potion_target', None)
    if not chooser:
        return None
    chosen = chooser(player_id, state, candidates)
    return chosen if chosen in candidates else None


def _choose_ai_nest_ball_target(state, player_id, candidates):
    """Let AI profiles pick setup-critical Basic Pokemon for Nest Ball."""
    game = getattr(state, '_game', None)
    turn_manager = getattr(game, 'turn_manager', None) if game else None
    ai_handler = getattr(turn_manager, 'pokemon_ai_handler', None)
    ai_players = getattr(turn_manager, 'ai_players', set())
    if not ai_handler or player_id not in ai_players:
        return None

    chooser = getattr(ai_handler, 'choose_nest_ball_target', None)
    if not chooser:
        return None
    chosen = chooser(player_id, state, candidates)
    return chosen if chosen in candidates else None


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
    """Search your deck for a Basic Pokemon and put it onto your Bench."""
    player_id = event.payload.get('player')
    if not player_id:
        return []
    bench_key = f"bench_{player_id}"
    bench = state.zones.get(bench_key)
    if not bench or len(bench.objects) >= 5:
        return []
    library_key = f"library_{player_id}"
    library = state.zones.get(library_key)
    if not library:
        return []
    basic_candidates = []
    for card_id in library.objects:
        obj = state.objects.get(card_id)
        if not obj or not obj.card_def:
            continue
        if CardType.POKEMON not in obj.characteristics.types:
            continue
        if obj.card_def.evolution_stage == "Basic":
            basic_candidates.append(card_id)

    ai_target = _choose_ai_nest_ball_target(state, player_id, basic_candidates)
    # iter2 fix (pilot B "3-of-3 Nest Balls fetched non-Aurelet"):
    # check hand for any Stage 1/2 evolution and bias toward its Basic base.
    # Pure HP scoring over-prefers high-HP Basics (Reckoner 80 > Aurelet 60)
    # when the deck's S2 win condition needs the lower-HP evolution starter.
    hand_key = f"hand_{player_id}"
    hand_zone = state.zones.get(hand_key)
    evolution_bases_in_hand = set()
    if hand_zone:
        for hid in hand_zone.objects:
            h = state.objects.get(hid)
            if h and h.card_def and getattr(h.card_def, 'evolves_from', None):
                evolution_bases_in_hand.add(h.card_def.evolves_from)
    # Non-AI fallback: find highest-scoring Basic Pokemon in deck (HP + evo bonus).
    best_id = ai_target
    best_score = -1
    for card_id in basic_candidates:
        if ai_target:
            break
        obj = state.objects.get(card_id)
        score = obj.card_def.hp or 0
        if obj.name in evolution_bases_in_hand:
            score += 50  # iter2: evolution-chain starter beats raw HP
        if score > best_score:
            best_score = score
            best_id = card_id
    if not best_id:
        return []
    # Move to bench
    library.objects.remove(best_id)
    bench.objects.append(best_id)
    obj = state.objects.get(best_id)
    if obj:
        obj.zone = ZoneType.BENCH
        obj.state.damage_counters = 0
        obj.state.turns_in_play = 0
        obj.state.evolved_this_turn = False
        obj.state.status_conditions = set()
    # Shuffle deck
    _get_rng(state).shuffle(library.objects)
    return [Event(
        type=EventType.PKM_PLAY_BASIC,
        payload={'player': player_id, 'pokemon_id': best_id, 'pokemon_name': obj.name if obj else '?'},
    )]


def _ultra_ball_effect(event, state):
    """Discard 2 cards from your hand. Search your deck for a Pokemon and put it into your hand."""
    player_id = event.payload.get('player')
    if not player_id:
        return []
    hand_key = f"hand_{player_id}"
    hand = state.zones.get(hand_key)
    graveyard_key = f"graveyard_{player_id}"
    graveyard = state.zones.get(graveyard_key)
    if not hand or len(hand.objects) < 2:
        return []
    has_rare_candy_stage2 = False
    for card_id in hand.objects:
        obj = state.objects.get(card_id)
        if obj and obj.name == "Rare Candy":
            has_rare_candy_stage2 = any(
                state.objects.get(other_id)
                and state.objects[other_id].card_def
                and state.objects[other_id].card_def.evolution_stage == "Stage 2"
                for other_id in hand.objects
            )
            break

    # Discard 2 cards, preserving assembled Rare Candy + Stage 2 lines.
    # iter1 fix (pilots A+B): rank Energy as LEAST discardable, not most.
    # Energy is curve-critical and getting it back is expensive; prefer to
    # discard duplicate trainers / spent supporters first.
    discard_candidates = []
    bench_key = f"bench_{player_id}"
    bench_zone = state.zones.get(bench_key)
    bench_count = len(bench_zone.objects) if bench_zone else 0
    pokemon_names_on_board = set()
    for zone_key in (f"active_spot_{player_id}", bench_key):
        z = state.zones.get(zone_key)
        if not z:
            continue
        for pid in z.objects:
            p = state.objects.get(pid)
            if p:
                pokemon_names_on_board.add(p.name)
    for card_id in hand.objects:
        obj = state.objects.get(card_id)
        if not obj:
            continue
        # Score: lower = more discardable
        types = obj.characteristics.types if obj.characteristics else set()
        if CardType.ENERGY in types:
            score = 95  # Energy = LAST resort (was 10 — iter1 regression)
        elif CardType.POKEMON in types:
            # Duplicate of a Pokemon already on board → safe to discard
            if obj.name in pokemon_names_on_board:
                score = 20
            else:
                score = (obj.card_def.hp or 0) if obj.card_def else 50
        else:
            score = 40  # Trainers in general — discard before energy
        if has_rare_candy_stage2 and obj.name == "Rare Candy":
            score += 90
        if (has_rare_candy_stage2 and obj.card_def
                and obj.card_def.evolution_stage == "Stage 2"):
            score += 90
        discard_candidates.append((card_id, score))
    discard_candidates.sort(key=lambda x: x[1])
    discarded = 0
    for card_id, _ in discard_candidates:
        if discarded >= 2:
            break
        if card_id in hand.objects:
            hand.objects.remove(card_id)
            obj = state.objects.get(card_id)
            if obj:
                if graveyard:
                    graveyard.objects.append(card_id)
                obj.zone = ZoneType.GRAVEYARD
            discarded += 1
    if discarded < 2:
        return []
    # Search deck for best Pokemon
    library_key = f"library_{player_id}"
    library = state.zones.get(library_key)
    if not library:
        return []
    # iter1 fix (pilot A): when bench is empty, prefer a Basic — fetching
    # a Stage 2 ex with nothing to bench leaves the win condition stranded.
    # iter2 fix (pilot B): -200 was insufficient (Aurelia ex 280 + ex 100 +
    # S2 50 = 230 > Aurelet 60). Promote to HARD FILTER: skip non-Basics
    # entirely when bench is empty.
    need_basic_for_bench = bench_count == 0
    best_id = None
    best_score = -1
    for card_id in library.objects:
        obj = state.objects.get(card_id)
        if not obj or not obj.card_def:
            continue
        if CardType.POKEMON not in (obj.characteristics.types if obj.characteristics else set()):
            continue
        is_basic = obj.card_def.evolution_stage == 'Basic'
        if need_basic_for_bench and not is_basic:
            continue  # iter2 hard filter: don't even consider non-Basics
        score = obj.card_def.hp or 0
        if obj.card_def.is_ex:
            score += 100  # Prioritize ex Pokemon
        if obj.card_def.evolution_stage in ('Stage 1', 'Stage 2'):
            score += 50  # Evolutions are high value search targets
        if score > best_score:
            best_score = score
            best_id = card_id
    if not best_id:
        # Discard cost is already paid; surface the whiff so pilots can tell
        # "no Basic in deck" apart from "AI declined to pick".
        return [Event(
            type=EventType.PKM_REVEAL,
            payload={'result': 'ultra_ball_no_basic_in_deck', 'player': player_id},
        )]
    library.objects.remove(best_id)
    hand.objects.append(best_id)
    obj = state.objects.get(best_id)
    if obj:
        obj.zone = ZoneType.HAND
    _get_rng(state).shuffle(library.objects)
    return []


def rare_candy_pairs(state, player_id) -> list[tuple[str, str]]:
    """The (Basic id, Stage 2 id) pairs Rare Candy can evolve for ``player_id``.

    A Basic of the seat's in play that has been in play a turn and has not
    evolved this turn, with a Stage 2 in the seat's hand whose Stage 1, found
    as an object in the game by name, evolves from that Basic.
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
    """Evolve a Basic Pokemon directly into a matching Stage 2 from hand."""
    player_id = event.payload.get('player')
    if not player_id:
        return []

    game = getattr(state, '_game', None)
    turn_mgr = getattr(game, 'turn_manager', None)
    pkm_turn_state = getattr(turn_mgr, 'pkm_turn_state', None)
    if pkm_turn_state and pkm_turn_state.in_opening_turns():
        return []

    hand_key = f"hand_{player_id}"
    hand = state.zones.get(hand_key)
    if not hand:
        return []

    pairs = rare_candy_pairs(state, player_id)
    if not pairs:
        # Card is still consumed (Pokemon TCG rule: playing commits it),
        # but emit a public marker so pilots see the whiff.
        return [Event(
            type=EventType.PKM_REVEAL,
            payload={'result': 'rare_candy_no_target', 'player': player_id},
        )]

    best_pair = None
    best_score = -1
    for basic_id, stage2_id in pairs:
        basic, stage2 = state.objects[basic_id], state.objects[stage2_id]
        attack_damage = max(
            (attack.get('damage', 0) for attack in (stage2.card_def.attacks or [])),
            default=0,
        )
        score = (stage2.card_def.hp or 0) + attack_damage
        if stage2.card_def.is_ex:
            score += 100
        if score > best_score:
            best_score = score
            best_pair = (basic, stage2)

    basic, stage2 = best_pair
    if stage2.id in hand.objects:
        hand.objects.remove(stage2.id)

    old_name = basic.name
    basic.name = stage2.name
    basic.card_def = stage2.card_def
    basic.characteristics = copy.deepcopy(stage2.card_def.characteristics)
    basic.state.evolution_stage_num += 2
    basic.state.evolved_from_id = stage2.id
    basic.state.evolved_this_turn = True
    basic.state.status_conditions = set()

    if stage2.id in state.objects:
        del state.objects[stage2.id]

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

    Phase 4 migration: caster picks the bench Pokemon to promote via
    PendingChoice. Heuristic preserves the v1 pick (AI handler's
    ``choose_promote`` if registered; otherwise highest-HP-plus-energy).
    """
    player_id = event.payload.get('player')
    if not player_id:
        return []
    active_key = f"active_spot_{player_id}"
    bench_key = f"bench_{player_id}"
    active_zone = state.zones.get(active_key)
    bench_zone = state.zones.get(bench_key)
    if not active_zone or not active_zone.objects or not bench_zone or not bench_zone.objects:
        return []

    best_bench_id = _choose_ai_bench_switch_target(
        state, player_id, list(bench_zone.objects))

    # Non-AI fallback: pick highest HP plus most attached energy.
    if not best_bench_id:
        best_score = -999
        for pkm_id in bench_zone.objects:
            pkm = state.objects.get(pkm_id)
            if not pkm:
                continue
            score = 0
            if pkm.card_def:
                score += (pkm.card_def.hp or 0) / 10.0
                energy_count = len(getattr(pkm.state, 'attached_energy', []))
                score += energy_count * 5
            if score > best_score:
                best_score = score
                best_bench_id = pkm_id

    if not best_bench_id:
        return []

    from src.engine.pending_choice_helpers import create_choice_and_resolve

    options: list[dict] = []
    for pkm_id in bench_zone.objects:
        pkm = state.objects.get(pkm_id)
        if not pkm or not pkm.card_def:
            continue
        max_hp = pkm.card_def.hp or 0
        current_hp = max_hp - (pkm.state.damage_counters * 10)
        ptype = pkm.card_def.pokemon_type or '?'
        attached = len(getattr(pkm.state, 'attached_energy', []))
        options.append({
            "id": pkm_id,
            "label": pkm.name or pkm.card_def.name or pkm_id,
            "description": f"HP {current_hp}/{max_hp} · {attached} Energy · Type {ptype}",
        })
    if not options:
        return []
    if best_bench_id not in {o["id"] for o in options}:
        best_bench_id = options[0]["id"]

    def _resolve_handler(choice, selected, st):
        target_id = selected[0] if selected else best_bench_id
        if isinstance(target_id, dict):
            target_id = target_id.get("id", best_bench_id)
        return _switch_resolve(player_id, target_id, st)

    return create_choice_and_resolve(
        state,
        choice_type="target",
        player_id=player_id,
        prompt="Switch your Active Pokemon with which Benched Pokemon?",
        options=options,
        source_id="Switch",
        min_choices=1,
        max_choices=1,
        handler=_resolve_handler,
        heuristic_pick=[best_bench_id],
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

    Phase 4 migration: caster picks the opp bench Pokemon to drag out via
    PendingChoice. Heuristic preserves the v1 pick (AI handler's
    ``choose_boss_target`` if registered; otherwise weakest body).
    """
    player_id = event.payload.get('player')
    if not player_id:
        return []
    # Find opponent
    opp_id = None
    for pid in state.players:
        if pid != player_id:
            opp_id = pid
            break
    if not opp_id:
        return []
    active_key = f"active_spot_{opp_id}"
    bench_key = f"bench_{opp_id}"
    active_zone = state.zones.get(active_key)
    bench_zone = state.zones.get(bench_key)
    if not active_zone or not active_zone.objects or not bench_zone or not bench_zone.objects:
        return []
    # AI profiles can prefer a high-prize or game-winning target; deterministic
    # fallback remains the weakest bench Pokemon.
    chosen_id = _choose_ai_boss_orders_target(state, player_id, list(bench_zone.objects))
    worst_id = None
    worst_hp = 9999
    for pkm_id in bench_zone.objects:
        pkm = state.objects.get(pkm_id)
        if pkm and pkm.card_def:
            hp = (pkm.card_def.hp or 0) - (pkm.state.damage_counters * 10)
            if hp < worst_hp:
                worst_hp = hp
                worst_id = pkm_id
    if not chosen_id:
        chosen_id = worst_id or bench_zone.objects[0]

    from src.engine.pending_choice_helpers import create_choice_and_resolve

    options: list[dict] = []
    for pkm_id in bench_zone.objects:
        pkm = state.objects.get(pkm_id)
        if not pkm or not pkm.card_def:
            continue
        max_hp = pkm.card_def.hp or 0
        current_hp = max_hp - (pkm.state.damage_counters * 10)
        ptype = pkm.card_def.pokemon_type or '?'
        options.append({
            "id": pkm_id,
            "label": pkm.name or pkm.card_def.name or pkm_id,
            "description": f"HP {current_hp}/{max_hp} · Type {ptype}",
        })
    if not options:
        return []
    if chosen_id not in {o["id"] for o in options}:
        chosen_id = options[0]["id"]

    def _resolve_handler(choice, selected, st):
        target_id = selected[0] if selected else chosen_id
        if isinstance(target_id, dict):
            target_id = target_id.get("id", chosen_id)
        return _boss_orders_resolve(opp_id, target_id, st)

    return create_choice_and_resolve(
        state,
        choice_type="target",
        player_id=player_id,
        prompt="Drag which of your opponent's Benched Pokemon out to Active?",
        options=options,
        source_id="Boss's Orders",
        min_choices=1,
        max_choices=1,
        handler=_resolve_handler,
        heuristic_pick=[chosen_id],
    )


def _super_rod_effect(event, state):
    """Choose up to 3 Pokemon/Energy from discard and shuffle into deck."""
    player_id = event.payload.get('player')
    if not player_id:
        return []
    grave_key = f"graveyard_{player_id}"
    lib_key = f"library_{player_id}"
    graveyard = state.zones.get(grave_key)
    library = state.zones.get(lib_key)
    if not graveyard or not library or not graveyard.objects:
        return []
    # Pick up to 3 Pokemon or Energy cards
    recovered = 0
    for card_id in list(graveyard.objects):
        if recovered >= 3:
            break
        obj = state.objects.get(card_id)
        if not obj:
            continue
        types = obj.characteristics.types if obj.characteristics else set()
        if CardType.POKEMON in types or CardType.ENERGY in types:
            graveyard.objects.remove(card_id)
            library.objects.append(card_id)
            obj.zone = ZoneType.LIBRARY
            recovered += 1
    if recovered > 0:
        _get_rng(state).shuffle(library.objects)
    return []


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

    Phase 4 migration: caster picks which damaged Pokemon to heal via
    PendingChoice. Heuristic preserves the v1 pick (AI handler's
    ``choose_potion_target`` if registered; otherwise the most-damaged body).
    """
    player_id = event.payload.get('player')
    if not player_id:
        return []
    # Find the most damaged Pokemon
    candidates = []
    best_id = None
    most_damage = 0
    for zone_key, zone in state.zones.items():
        if zone.type in (ZoneType.ACTIVE_SPOT, ZoneType.BENCH) and zone.owner == player_id:
            for pkm_id in zone.objects:
                pkm = state.objects.get(pkm_id)
                if pkm and pkm.state.damage_counters > 0:
                    candidates.append(pkm_id)
                if pkm and pkm.state.damage_counters > most_damage:
                    most_damage = pkm.state.damage_counters
                    best_id = pkm_id
    ai_target = _choose_ai_potion_target(state, player_id, candidates)
    if ai_target:
        best_id = ai_target
    if not best_id or most_damage == 0:
        return []

    from src.engine.pending_choice_helpers import create_choice_and_resolve

    options: list[dict] = []
    for cand_id in candidates:
        pkm = state.objects.get(cand_id)
        if not pkm or not pkm.card_def:
            continue
        max_hp = pkm.card_def.hp or 0
        current_hp = max_hp - (pkm.state.damage_counters * 10)
        ptype = pkm.card_def.pokemon_type or '?'
        options.append({
            "id": cand_id,
            "label": pkm.name or pkm.card_def.name or cand_id,
            "description": f"HP {current_hp}/{max_hp} · Type {ptype}",
        })
    if not options:
        return []
    if best_id not in {o["id"] for o in options}:
        best_id = options[0]["id"]

    def _resolve_handler(choice, selected, st):
        target_id = selected[0] if selected else best_id
        if isinstance(target_id, dict):
            target_id = target_id.get("id", best_id)
        return _potion_resolve(target_id, st)

    return create_choice_and_resolve(
        state,
        choice_type="target",
        player_id=player_id,
        prompt="Heal 30 damage from which of your Pokemon?",
        options=options,
        source_id="Potion",
        min_choices=1,
        max_choices=1,
        handler=_resolve_handler,
        heuristic_pick=[best_id],
    )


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
         "text": "Discard an Energy from this Pokemon."},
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
         "damage": 180, "text": "This attack does 30 more damage for each Prize card your opponent has taken."},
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
         "damage": 120, "text": "This Pokemon also does 30 damage to itself."},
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
         "damage": 280, "text": "Discard 2 Energy from this Pokemon."},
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
         "text": "Your opponent's Active Pokemon is now Asleep."},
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
         "damage": 260, "text": "Heal 30 damage from this Pokemon."},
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
         "text": "Flip a coin. If heads, your opponent's Active Pokemon is now Paralyzed."},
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
         "damage": 140, "text": "Discard all Energy from this Pokemon."},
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
    ability={"name": "Refinement", "text": "Once during your turn, you may discard a card from your hand. If you do, draw 2 cards.", "ability_type": "Ability"},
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
    ability={"name": "Psychic Embrace", "text": "As often as you like during your turn, you may attach a Basic Psychic Energy from your discard pile to 1 of your Psychic Pokemon. If you attached Energy this way, put 2 damage counters on that Pokemon.", "ability_type": "Ability"},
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
         "damage": 50, "text": "This attack also does 30 damage to 1 of your opponent's Benched Pokemon."},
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
)

ARTAZON = make_trainer_stadium(
    name="Artazon",
    text="Once during each player's turn, that player may search their deck for a Basic Pokemon that doesn't have a Rule Box and put it onto their Bench. Then, that player shuffles their deck.",
    rarity="uncommon",
)

CHOICE_BELT = make_pokemon_tool(
    name="Choice Belt",
    text="The attacks of the Pokemon this card is attached to do 30 more damage to your opponent's Active Pokemon ex.",
    rarity="uncommon",
)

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
