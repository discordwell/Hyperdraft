"""
Match Routes

Endpoints for creating and managing game matches.
"""

from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, Request
from pydantic_core import to_jsonable_python
from typing import Any, Callable, Optional
import asyncio
import functools
import os
import random

from ..session import session_manager, GameSession
from ..models import (
    CreateMatchRequest, CreateMatchResponse,
    PlayerActionRequest, ActionResultResponse,
    GameStateResponse,
    SubmitChoiceRequest, ChoiceResultResponse,
    ReplayResponse,
)
from .. import agents, bot_room, replay_archive, ultra_telemetry
from ..quiet import touched
from ..modes.base import broadcast_state

# Deck imports
from src.decks import ALL_DECKS, get_random_deck, load_deck

router = APIRouter(prefix="/match", tags=["match"], dependencies=[Depends(touched)])

_CARD_REF_SEP = "::"


def _parse_card_ref(ref: str) -> tuple[Optional[str], str]:
    """
    Parse a card reference.

    Accepted:
    - "Card Name" -> (None, "Card Name")  (defaults to MTG domain)
    - "TMH::Chrono-Berserker" -> ("TMH", "Chrono-Berserker")
    """
    raw = (ref or "").strip()
    if _CARD_REF_SEP in raw:
        domain, name = raw.split(_CARD_REF_SEP, 1)
        domain = domain.strip() or None
        name = name.strip()
        return domain, name
    return None, raw


@router.get("/decks")
async def list_decks() -> dict:
    """
    List all available decks (standard + netdecks).

    Returns deck IDs, names, archetypes, and colors.
    """
    decks = []
    for deck_id, deck in ALL_DECKS.items():
        decks.append({
            "id": deck_id,
            "name": deck.name,
            "archetype": deck.archetype,
            "colors": deck.colors,
            "description": deck.description,
            "mainboard_count": deck.mainboard_count,
            "sideboard_count": deck.sideboard_count,
            "source": deck.source,
            "is_netdeck": deck_id.endswith("_netdeck"),
        })
    return {"decks": decks, "total": len(decks)}


def get_deck_cards(deck_id: str = None) -> list:
    """
    Get cards for a deck by ID or random if no ID provided.

    Returns list of CardDefinition objects ready for gameplay.
    """
    if deck_id and deck_id in ALL_DECKS:
        deck = ALL_DECKS[deck_id]
    else:
        deck = get_random_deck()

    from src.cards import ALL_CARDS

    # `load_deck` can resolve custom-card domains via set_registry when deck entries
    # specify `DeckEntry.domain`. For MTG cards, use the canonical ALL_CARDS registry.
    return load_deck(ALL_CARDS, deck)


def bot_match_rng(session: GameSession) -> random.Random:
    """The generator a bot-against-bot match draws its decks and heroes from.

    Seeded by ``"decks:<seed>"`` when the game's ``state.rng_seed`` is set (a
    string seed is hashed with SHA-512, so ``PYTHONHASHSEED`` does not move
    it), else by one ``getrandbits(64)`` from the global ``random``, so a
    caller that seeds only the global stream still replays. It never builds
    or draws on the game's own generator (``_get_rng``): the game's stream is
    not spent on decks. A match with a person draws from the global
    ``random``, as before.
    """
    seed = session.game.state.rng_seed
    return random.Random(f"decks:{seed}" if seed is not None else random.getrandbits(64))


def lazy_bot_match_rng(session: GameSession) -> Callable[[], random.Random]:
    """``bot_match_rng(session)``, made at the first call and kept: a match
    that draws nothing takes nothing from the global ``random``."""
    return functools.cache(lambda: bot_match_rng(session))


def draw_deck_keys(rng: Callable[[], random.Random], keys, first: Optional[str] = None,
                   second: Optional[str] = None) -> tuple[str, str]:
    """Two seats' deck keys from ``keys``: ``first`` and ``second`` where they
    name one, else keys drawn from ``rng()``, a drawn second key unlike the
    first while ``keys`` holds another."""
    keys = list(keys)
    first = first if first in keys else rng().choice(keys)
    second = second if second in keys else rng().choice([k for k in keys if k != first] or keys)
    return first, second


def _bot_mtg_deck(deck_id: Optional[str], card_names: list[str], rng: Callable[[], random.Random],
                  avoid: Optional[str] = None) -> tuple[Optional[str], list]:
    """A bot's Magic deck read from the request as a person's is: a served
    deck by id (an id that names none draws one), else the named cards, else
    a served deck drawn from ``rng()``, not ``avoid`` while another remains.
    Returns the served deck's id (None for named cards) and the cards."""
    if card_names and not deck_id:
        return None, get_cards_by_names(card_names)
    if deck_id in ALL_DECKS:
        key = deck_id
    else:
        key = rng().choice([k for k in ALL_DECKS if k != avoid] or list(ALL_DECKS))
    from src.cards import ALL_CARDS
    return key, load_deck(ALL_CARDS, ALL_DECKS[key])


def _by_seat(request: CreateMatchRequest, human_id: str, ai_id: Optional[str], ai2_id: Optional[str],
             person_pick: Any, bot_pick: Any) -> dict[str, Any]:
    """Each seat's pick: the person's to the person and the bot's to the bot.
    With no person (``bot_vs_bot``) the person's pick goes to the first bot
    and the bot's to the second, so nothing is dealt to the empty seat."""
    if request.mode == "bot_vs_bot":
        return {ai_id: person_pick, ai2_id: bot_pick}
    picks = {human_id: person_pick}
    if ai_id:
        picks[ai_id] = bot_pick
    return picks


def get_cards_by_names(card_names: list[str]) -> list:
    """
    Get cards by a list of card names.

    Returns list of CardDefinition objects.
    """
    from src.cards import ALL_CARDS
    from src.cards.set_registry import get_cards_in_set, get_sets_for_card

    cards = []
    for ref in card_names:
        domain, name = _parse_card_ref(ref)
        if not name:
            continue

        card_def = None
        if domain and domain.upper() != "MTG":
            domain_cards = get_cards_in_set(domain)
            card_def = domain_cards.get(name) if domain_cards else None
        else:
            card_def = ALL_CARDS.get(name)

        # Unqualified fallback: if the card isn't in MTG, allow an unambiguous
        # lookup by set code (covers many custom-only names without requiring a domain).
        if card_def is None and not domain:
            set_codes = get_sets_for_card(name)
            if len(set_codes) == 1:
                domain_cards = get_cards_in_set(set_codes[0])
                card_def = domain_cards.get(name) if domain_cards else None

        if card_def:
            cards.append(card_def)
    return cards


@router.get("/ygo-decks")
async def list_ygo_decks() -> dict:
    """List available Yu-Gi-Oh! decks."""
    from src.cards.yugioh.decks import YGO_DECKS
    return {"decks": [
        {"id": deck_id, "name": deck.name, "archetype": deck.archetype,
         "description": deck.description, "is_optimized": deck.optimized}
        for deck_id, deck in YGO_DECKS.items()
    ]}


def _is_internal_request(request: Request) -> bool:
    """Return True if the request originated inside the container/host.

    Container-internal Ultra agents poll over 127.0.0.1, so localhost
    matches the production path. A shared-secret backdoor via
    ``X-Internal-Auth`` lets external orchestrators opt in if
    HYPERDRAFT_INTERNAL_SECRET is configured.
    """
    import hmac as _hmac

    client = request.client
    if client is not None and client.host in ("127.0.0.1", "::1", "localhost"):
        return True
    expected = os.environ.get("HYPERDRAFT_INTERNAL_SECRET", "").strip()
    if expected:
        provided = request.headers.get("x-internal-auth", "").strip()
        if provided and _hmac.compare_digest(provided, expected):
            return True
    return False


@router.get("/ultra-pending")
async def list_ultra_pending(request: Request) -> dict:
    """List matches awaiting an ultra-AI move from an external agent.

    Returns matches where:
      - the AI seat's difficulty is "ultra"
      - the AI is the current active player (i.e. it's the AI's turn)
      - the match is still active (not finished)
      - the session is registered with the active session manager

    Auth: localhost-only by default (container-internal agents poll over
    127.0.0.1). Set HYPERDRAFT_INTERNAL_SECRET to also accept calls bearing
    a matching ``X-Internal-Auth`` header.
    """
    if not _is_internal_request(request):
        raise HTTPException(status_code=404, detail="Not found")
    return _list_external_ultra_pending()


@router.get("/codex-pending")
async def list_codex_pending(request: Request) -> dict:
    """List pending Ultra matches whose configured external runner is Codex."""
    if not _is_internal_request(request):
        raise HTTPException(status_code=404, detail="Not found")
    return _list_external_ultra_pending(agent_runner="codex")


def _list_external_ultra_pending(agent_runner: Optional[str] = None) -> dict:
    pending: list[dict] = []
    for match_id, session in session_manager.sessions.items():
        try:
            if session.is_finished:
                continue
            if not session.has_ultra_ai:
                continue

            game = session.game
            if game.is_game_over():
                continue

            try:
                active_player = game.get_active_player()
            except Exception:
                active_player = None
            if not active_player:
                continue

            ultra_ids = session.ultra_ai_player_ids
            if active_player not in ultra_ids:
                continue
            ai_player_id = active_player
            resolved_runner = session.external_agent_runner(ai_player_id)
            if agent_runner and resolved_runner != agent_runner:
                continue

            human_player_id = next(
                (pid for pid in session.player_ids if pid in session.human_players),
                None,
            )

            tm = getattr(game, "turn_manager", None)
            turn_number = int(getattr(tm, "turn_number", 0) or 0)

            phase_name: Optional[str] = None
            phase_obj = getattr(tm, "phase", None)
            if phase_obj is not None:
                phase_name = getattr(phase_obj, "name", None) or str(phase_obj)
            if phase_name is None:
                # Mode-specific phase fallbacks (finance/depths/ygo)
                for attr in ("fin_turn_state", "depths_turn_state", "ygo_turn_state"):
                    sub = getattr(tm, attr, None)
                    sub_phase = getattr(sub, "phase", None) if sub is not None else None
                    if sub_phase is not None:
                        phase_name = getattr(sub_phase, "name", None) or str(sub_phase)
                        break

            game_mode = getattr(game.state, "game_mode", None) or "mtg"

            pending.append({
                "match_id": match_id,
                "game_mode": game_mode,
                "ai_player_id": ai_player_id,
                "human_player_id": human_player_id or "",
                "agent_runner": resolved_runner,
                "turn_number": turn_number,
                "phase": phase_name or "",
            })
        except Exception:
            # Defensive: never let one broken session break the listing.
            continue

    return {"pending": pending}


def _resolve_ultra_agent(request: CreateMatchRequest) -> tuple[str, Optional[str]]:
    configured = request.ultra_agent or os.environ.get("HYPERDRAFT_ULTRA_AGENT") or "claude"
    runner = str(configured).strip().lower()
    if runner not in {"claude", "codex"}:
        runner = "claude"
    model = request.ultra_model or os.environ.get("HYPERDRAFT_ULTRA_MODEL")
    return runner, model


@router.post("/create", response_model=CreateMatchResponse)
async def create_match(
    request: CreateMatchRequest,
    background_tasks: BackgroundTasks
) -> CreateMatchResponse:
    """
    Create a new match.

    Returns match_id and player_id for the human player.
    """
    ultra = request.ai_difficulty.value == "ultra"
    if ultra and request.game_mode == "scp" and request.mode in ("human_vs_bot", "bot_vs_bot"):
        raise HTTPException(
            status_code=400,
            detail="SCP has no Ultra opponent. Choose another difficulty.",
        )
    # An Ultra seat is played by an external agent, except in Cats, whose
    # setup plays an Ultra seat with its Hard bot.
    agent_seats = ultra and request.game_mode != "cats"
    if agent_seats:
        agents.refuse_unless_allowed()

    # Create session
    session = await session_manager.create_session(
        mode=request.mode,
        player_name=request.player_name,
        ai_difficulty=request.ai_difficulty.value,
        game_mode=request.game_mode,
    )

    # Always record replay frames on match sessions — needed for the
    # /api/match/:matchId/replay endpoint + post-game archive. Cost is
    # ~2-5 MB per long match in memory, capped at 8000 frames; cleanup
    # happens when session_manager evicts the session or on container
    # restart. The archive (storage/replays/...) is the durable copy.
    session.record_actions_for_replay = True
    session.max_replay_frames = 8000
    session.match_config = request.model_copy(deep=True)

    # Store variant for client display
    if request.variant:
        session.display_variant = request.variant

    # Add players. bot_vs_bot does NOT seat a human — both seats are AI;
    # the supervisor passes a player_name like "Demo Spectator (pokemon)"
    # for display labeling but it shouldn't actually be in the game.
    # Pre-Phase-4 this branch always seated a human first, which made
    # Pokémon / Yu-Gi-Oh / etc. turn managers set up human-vs-AI even
    # for the "watch live" demo. Fix: only seat a human when the mode
    # actually has one.
    if request.mode != "bot_vs_bot":
        human_id = session.add_player(request.player_name, is_ai=False)
    else:
        human_id = ""  # no human seat in bot_vs_bot

    # Add AI player for human vs bot mode
    if request.mode == "human_vs_bot":
        ai_difficulty = request.ai_difficulty.value
        ultra_agent, ultra_model = _resolve_ultra_agent(request)
        if agent_seats:
            ai_name = "Codex Ultra" if ultra_agent == "codex" else "Claude Ultra"
        else:
            ai_name = "AI Opponent"
        ai_id = session.add_player(ai_name, is_ai=True)
        ai2_id = None
        session.ai_profiles_by_player[ai_id] = {
            "brain": "external" if ai_difficulty == "ultra" else "heuristic",
            "difficulty": ai_difficulty,
            "agent_runner": ultra_agent,
            "model": ultra_model,
        }
    elif request.mode == "bot_vs_bot":
        ai_difficulty = request.ai_difficulty.value
        ultra_agent, ultra_model = _resolve_ultra_agent(request)
        if agent_seats:
            label_a = "Codex Ultra A" if ultra_agent == "codex" else "Claude Ultra A"
            label_b = "Codex Ultra B" if ultra_agent == "codex" else "Claude Ultra B"
        else:
            label_a, label_b = "AI 1", "AI 2"
        ai_id = session.add_player(label_a, is_ai=True)
        ai2_id = session.add_player(label_b, is_ai=True)
        for seat in (ai_id, ai2_id):
            session.ai_profiles_by_player[seat] = {
                "brain": "external" if ai_difficulty == "ultra" else "heuristic",
                "difficulty": ai_difficulty,
                "agent_runner": ultra_agent,
                "model": ultra_model,
            }
    else:
        ai_id = None
        ai2_id = None

    # === Variant setup (installs heroes, decks, global modifiers) ===
    if request.variant in {"stormrift", "riftclash", "frierenrift"}:
        if request.variant == "riftclash":
            from src.cards.hearthstone.riftclash import (
                RIFTCLASH_HEROES as variant_heroes,
                RIFTCLASH_HERO_POWERS as variant_hero_powers,
                RIFTCLASH_DECKS as variant_decks,
                install_riftclash_modifiers as install_variant_modifiers,
            )
        elif request.variant == "frierenrift":
            from src.cards.hearthstone.frierenrift import (
                FRIERENRIFT_HEROES as variant_heroes,
                FRIERENRIFT_HERO_POWERS as variant_hero_powers,
                FRIERENRIFT_DECKS as variant_decks,
                install_frierenrift_modifiers as install_variant_modifiers,
            )
        else:
            from src.cards.hearthstone.stormrift import (
                STORMRIFT_HEROES as variant_heroes,
                STORMRIFT_HERO_POWERS as variant_hero_powers,
                STORMRIFT_DECKS as variant_decks,
                install_stormrift_modifiers as install_variant_modifiers,
            )

        default_class = (
            "Pyromancer" if "Pyromancer" in variant_heroes
            else ("Frieren" if "Frieren" in variant_heroes else next(iter(variant_heroes.keys())))
        )
        human_class = request.hero_class if request.hero_class in variant_heroes else default_class
        ai_class = next((klass for klass in variant_heroes.keys() if klass != human_class), human_class)
        class_by_seat = _by_seat(request, human_id, ai_id, ai2_id, human_class, ai_class)

        for pid, hero_class in class_by_seat.items():
            player = session.game.state.players.get(pid)
            if not player:
                continue
            session.game.setup_hearthstone_player(
                player,
                variant_heroes[hero_class],
                variant_hero_powers[hero_class],
            )

        # Add variant decks
        for pid, hero_class in class_by_seat.items():
            session.add_cards_to_deck(pid, list(variant_decks[hero_class]))

        # Install variant global modifiers
        install_variant_modifiers(session.game)

    elif request.game_mode == "minecraft":
        from src.cards.minecraft import MINECRAFT_STARTER_DECKS

        deck_keys = list(MINECRAFT_STARTER_DECKS.keys())
        human_deck_id = request.player_deck_id if request.player_deck_id in MINECRAFT_STARTER_DECKS else "builder"
        ai_deck_id = request.ai_deck_id if request.ai_deck_id in MINECRAFT_STARTER_DECKS else "raider"
        if request.mode == "bot_vs_bot":
            bot_match_rng(session).shuffle(deck_keys)
            human_deck_id, ai_deck_id = deck_keys[0], deck_keys[1]

        for pid in session.player_ids:
            player = session.game.state.players.get(pid)
            if player:
                session.game.setup_minecraft_player(player, [])

        for pid, deck_id in _by_seat(request, human_id, ai_id, ai2_id, human_deck_id, ai_deck_id).items():
            session.add_cards_to_deck(pid, MINECRAFT_STARTER_DECKS[deck_id]())

    elif request.game_mode == "yugioh":
        # Yu-Gi-Oh! mode: a deck id the request leaves out is drawn at random
        # (in a bot-against-bot match from its generator, the second unlike the first).
        from src.cards.yugioh.decks import YGO_DECKS, resolve_deck_key

        if request.mode == "bot_vs_bot":
            key1, key2 = draw_deck_keys(lazy_bot_match_rng(session), YGO_DECKS,
                                        request.player_deck_id, request.ai_deck_id)
        else:
            key1, key2 = resolve_deck_key(request.player_deck_id), resolve_deck_key(request.ai_deck_id)
        p1, p2 = YGO_DECKS[key1], YGO_DECKS[key2]

        if request.mode == "human_vs_bot":
            # Human gets p1 deck, AI gets p2 deck + strategy
            for pid in session.player_ids:
                player = session.game.state.players.get(pid)
                if not player:
                    continue
                if pid == human_id:
                    session.game.setup_yugioh_player(player, p1.main, p1.extra)
                elif ai_id and pid == ai_id:
                    session.game.setup_yugioh_player(player, p2.main, p2.extra)
            if ai_id:
                session.ai_profiles_by_player[ai_id]["ygo_strategy"] = p2.strategy

        elif request.mode == "bot_vs_bot":
            # Bot 1 gets p1 deck, Bot 2 gets p2 deck, each with its deck's strategy
            for pid, deck in zip(session.player_ids, (p1, p2)):
                player = session.game.state.players.get(pid)
                if player:
                    session.game.setup_yugioh_player(player, deck.main, deck.extra)
                    session.ai_profiles_by_player[pid]["ygo_strategy"] = deck.strategy

        else:
            # Fallback: set up all players with p1 deck
            for pid in session.player_ids:
                player = session.game.state.players.get(pid)
                if player:
                    session.game.setup_yugioh_player(player, p1.main, p1.extra)

    elif request.game_mode == "pokemon":
        # Pokemon TCG mode - use built-in starter decks
        from src.cards.pokemon.sv_starter import make_fire_deck, make_water_deck

        deck_options = [make_fire_deck, make_water_deck]
        (bot_match_rng(session) if request.mode == "bot_vs_bot" else random).shuffle(deck_options)

        human_deck = deck_options[0]()
        ai_deck_cards = deck_options[1]()

        # Setup Pokemon players (sets life=0, prizes_remaining=6)
        for pid in session.player_ids:
            player = session.game.state.players.get(pid)
            if player:
                session.game.setup_pokemon_player(player, [])

        for pid, deck in _by_seat(request, human_id, ai_id, ai2_id, human_deck, ai_deck_cards).items():
            session.add_cards_to_deck(pid, deck)

    elif request.game_mode == "hearthstone":
        # Hearthstone matches need heroes + hero powers + 30-card class decks.
        from src.cards.hearthstone.heroes import HEROES
        from src.cards.hearthstone.hero_powers import HERO_POWERS
        from src.cards.hearthstone.decks import get_deck_for_hero

        hero_classes = [
            "Mage", "Warrior", "Hunter", "Paladin",
            "Priest", "Rogue", "Shaman", "Warlock", "Druid",
        ]
        (bot_match_rng(session) if request.mode == "bot_vs_bot" else random).shuffle(hero_classes)

        hero_class_by_player: dict[str, str] = {}
        for idx, pid in enumerate(session.player_ids):
            hero_class_by_player[pid] = hero_classes[idx % len(hero_classes)]

        # Ensure human and primary AI differ in human-vs-bot for better variety.
        if request.mode == "human_vs_bot" and ai_id:
            hero_class_by_player[human_id] = hero_classes[0]
            hero_class_by_player[ai_id] = hero_classes[1]

        for pid in session.player_ids:
            player = session.game.state.players.get(pid)
            hero_class = hero_class_by_player[pid]
            if not player:
                continue
            session.game.setup_hearthstone_player(
                player,
                HEROES[hero_class],
                HERO_POWERS[hero_class],
            )

        # We intentionally ignore MTG deck IDs in Hearthstone mode.
        # In bot_vs_bot mode human_id == "" (no human seat), so we resolve the
        # "primary" hero class from whichever seat is actually populated.
        # Indexing hero_class_by_player[""] used to raise KeyError and prevent
        # the HS demo match from ever being created (zero HS replays in prod).
        primary_pid = human_id or ai_id or (ai2_id if ai2_id else next(iter(session.player_ids), ""))
        primary_hero_class = hero_class_by_player.get(primary_pid)
        primary_default_deck = get_deck_for_hero(primary_hero_class) if primary_hero_class else []

        player_deck = (
            get_cards_by_names(request.player_deck)
            if request.player_deck
            else primary_default_deck
        )
        if not player_deck:
            player_deck = primary_default_deck

        ai_hero_class = hero_class_by_player.get(ai_id, primary_hero_class)
        ai_default_deck = get_deck_for_hero(ai_hero_class) if ai_hero_class else primary_default_deck
        ai_deck = (
            get_cards_by_names(request.ai_deck)
            if request.ai_deck
            else ai_default_deck
        )
        if not ai_deck:
            ai_deck = ai_default_deck

        if human_id:
            session.add_cards_to_deck(human_id, player_deck)

        if request.mode == "human_vs_bot" and ai_id:
            session.add_cards_to_deck(ai_id, ai_deck)
        elif request.mode == "bot_vs_bot":
            if ai_id:
                session.add_cards_to_deck(ai_id, ai_deck)
            if ai2_id:
                ai2_hero_class = hero_class_by_player.get(ai2_id, primary_hero_class)
                ai2_deck = (
                    get_deck_for_hero(ai2_hero_class) if ai2_hero_class else ai_deck
                )
                session.add_cards_to_deck(ai2_id, ai2_deck)
    elif request.game_mode == "finance":
        from src.cards.finance import FINANCE_DECKS

        deck_keys = list(FINANCE_DECKS.keys())
        human_deck_key = (
            request.player_deck_id if request.player_deck_id in FINANCE_DECKS
            else "FINA_high_frequency"
        )
        ai_deck_key = (
            request.ai_deck_id if request.ai_deck_id in FINANCE_DECKS
            else "FINA_quant"
        )
        if request.mode == "bot_vs_bot":
            bot_match_rng(session).shuffle(deck_keys)
            human_deck_key, ai_deck_key = deck_keys[0], deck_keys[1]

        for pid in session.player_ids:
            player = session.game.state.players.get(pid)
            if player:
                session.game.setup_finance_player(player)

        for pid, deck_key in _by_seat(request, human_id, ai_id, ai2_id, human_deck_key, ai_deck_key).items():
            session.add_cards_to_deck(pid, FINANCE_DECKS[deck_key]())

    elif request.game_mode == "clankers":
        # Clankers: multi-part robot assembly. Decks are 60-card (core, main)
        # tuples in CLAN_STARTER_DECKS. The mode adapter's setup_game()
        # reads session.deck_id_by_player and calls setup_clankers_player
        # for each seat, so this branch only needs to record the chosen
        # deck IDs (and randomize for bot_vs_bot).
        from src.cards.clankers.CLAN.decks import CLAN_STARTER_DECKS

        deck_keys = list(CLAN_STARTER_DECKS.keys())
        default_human = "CLAN_forge"
        default_ai = "CLAN_mirth"
        human_deck_key = (
            request.player_deck_id if request.player_deck_id in CLAN_STARTER_DECKS
            else default_human
        )
        ai_deck_key = (
            request.ai_deck_id if request.ai_deck_id in CLAN_STARTER_DECKS
            else default_ai
        )
        if request.mode == "bot_vs_bot":
            bot_match_rng(session).shuffle(deck_keys)
            human_deck_key, ai_deck_key = deck_keys[0], deck_keys[1]

        # Record per-seat deck IDs; the ClankersModeAdapter.setup_game()
        # reads these in start_game() and calls setup_clankers_player.
        session.deck_id_by_player.update(_by_seat(request, human_id, ai_id, ai2_id, human_deck_key, ai_deck_key))

    elif request.game_mode == "scp":
        # SCP: asymmetric, the Foundation against the Chaos Insurgency. This branch records each
        # seat's deck id; SCPModeAdapter.setup_game() seats each faction by its recorded deck.
        # A person sits in the faction of the deck they pick (the Foundation when they pick no
        # SCP deck), the bot in the other. Bot against bot: seat 0 the Foundation, seat 1 the
        # Insurgency, each with the request's deck of its faction or that faction's first.
        from src.cards.scp.decks import SCP_DECKS, SCP_FOUNDATION_DECKS, SCP_INSURGENCY_DECKS

        fkeys = list(SCP_FOUNDATION_DECKS)
        ikeys = list(SCP_INSURGENCY_DECKS)
        if request.mode == "human_vs_bot":
            person = request.player_deck_id if request.player_deck_id in SCP_DECKS else fkeys[0]
            plays_foundation = person in SCP_FOUNDATION_DECKS
            other = SCP_INSURGENCY_DECKS if plays_foundation else SCP_FOUNDATION_DECKS
            same = SCP_FOUNDATION_DECKS if plays_foundation else SCP_INSURGENCY_DECKS
            if request.ai_deck_id in same:
                # Both picks are one faction's: refused, never replaced (scp.play.md break 4).
                await session_manager.remove_session(session.id)
                raise HTTPException(status_code=400, detail=(
                    "Pick the bot an Insurgency deck: you play the Foundation" if plays_foundation
                    else "Pick the bot a Foundation deck: you play the Insurgency"))
            session.deck_id_by_player[human_id] = person
            session.deck_id_by_player[ai_id] = request.ai_deck_id if request.ai_deck_id in other else list(other)[0]
        else:
            for idx, pid in enumerate(session.player_ids):
                registry = SCP_FOUNDATION_DECKS if idx == 0 else SCP_INSURGENCY_DECKS
                fallback = (fkeys if idx == 0 else ikeys)[0]
                chosen = None
                if pid == human_id and request.player_deck_id in registry:
                    chosen = request.player_deck_id
                elif request.ai_deck_id in registry:
                    chosen = request.ai_deck_id
                session.deck_id_by_player[pid] = chosen or fallback

    elif request.game_mode == "cats":
        # Cats: each seat plays one of the decks of CATS_DECKS (a Commander and
        # 30 cards). This branch records each seat's deck key; the Cats mode's
        # setup_game deals the game on the core (src/engine/cats_core.py).
        from src.cards.cats.CATS.decks import CATS_DECKS

        deck_keys = list(CATS_DECKS.keys())
        default_human = "Couch Empire"
        default_ai = "Naptime Tyrants"

        human_deck_key = (
            request.player_deck_id if request.player_deck_id in CATS_DECKS
            else default_human
        )
        ai_deck_key = (
            request.ai_deck_id if request.ai_deck_id in CATS_DECKS
            else default_ai
        )
        if request.mode == "bot_vs_bot":
            bot_match_rng(session).shuffle(deck_keys)
            human_deck_key, ai_deck_key = deck_keys[0], deck_keys[1]

        # In human_vs_bot mode the human is seat 0 so they're the round-1
        # lead-rotation anchor (player_ids[0]).
        for pid, deck_key in _by_seat(request, human_id, ai_id, ai2_id, human_deck_key, ai_deck_key).items():
            session.deck_id_by_player[pid] = deck_key
            session.deck_card_defs_by_player.setdefault(pid, []).extend(CATS_DECKS[deck_key][1])

    elif request.game_mode == "depths":
        from src.cards.depths.submarine_fleet.decks import SUBS_STARTER_DECKS, make_subs_flagship

        DEPTHS_DECK_KEYS = ["SUBS_wolfpack", "SUBS_silent_hunter", "SUBS_carrier", "SUBS_deep_strike"]
        human_deck_key = (
            request.player_deck_id if request.player_deck_id in SUBS_STARTER_DECKS
            else "SUBS_wolfpack"
        )
        ai_deck_key = (
            request.ai_deck_id if request.ai_deck_id in SUBS_STARTER_DECKS
            else "SUBS_silent_hunter"
        )
        if request.mode == "bot_vs_bot":
            keys = list(DEPTHS_DECK_KEYS)
            bot_match_rng(session).shuffle(keys)
            human_deck_key, ai_deck_key = keys[0], keys[1]

        # Build flagships and decks, then call setup_depths_player via turn manager
        from src.engine.depths import setup_depths_player

        for pid, deck_key in _by_seat(request, human_id, ai_id, ai2_id, human_deck_key, ai_deck_key).items():
            player = session.game.state.players.get(pid)
            if player is None:
                continue
            flagship_def = make_subs_flagship(f"{session.player_names.get(pid, 'Player')} Flagship")
            setup_depths_player(session.game, player, SUBS_STARTER_DECKS[deck_key](), flagship_def)

    elif request.mode == "bot_vs_bot":
        # Magic, two bots: the first plays the request's player deck and the
        # second its AI deck; a deck the request leaves open is drawn from the
        # match's generator, the second unlike the first.
        rng = lazy_bot_match_rng(session)
        first_id, first_deck = _bot_mtg_deck(request.player_deck_id, request.player_deck, rng)
        _, second_deck = _bot_mtg_deck(request.ai_deck_id, request.ai_deck, rng, avoid=first_id)
        session.add_cards_to_deck(ai_id, first_deck)
        session.add_cards_to_deck(ai2_id, second_deck)

    else:
        # Magic with a person. Build decks - prefer deck_id, fallback to card
        # names, else random
        if request.player_deck_id:
            player_deck = get_deck_cards(request.player_deck_id)
        elif request.player_deck:
            player_deck = get_cards_by_names(request.player_deck)
        else:
            player_deck = get_deck_cards()  # Random deck

        if request.ai_deck_id:
            ai_deck = get_deck_cards(request.ai_deck_id)
        elif request.ai_deck:
            ai_deck = get_cards_by_names(request.ai_deck)
        else:
            ai_deck = get_deck_cards()  # Random deck

        # Add cards to libraries
        session.add_cards_to_deck(human_id, player_deck)

        if request.mode == "human_vs_bot" and ai_id:
            session.add_cards_to_deck(ai_id, ai_deck)

    # Ultra mode: spawn the external-agent CLI as a background subprocess.
    # In production the container hosts this; the launcher script's stdout
    # is captured to ``storage/ultra-agent/<MATCH_ID>.log`` for operators
    # to tail. Both human_vs_bot AND bot_vs_bot (spectator demo, Phase 4)
    # fire this path when ai_difficulty==ultra; bot_vs_bot spawns one
    # subprocess per AI seat.
    if agent_seats:
        ultra_agent, ultra_model = _resolve_ultra_agent(request)
        if request.mode == "human_vs_bot" and ai_id:
            await _spawn_ultra_subprocess(
                match_id=session.id,
                ai_player_id=ai_id,
                human_player_id=human_id,
                game_mode=request.game_mode,
                agent_runner=ultra_agent,
                agent_model=ultra_model,
            )
        elif request.mode == "bot_vs_bot" and ai_id and ai2_id:
            await _spawn_ultra_subprocess(
                match_id=session.id,
                ai_player_id=ai_id,
                human_player_id=ai2_id,  # opponent label for the prompt; both are bots
                game_mode=request.game_mode,
                agent_runner=ultra_agent,
                agent_model=ultra_model,
            )
            await _spawn_ultra_subprocess(
                match_id=session.id,
                ai_player_id=ai2_id,
                human_player_id=ai_id,
                game_mode=request.game_mode,
                agent_runner=ultra_agent,
                agent_model=ultra_model,
            )

    return CreateMatchResponse(
        match_id=session.id,
        player_id=human_id,
        opponent_id=ai_id or "",
        status="created"
    )


# Registry of live ultra-agent subprocesses, keyed by (match_id, ai_player_id).
# Used by Phase 3 cleanup to reap zombies when a match ends mid-session. No
# concurrency cap is enforced — Claude Code seats spawn freely.
_active_ultra_subprocesses: dict[tuple[str, str], "object"] = {}
_ultra_spawn_lock = asyncio.Lock()


async def _spawn_ultra_subprocess(
    *,
    match_id: str,
    ai_player_id: str,
    human_player_id: str,
    game_mode: str,
    agent_runner: str = "claude",
    agent_model: Optional[str] = None,
) -> bool:
    """Spawn an external Ultra-agent CLI as a background subprocess.

    No terminal window is opened; stdout/stderr are redirected to
    ``storage/ultra-agent/<MATCH_ID>__<AI_PLAYER_ID>.log`` for operators
    to tail. The process inherits ``start_new_session=True`` so it's not
    killed when the FastAPI worker recycles.

    Returns True if spawned, False if the launcher is missing. Failure must
    NOT break match creation — the user can still play (the AI seat just
    sits idle until manually relaunched).
    """
    import subprocess
    from pathlib import Path

    project_root = Path(__file__).resolve().parents[3]
    runner = str(agent_runner or "claude").strip().lower()
    if runner not in {"claude", "codex"}:
        runner = "claude"
    launcher_name = "launch_codex_agent.sh" if runner == "codex" else "launch_ultra_agent.sh"
    launcher = project_root / "scripts" / launcher_name
    if not launcher.exists():
        print(f"[ultra:{runner}] launcher not found: {launcher}", flush=True)
        return False

    log_dir = project_root / "storage" / "ultra-agent"
    log_dir.mkdir(parents=True, exist_ok=True)
    log_path = log_dir / f"{match_id}__{ai_player_id}.log"

    env = os.environ.copy()
    env.update({
        "MATCH_ID": match_id,
        "AI_PLAYER_ID": ai_player_id,
        "HUMAN_PLAYER_ID": human_player_id,
        "GAME_MODE": game_mode,
        "ULTRA_AGENT": runner,
    })
    if agent_model:
        env["ULTRA_MODEL"] = agent_model
        # ULTRA_MODEL_ID mirrors ULTRA_MODEL for telemetry consumers that key
        # off the more explicit name. Both are read by ultra_telemetry, but
        # the metadata writer prefers ULTRA_MODEL_ID when both are set.
        env.setdefault("ULTRA_MODEL_ID", agent_model)

    # Seed the per-match decisions JSONL with a one-line metadata header.
    # Idempotent: the second spawn (bot-vs-bot has two seats) is a no-op.
    ultra_telemetry.init_match_metadata(
        match_id=match_id,
        game_mode=game_mode,
        ultra_model_id=agent_model,
        agent_runner=runner,
        extra={"human_player_id": human_player_id, "first_seat": ai_player_id},
    )

    # Serialize Popen + registry-insert so concurrent create_match calls
    # don't race on the registry. No cap is enforced.
    async with _ultra_spawn_lock:
        try:
            log_fh = open(log_path, "ab")
            proc = subprocess.Popen(
                ["bash", str(launcher)],
                cwd=str(project_root),
                env=env,
                stdout=log_fh,
                stderr=subprocess.STDOUT,
                stdin=subprocess.DEVNULL,
                start_new_session=True,
            )
        except Exception as exc:  # pylint: disable=broad-except
            print(f"[ultra:{runner}] spawn failed: {exc}", flush=True)
            return False

        key = (match_id, ai_player_id)
        _active_ultra_subprocesses[key] = proc
    print(
        f"[ultra:{runner}] spawned subprocess pid={proc.pid} for match {match_id} "
        f"seat {ai_player_id} ({game_mode}); log={log_path}",
        flush=True,
    )

    # Reap on exit in a background task so the registry doesn't grow unbounded.
    async def _reap_when_done():
        loop = asyncio.get_running_loop()
        try:
            await loop.run_in_executor(None, proc.wait)
        finally:
            _active_ultra_subprocesses.pop(key, None)

    asyncio.create_task(_reap_when_done())
    return True


def kill_match_subprocesses(match_id: str) -> int:
    """SIGTERM all ultra subprocesses spawned for ``match_id``.

    The Popen used ``start_new_session=True``, so each subprocess heads its
    own process group; killing the group reaps the bash launcher + claude
    CLI together. Returns the number of subprocesses signalled.
    """
    import os
    import signal

    count = 0
    for (m_id, _seat), proc in list(_active_ultra_subprocesses.items()):
        if m_id != match_id:
            continue
        try:
            pgid = os.getpgid(proc.pid)
            os.killpg(pgid, signal.SIGTERM)
            count += 1
        except (ProcessLookupError, PermissionError):
            # Process already exited or no permission — the reap task will
            # clean up the registry entry. Don't crash the caller.
            pass
    return count


@router.post("/{match_id}/start")
async def start_match(
    match_id: str,
    background_tasks: BackgroundTasks
) -> dict:
    """
    Start a match that has been created.

    This begins the game loop.
    """
    session = session_manager.get_session(match_id)
    if not session:
        raise HTTPException(status_code=404, detail="Match not found")

    if session.is_started or session.home is not None:
        raise HTTPException(status_code=400, detail="Match already started")

    # Start the game in background
    if session.mode == "bot_vs_bot":
        bot_room.refuse_when_full()
        background_tasks.add_task(bot_room.play, session, run_game_session)
    else:
        background_tasks.add_task(run_game_session, session)

    return {"status": "started", "match_id": match_id}


async def run_game_session(session: GameSession):
    """Background task to run a game session."""
    try:
        await session.start_game()
        await session.run_until_human_input()
    except asyncio.CancelledError:
        # finish_match cancels the question the match waits on. When that is the opening hand (a match conceded there, or
        # lost there with too few cards to draw), it ends start_game; let through, it would fail the /start request this
        # runs behind, and with it the visitor's connection.
        if not session.is_finished:
            raise
    except Exception as e:
        import traceback
        print(f"Game session error: {e}")
        traceback.print_exc()
        session.is_finished = True
    finally:
        # Archive the replay on game-end so it survives container restarts.
        # No-op if the game crashed before any frames were recorded.
        try:
            if session.is_finished and session.replay_frames:
                # Pull the per-match metadata seeded at spawn-time so the
                # archived replay carries ULTRA_MODEL_ID + GIT_SHA forward.
                tele_meta, _ = ultra_telemetry.read_decisions(session.id)
                payload = {
                    "game_id": session.id,
                    "match_id": session.id,
                    "game_mode": getattr(session.game.state, "game_mode", None),
                    "winner": session.winner_id,
                    "total_turns": (
                        session.game.turn_manager.turn_number
                        if hasattr(session.game, "turn_manager") and session.game.turn_manager
                        else 0
                    ),
                    "frames": [f.model_dump() for f in session.replay_frames],
                    "match_metadata": tele_meta or {
                        "model_id": os.environ.get("ULTRA_MODEL_ID") or os.environ.get("ULTRA_MODEL"),
                        "git_sha": ultra_telemetry.get_git_sha(),
                    },
                }
                replay_archive.archive_match(session.id, payload)
        except Exception as arch_err:  # noqa: BLE001
            print(f"replay archive on game-end failed for {session.id}: {arch_err}")


@router.get("/ultra-summary")
async def get_ultra_summary(since: Optional[str] = None) -> dict:
    """Aggregate stats across every archived match + decision log.

    Returns per-engine totals (matches, avg/median turns, decisions logged,
    archive completeness pct) plus overall counts. The shape::

        {
          "generated_at": "2026-05-22T18:44:44Z",
          "total_matches": 38,
          "by_engine": {
            "mtg": {
              "matches": 10, "avg_turns": 13.4, "median_turns": 13,
              "decisions_logged": 412, "archive_completeness_pct": 100.0
            },
            ...
          },
          "earliest": "2026-05-20T20:44:00Z",
          "latest":   "2026-05-22T18:44:00Z",
          "window_since": null
        }

    ``archive_completeness_pct`` is the share of matches whose replay
    archive has more than one frame. A single-frame archive indicates the
    match never advanced past initial state (e.g. the Pokemon
    ``total_frames: 1`` regression). Useful for spotting recurring data
    holes without reading per-match files.

    Query params:
      - ``since`` — restrict aggregation to matches archived (or for orphan
        decisions, created) at-or-after the given time. Accepts:

          * relative window: ``24h``, ``7d``, ``30m``
          * absolute ISO:    ``2026-05-20T00:00:00Z``
          * unix timestamp:  ``1747800000``

        Bad input returns 400. The applied threshold is echoed back as
        ``window_since`` (ISO string) so dashboards can label "last N".

    Implementation: walks the replays index + decisions JSONL dir. Safe to
    call on a fresh install (returns ``total_matches: 0``).
    """
    since_ts: Optional[float] = None
    if since is not None and since != "":
        try:
            since_ts = ultra_telemetry.parse_since(since)
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))
    return ultra_telemetry.build_ultra_summary(since_ts=since_ts)


@router.get("/replays/list")
async def list_replays(limit: int = 30) -> dict:
    """List recently archived match replays.

    Backed by replay_archive's index.json. Used by the /replays page on
    the frontend to render a roster of past Claude-vs-Claude matches.
    """
    entries = replay_archive.list_archives(limit=max(1, min(200, limit)))
    return {"replays": entries, "total": len(entries)}


@router.get("/{match_id}/replay", response_model=ReplayResponse)
async def get_match_replay(
    match_id: str,
    since: int = 0,
    limit: int = 8000,
) -> ReplayResponse:
    """Return the replay frames for a match.

    Resolution order:
      1. Live session in session_manager (running OR just-finished)
      2. Persisted archive at storage/replays/match-<id>.json.gz

    ``since`` / ``limit`` paginate the frames so the frontend can
    progressively fetch as the player scrubs.
    """
    since = max(0, since)
    limit = max(1, min(8000, limit))

    session = session_manager.get_session(match_id)
    if session is not None:
        return ReplayResponse(
            game_id=session.id,
            winner=session.winner_id,
            total_turns=(
                session.game.turn_manager.turn_number
                if session.is_started and hasattr(session.game, "turn_manager") and session.game.turn_manager
                else 0
            ),
            frames=session.replay_frames[since : since + limit],
        )

    archived = replay_archive.load_archive(match_id)
    if archived is not None:
        frames = archived.get("frames") or []
        return ReplayResponse(
            game_id=archived.get("game_id") or match_id,
            winner=archived.get("winner"),
            total_turns=archived.get("total_turns") or 0,
            frames=frames[since : since + limit],
        )

    raise HTTPException(status_code=404, detail="Match not found")


@router.get("/{match_id}/replay/manifest")
async def get_match_replay_manifest(match_id: str) -> dict:
    """Compact index of frame -> (turn, phase) for scrubber labelling."""
    session = session_manager.get_session(match_id)
    frames_iter: list = []
    if session is not None:
        frames_iter = list(session.replay_frames)
        total_frames = len(frames_iter)
        is_complete = session.is_finished
        game_mode = getattr(session.game.state, "game_mode", None)
    else:
        archived = replay_archive.load_archive(match_id)
        if archived is None:
            raise HTTPException(status_code=404, detail="Match not found")
        frames_iter = archived.get("frames") or []
        total_frames = len(frames_iter)
        is_complete = True
        game_mode = archived.get("game_mode")

    manifest: list[dict] = []
    last_turn: Optional[int] = None
    last_phase: Optional[str] = None
    for idx, frame in enumerate(frames_iter):
        if hasattr(frame, "model_dump"):
            f = frame.model_dump()
        else:
            f = frame
        turn = f.get("turn")
        phase = f.get("phase")
        if turn != last_turn or phase != last_phase:
            manifest.append({"frame": idx, "turn": turn, "phase": phase})
            last_turn = turn
            last_phase = phase

    return {
        "match_id": match_id,
        "game_mode": game_mode,
        "total_frames": total_frames,
        "is_complete": is_complete,
        "marks": manifest,
    }


@router.get("/{match_id}/state", response_model=GameStateResponse)
async def get_match_state(
    match_id: str,
    player_id: Optional[str] = None
) -> GameStateResponse:
    """
    Get the current state of a match.

    If player_id is provided, returns state from that player's perspective
    (including their hand and legal actions).
    """
    session = session_manager.get_session(match_id)
    if not session:
        raise HTTPException(status_code=404, detail="Match not found")

    return await bot_room.at(session.home, session.next_state, player_id)


@router.post("/{match_id}/action", response_model=ActionResultResponse)
async def submit_action(
    match_id: str,
    action: PlayerActionRequest
) -> ActionResultResponse:
    """
    Submit a player action.

    Answers in the engine's words: the ``(success, message)`` of
    ``session.handle_action``, with the new state when the move was taken.
    """
    session = session_manager.get_session(match_id)
    if not session:
        raise HTTPException(status_code=404, detail="Match not found")
    return await bot_room.at(session.home, _take_action, session, action)


async def _take_action(session: GameSession, action: PlayerActionRequest) -> ActionResultResponse:
    if session.game.is_game_over():
        session.finish_match()
        raise HTTPException(status_code=400, detail="Game is finished")

    # Capture turn/phase BEFORE the action mutates state so the telemetry
    # line reflects when the decision was made, not the post-action state.
    pre_state_snapshot = _summarise_state_for_telemetry(session)

    success, message = await session.handle_action(action)

    if not success:
        return ActionResultResponse(
            success=False,
            message=message
        )

    # Telemetry: log a single JSONL line per ultra decision. Heuristic AI
    # and human actions are skipped at the call site (is_ultra_seat returns
    # False). Best-effort — never break action submission.
    try:
        if ultra_telemetry.is_ultra_seat(session, action.player_id):
            # Pydantic Enum.__str__ yields "ActionType.X"; we want the raw
            # string value, which is what every downstream analyzer expects.
            action_type_str = (
                action.action_type.value
                if hasattr(action.action_type, "value")
                else str(action.action_type)
            )
            ultra_telemetry.append_decision(
                match_id=session.id,
                player_id=action.player_id,
                turn=pre_state_snapshot.get("turn"),
                phase=pre_state_snapshot.get("phase"),
                action_type=action_type_str,
                action_payload=_action_payload_for_telemetry(action),
                actor_is_ultra=True,
                ai_difficulty=session._player_difficulty(action.player_id) if hasattr(session, "_player_difficulty") else "ultra",
                reasoning=getattr(action, "reasoning", None),
            )
    except Exception as exc:  # noqa: BLE001
        # Telemetry must never break a real action — log and move on.
        print(f"[ultra_telemetry] decision logging failed for match={session.id}: {exc}", flush=True)

    return ActionResultResponse(
        success=True,
        message=message,
        new_state=session.next_state(action.player_id)
    )


def _summarise_state_for_telemetry(session: "GameSession") -> dict:
    """Pluck just (turn, phase) from a session for the JSONL line.

    The full GameStateResponse is overkill for telemetry; we only need the
    two scalars that contextualise the decision.
    """
    try:
        tm = getattr(session.game, "turn_manager", None)
        turn = int(getattr(tm, "turn_number", 0) or 0)
        phase = None
        phase_obj = getattr(tm, "phase", None)
        if phase_obj is not None:
            phase = getattr(phase_obj, "name", None) or str(phase_obj)
        if phase is None:
            for attr in ("fin_turn_state", "depths_turn_state", "ygo_turn_state"):
                sub = getattr(tm, attr, None)
                sub_phase = getattr(sub, "phase", None) if sub is not None else None
                if sub_phase is not None:
                    phase = getattr(sub_phase, "name", None) or str(sub_phase)
                    break
        return {"turn": turn, "phase": phase}
    except Exception:  # noqa: BLE001
        return {"turn": None, "phase": None}


def _action_payload_for_telemetry(action: PlayerActionRequest) -> dict:
    """Trim the PlayerActionRequest down to the fields useful for analytics.

    The full request includes empty-list defaults for every engine's specific
    fields; we keep only the ones present + non-empty.
    """
    raw = action.model_dump(exclude_none=True, exclude_defaults=True)
    raw.pop("reasoning", None)  # surfaced as a top-level field
    raw.pop("player_id", None)  # already keyed
    raw.pop("action_type", None)  # already keyed
    return raw


@router.post("/{match_id}/choice", response_model=ChoiceResultResponse)
async def submit_choice(
    match_id: str,
    request: SubmitChoiceRequest
) -> ChoiceResultResponse:
    """
    Submit a player choice (modal spell, scry, target, etc.).

    Used when the game is paused waiting for player input.
    """
    session = session_manager.get_session(match_id)
    if not session:
        raise HTTPException(status_code=404, detail="Match not found")
    return await bot_room.at(session.home, _take_choice, session, request)


async def _take_choice(session: GameSession, request: SubmitChoiceRequest) -> ChoiceResultResponse:
    if session.game.is_game_over():
        session.finish_match()
        raise HTTPException(status_code=400, detail="Game is finished")

    # Check there's actually a pending choice
    pending_choice = session.game.get_pending_choice()
    if not pending_choice:
        raise HTTPException(status_code=400, detail="No pending choice")

    # Submit the choice via the session so any waiting human action handler can unblock.
    success, message, events = await session.handle_choice(
        choice_id=request.choice_id,
        player_id=request.player_id,
        selected=request.selected,
    )

    if not success:
        return ChoiceResultResponse(
            success=False,
            message=message
        )

    return ChoiceResultResponse(
        success=True,
        message="Choice submitted",
        new_state=session.next_state(request.player_id),
        events=[{'type': e.type.name, 'payload': to_jsonable_python(e.payload, fallback=_name_of)} for e in events]
    )


def _name_of(value: Any) -> str:
    """A payload value JSON cannot carry, such as the effect function in the card
    definition an ADD_TO_HAND event holds, sent as its name."""
    return getattr(value, "__qualname__", type(value).__name__)


@router.get("/{match_id}/choice")
async def get_pending_choice(
    match_id: str,
    player_id: Optional[str] = None
) -> dict:
    """
    Get the current pending choice, if any.

    Returns choice details if it's for the requesting player.
    """
    session = session_manager.get_session(match_id)
    if not session:
        raise HTTPException(status_code=404, detail="Match not found")
    return await bot_room.at(session.home, _asked, session, player_id)


def _asked(session: GameSession, player_id: Optional[str]) -> dict:
    pending_choice = session.game.get_pending_choice()
    if not pending_choice:
        return {"pending_choice": None}

    # Full details for the player who needs to make the choice
    if player_id == pending_choice.player:
        return {
            "pending_choice": {
                "id": pending_choice.id,
                "choice_type": pending_choice.choice_type,
                "player": pending_choice.player,
                "prompt": pending_choice.prompt,
                "options": pending_choice.options,
                "source_id": pending_choice.source_id,
                "min_choices": pending_choice.min_choices,
                "max_choices": pending_choice.max_choices,
            }
        }

    # Limited info for other players
    return {
        "pending_choice": {
            "waiting_for": pending_choice.player,
            "choice_type": pending_choice.choice_type,
        }
    }


@router.post("/{match_id}/concede")
async def concede_match(
    match_id: str,
    player_id: str
) -> dict:
    """
    Concede a match.

    The conceding player loses immediately: the game loop stops, and every
    seat is sent the final state.
    """
    session = session_manager.get_session(match_id)
    if not session:
        raise HTTPException(status_code=404, detail="Match not found")
    return await bot_room.at(session.home, _concede, session, player_id)


async def _concede(session: GameSession, player_id: str) -> dict:
    if session.is_finished:
        raise HTTPException(status_code=400, detail="Game is already finished")

    # Find the opponent
    opponent_id = None
    for pid in session.player_ids:
        if pid != player_id:
            opponent_id = pid
            break

    # finish_match releases every wait on a move and cancels the prompt the
    # game loop waits on; it sets the winner from the engine, which has none
    # on a concede. No await between the two lines, so the cancelled loop
    # (and the replay archive it writes) cannot run before the winner is set.
    session.finish_match()
    session.winner_id = opponent_id
    await broadcast_state(session)

    return {
        "status": "conceded",
        "winner": opponent_id
    }


@router.delete("/{match_id}")
async def delete_match(match_id: str) -> dict:
    """
    Delete a match and clean up resources.
    """
    session = session_manager.get_session(match_id)
    if not session:
        raise HTTPException(status_code=404, detail="Match not found")

    await session_manager.remove_session(match_id)

    return {"status": "deleted", "match_id": match_id}
