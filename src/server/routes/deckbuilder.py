"""
Deckbuilder Routes

API endpoints for deck building, card search, and deck management.
"""

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field, field_validator
from typing import Optional

from src.decks.deck import validate_deck, Deck, DeckEntry
from src.engine.types import CardType, Color
from ..services.deck_storage import deck_storage, is_deck_id
from ..services import game_registry as gr
from ..models import CardDefinitionData


router = APIRouter(prefix="/deckbuilder", tags=["deckbuilder"])


# =============================================================================
# Request/Response Models
# =============================================================================

class CardSearchRequest(BaseModel):
    """Advanced card search request."""
    game: str = Field(default="mtg", description="Game: mtg, minecraft, pokemon, yugioh, hearthstone")
    query: Optional[str] = Field(None, description="Search in card name or text")
    types: list[str] = Field(default_factory=list, description="Filter by card types")
    colors: list[str] = Field(default_factory=list, description="Filter by colors (MTG only; ignored for other games)")
    cmc_min: Optional[int] = Field(None, ge=0, description="Minimum cost (uses game-specific cost — material count for Minecraft, mana for HS, level for YGO)")
    cmc_max: Optional[int] = Field(None, ge=0, description="Maximum cost")
    text_search: Optional[str] = Field(None, description="Search in card text only")
    rarity: Optional[str] = Field(None, description="Filter by rarity")
    limit: int = Field(50, ge=1, le=200)
    offset: int = Field(0, ge=0)


class CardSearchResponse(BaseModel):
    """Card search results."""
    cards: list[CardDefinitionData]
    total: int
    has_more: bool


class DeckEntryData(BaseModel):
    """A single deck entry."""
    card: str
    qty: int = Field(ge=1, le=99)


class SaveDeckRequest(BaseModel):
    """Request to save a deck."""
    deck_id: Optional[str] = None
    game: str = Field(default="mtg")
    name: str = Field(..., min_length=1, max_length=100)
    archetype: str = Field(default="Aggro")
    colors: list[str] = Field(default_factory=list)
    description: str = Field(default="")
    mainboard: list[DeckEntryData]
    sideboard: list[DeckEntryData] = Field(default_factory=list)
    format: str = Field(default="Standard")

    @field_validator("deck_id")
    @classmethod
    def _a_deck_s_id(cls, deck_id: Optional[str]) -> Optional[str]:
        if deck_id is not None and not is_deck_id(deck_id):
            raise ValueError("not a deck's id")
        return deck_id


class DeckResponse(BaseModel):
    """Full deck data response."""
    id: str
    name: str
    game: str = "mtg"
    archetype: str
    colors: list[str]
    description: str
    mainboard: list[dict]
    sideboard: list[dict]
    format: str
    mainboard_count: int
    land_count: int
    created_at: Optional[str] = None
    updated_at: Optional[str] = None


class DeckListResponse(BaseModel):
    """List of deck summaries."""
    decks: list[dict]
    total: int


class DeckStatsRequest(BaseModel):
    """Request for deck statistics."""
    game: str = Field(default="mtg")
    mainboard: list[DeckEntryData]
    sideboard: list[DeckEntryData] = Field(default_factory=list)


class DeckStatsResponse(BaseModel):
    """Deck statistics response (game-agnostic shape; legacy MTG fields kept
    on top-level for back-compat, with full per-game breakdown in `extras`)."""
    card_count: int
    cost_curve: dict[str, int] = Field(default_factory=dict)
    type_breakdown: dict[str, int] = Field(default_factory=dict)
    extras: dict = Field(default_factory=dict)
    validation: dict
    # Legacy MTG fields (populated only for game=mtg, otherwise zeroed)
    land_count: int = 0
    creature_count: int = 0
    spell_count: int = 0
    average_cmc: float = 0.0
    color_distribution: dict[str, int] = Field(default_factory=dict)
    mana_curve: dict[str, int] = Field(default_factory=dict)


class ImportDeckRequest(BaseModel):
    """Request to import a deck from text."""
    text: str = Field(..., description="Deck list in text format")
    format: str = Field(default="Standard")
    game: str = Field(default="mtg")


class ExportDeckResponse(BaseModel):
    """Exported deck in text format."""
    text: str
    deck_name: str


# =============================================================================
# Helper Functions
# =============================================================================

# Color code mappings
COLOR_CODE_TO_NAME = {
    'W': 'WHITE',
    'U': 'BLUE',
    'B': 'BLACK',
    'R': 'RED',
    'G': 'GREEN',
}


def normalize_color(color: str) -> str:
    """Normalize a color to its full name (WHITE, BLUE, etc.)."""
    color_upper = color.upper()
    # If it's a single letter code, convert to full name
    if color_upper in COLOR_CODE_TO_NAME:
        return COLOR_CODE_TO_NAME[color_upper]
    # Already a full name
    return color_upper


def get_colors_from_mana_cost(mana_cost: str) -> set[str]:
    """
    Extract all colors from a mana cost string.

    Handles regular mana ({W}, {U}, etc.) and hybrid mana ({W/U}, {2/W}, etc.).
    Returns a set of color names: WHITE, BLUE, BLACK, RED, GREEN.
    """
    if not mana_cost:
        return set()

    colors = set()

    # Find all mana symbols {X}
    import re
    symbols = re.findall(r'\{([^}]+)\}', mana_cost)

    for symbol in symbols:
        # Check each character in the symbol (handles hybrid like W/U)
        for char in symbol.upper():
            if char in COLOR_CODE_TO_NAME:
                colors.add(COLOR_CODE_TO_NAME[char])

    return colors


def card_def_to_data(name: str, card_def) -> CardDefinitionData:
    """Convert a CardDefinition to CardDefinitionData."""
    chars = card_def.characteristics

    return CardDefinitionData(
        name=name,
        domain=getattr(card_def, "domain", None),
        mana_cost=chars.mana_cost,
        types=[t.name for t in chars.types],
        subtypes=list(chars.subtypes),
        power=chars.power,
        toughness=chars.toughness,
        text=card_def.text,
        colors=[c.name for c in chars.colors]
    )


def is_land(card_def) -> bool:
    """Check if a card is a land."""
    return CardType.LAND in card_def.characteristics.types


def is_creature(card_def) -> bool:
    """Check if a card is a creature."""
    return CardType.CREATURE in card_def.characteristics.types


# =============================================================================
# Card Search Endpoints
# =============================================================================

@router.post("/cards/search", response_model=CardSearchResponse)
async def search_cards(request: CardSearchRequest) -> CardSearchResponse:
    """
    Advanced card search with multiple filters. Per-game pool is selected
    via `request.game` (default: mtg).
    """
    game = gr.normalize_game(request.game)
    pool = gr.get_card_pool(game)
    results: list[CardDefinitionData] = []

    for name, card_def in pool.items():
        chars = card_def.characteristics

        # Query filter (name or text)
        if request.query:
            query_lower = request.query.lower()
            name_match = query_lower in name.lower()
            text_match = query_lower in (card_def.text or '').lower()
            if not name_match and not text_match:
                continue

        # Type filter
        if request.types:
            card_types = [t.name for t in chars.types]
            if not any(t.upper() in card_types for t in request.types):
                continue

        # Color filter (MTG-only — silently ignored for other games)
        if request.colors and game == "mtg":
            mana_colors = get_colors_from_mana_cost(chars.mana_cost)
            card_colors = mana_colors | {c.name for c in chars.colors}
            requested_colors = {normalize_color(c) for c in request.colors}
            if not any(c in card_colors for c in requested_colors):
                continue

        # Cost filter — game-aware (MTG mana value, MC material count, etc.)
        cost = gr.get_card_cost(game, card_def)
        if request.cmc_min is not None and cost < request.cmc_min:
            continue
        if request.cmc_max is not None and cost > request.cmc_max:
            continue

        if request.text_search:
            if request.text_search.lower() not in (card_def.text or '').lower():
                continue

        results.append(CardDefinitionData(**gr.card_to_data(game, name, card_def)))

    total = len(results)
    results.sort(key=lambda c: c.name)
    paginated = results[request.offset:request.offset + request.limit]

    return CardSearchResponse(
        cards=paginated,
        total=total,
        has_more=request.offset + len(paginated) < total
    )


@router.get("/cards/all", response_model=CardSearchResponse)
async def get_all_cards(
    game: str = Query("mtg", description="Game id"),
    limit: int = Query(100, ge=1, le=500),
    offset: int = Query(0, ge=0),
) -> CardSearchResponse:
    """Get all cards in a game with pagination."""
    g = gr.normalize_game(game)
    pool = gr.get_card_pool(g)
    all_cards = [
        CardDefinitionData(**gr.card_to_data(g, name, card_def))
        for name, card_def in pool.items()
    ]
    all_cards.sort(key=lambda c: c.name)

    total = len(all_cards)
    paginated = all_cards[offset:offset + limit]

    return CardSearchResponse(
        cards=paginated,
        total=total,
        has_more=offset + len(paginated) < total
    )


@router.get("/cards/{card_name}", response_model=CardDefinitionData)
async def get_card(
    card_name: str,
    game: str = Query("mtg", description="Game id"),
) -> CardDefinitionData:
    """Get a specific card by name within a game's pool (case-insensitive)."""
    g = gr.normalize_game(game)
    pool = gr.get_card_pool(g)
    for name, card_def in pool.items():
        if name.lower() == card_name.lower():
            return CardDefinitionData(**gr.card_to_data(g, name, card_def))
    raise HTTPException(status_code=404, detail=f"Card '{card_name}' not found in {g}")


# =============================================================================
# Deck Management Endpoints
# =============================================================================

@router.get("/decks", response_model=DeckListResponse)
async def list_decks(
    game: Optional[str] = Query(None, description="Filter by game id; omit for all"),
) -> DeckListResponse:
    """List saved decks, optionally filtered by game."""
    decks = deck_storage.list_decks(game=gr.normalize_game(game) if game else None)
    return DeckListResponse(decks=decks, total=len(decks))


@router.get("/decks/{deck_id}", response_model=DeckResponse)
async def get_deck(deck_id: str) -> DeckResponse:
    """Get a deck by ID."""
    deck_data = deck_storage.get_deck(deck_id)
    if not deck_data:
        raise HTTPException(status_code=404, detail=f"Deck '{deck_id}' not found")

    return DeckResponse(**deck_data)


@router.post("/decks", response_model=DeckResponse)
async def save_deck(request: SaveDeckRequest) -> DeckResponse:
    """Save a new deck or update an existing one."""
    deck_data = deck_storage.save_deck(
        deck_id=request.deck_id,
        game=gr.normalize_game(request.game),
        name=request.name,
        archetype=request.archetype,
        colors=request.colors,
        description=request.description,
        mainboard=[{'card': e.card, 'qty': e.qty} for e in request.mainboard],
        sideboard=[{'card': e.card, 'qty': e.qty} for e in request.sideboard],
        format=request.format,
    )

    return DeckResponse(**deck_data)


@router.put("/decks/{deck_id}", response_model=DeckResponse)
async def update_deck(deck_id: str, request: SaveDeckRequest) -> DeckResponse:
    """Update an existing deck."""
    existing = deck_storage.get_deck(deck_id)
    if not existing:
        raise HTTPException(status_code=404, detail=f"Deck '{deck_id}' not found")

    deck_data = deck_storage.save_deck(
        deck_id=deck_id,
        game=gr.normalize_game(request.game),
        name=request.name,
        archetype=request.archetype,
        colors=request.colors,
        description=request.description,
        mainboard=[{'card': e.card, 'qty': e.qty} for e in request.mainboard],
        sideboard=[{'card': e.card, 'qty': e.qty} for e in request.sideboard],
        format=request.format,
    )

    return DeckResponse(**deck_data)


@router.delete("/decks/{deck_id}")
async def delete_deck(deck_id: str) -> dict:
    """Delete a deck."""
    if not deck_storage.delete_deck(deck_id):
        raise HTTPException(status_code=404, detail=f"Deck '{deck_id}' not found")

    return {"status": "deleted", "deck_id": deck_id}


# =============================================================================
# Deck Statistics & Validation
# =============================================================================

@router.post("/decks/stats", response_model=DeckStatsResponse)
async def calculate_deck_stats(request: DeckStatsRequest) -> DeckStatsResponse:
    """Calculate statistics for a deck. Game-aware via request.game."""
    game = gr.normalize_game(request.game)
    main = [{"card": e.card, "qty": e.qty} for e in request.mainboard]
    side = [{"card": e.card, "qty": e.qty} for e in request.sideboard]
    stats = gr.compute_stats(game, main, side)
    extras = stats["extras"]

    # Legacy MTG fields populated only for game=mtg.
    legacy = {
        "land_count": 0,
        "creature_count": 0,
        "spell_count": 0,
        "average_cmc": 0.0,
        "color_distribution": {},
        "mana_curve": {},
    }
    if game == "mtg":
        legacy["land_count"] = extras.get("land_count", 0)
        legacy["creature_count"] = extras.get("creature_count", 0)
        legacy["spell_count"] = extras.get("spell_count", 0)
        legacy["average_cmc"] = extras.get("average_cost", 0.0)
        legacy["color_distribution"] = extras.get("color_distribution", {})
        legacy["mana_curve"] = stats["cost_curve"]  # alias

    return DeckStatsResponse(
        card_count=stats["card_count"],
        cost_curve=stats["cost_curve"],
        type_breakdown=stats["type_breakdown"],
        extras=extras,
        validation=stats["validation"],
        **legacy,
    )


@router.post("/decks/validate")
async def validate_deck_endpoint(request: DeckStatsRequest) -> dict:
    """Validate a deck for format legality (game-aware)."""
    game = gr.normalize_game(request.game)
    main = [{"card": e.card, "qty": e.qty} for e in request.mainboard]
    side = [{"card": e.card, "qty": e.qty} for e in request.sideboard]
    is_valid, errors = gr.validate(game, main, side)
    pool = gr.get_card_pool(game)

    missing_cards = [e.card for e in request.mainboard if e.card not in pool]

    return {
        "is_valid": is_valid and len(missing_cards) == 0,
        "errors": errors,
        "missing_cards": missing_cards,
    }


# =============================================================================
# Import/Export
# =============================================================================

@router.post("/import", response_model=DeckResponse)
async def import_deck(request: ImportDeckRequest) -> DeckResponse:
    """
    Import a deck from text format.

    Supports formats like:
    - 4 Lightning Bolt
    - 4x Lightning Bolt
    - Lightning Bolt x4
    """
    lines = request.text.strip().split('\n')
    mainboard: list[dict] = []
    sideboard: list[dict] = []
    in_sideboard = False
    deck_name = "Imported Deck"
    colors: set[str] = set()

    for line in lines:
        line = line.strip()
        if not line or line.startswith('//'):
            continue

        # Check for sideboard marker
        if line.lower() in ('sideboard', 'sideboard:', '// sideboard'):
            in_sideboard = True
            continue

        # Check for deck name
        if line.lower().startswith('deck:') or line.lower().startswith('name:'):
            deck_name = line.split(':', 1)[1].strip()
            continue

        # Parse card entry
        # Format: "4 Card Name" or "4x Card Name" or "Card Name x4"
        qty = 1
        card_name = line

        # Try "4 Card Name" or "4x Card Name"
        parts = line.split(' ', 1)
        if len(parts) == 2:
            first = parts[0].rstrip('x')
            if first.isdigit():
                qty = int(first)
                card_name = parts[1]

        # Try "Card Name x4"
        if ' x' in line.lower():
            idx = line.lower().rfind(' x')
            suffix = line[idx+2:].strip()
            if suffix.isdigit():
                qty = int(suffix)
                card_name = line[:idx].strip()

        # Clean up card name
        card_name = card_name.strip()

        # Find card in the requested game's registry (case-insensitive)
        game = gr.normalize_game(request.game)
        pool = gr.get_card_pool(game)
        found_name = None
        for name in pool.keys():
            if name.lower() == card_name.lower():
                found_name = name
                break

        if found_name:
            entry = {'card': found_name, 'qty': qty}
            if in_sideboard:
                sideboard.append(entry)
            else:
                mainboard.append(entry)

            # Track colors (MTG only)
            if game == "mtg":
                card_def = pool[found_name]
                for color in card_def.characteristics.colors:
                    colors.add(color.name[0])

    if not mainboard:
        raise HTTPException(status_code=400, detail="No valid cards found in import text")

    deck_data = deck_storage.save_deck(
        name=deck_name,
        game=gr.normalize_game(request.game),
        archetype="Imported",
        colors=list(colors),
        description="Imported deck",
        mainboard=mainboard,
        sideboard=sideboard,
        format=request.format,
    )

    return DeckResponse(**deck_data)


@router.get("/export/{deck_id}", response_model=ExportDeckResponse)
async def export_deck(deck_id: str) -> ExportDeckResponse:
    """Export a deck to text format."""
    deck_data = deck_storage.get_deck(deck_id)
    if not deck_data:
        raise HTTPException(status_code=404, detail=f"Deck '{deck_id}' not found")

    lines = [f"// {deck_data['name']}"]
    lines.append(f"// Format: {deck_data.get('format', 'Standard')}")
    lines.append("")

    # Mainboard
    for entry in deck_data.get('mainboard', []):
        lines.append(f"{entry['qty']} {entry['card']}")

    # Sideboard
    if deck_data.get('sideboard'):
        lines.append("")
        lines.append("Sideboard")
        for entry in deck_data['sideboard']:
            lines.append(f"{entry['qty']} {entry['card']}")

    return ExportDeckResponse(
        text='\n'.join(lines),
        deck_name=deck_data['name']
    )


# =============================================================================
# LLM Deck Building
# =============================================================================

class LLMBuildRequest(BaseModel):
    """Request for LLM to build a deck."""
    prompt: str = Field(..., min_length=5, description="What kind of deck to build")
    colors: Optional[list[str]] = Field(None, description="Color restriction (W, U, B, R, G)")
    format: str = Field(default="Standard")


class LLMSuggestRequest(BaseModel):
    """Request for LLM deck suggestions."""
    deck_id: str = Field(..., description="ID of the deck to improve")
    prompt: str = Field(..., min_length=5, description="What improvements to make")


class LLMBuildResponse(BaseModel):
    """Response from LLM deck building."""
    success: bool
    deck: Optional[dict] = None
    error: Optional[str] = None


class LLMSuggestResponse(BaseModel):
    """Response from LLM suggestions."""
    success: bool
    suggestions: Optional[dict] = None
    error: Optional[str] = None


@router.post("/llm/build", response_model=LLMBuildResponse)
async def llm_build_deck(request: LLMBuildRequest) -> LLMBuildResponse:
    """
    Use LLM to build a complete deck from a prompt.

    Requires Ollama to be running with a compatible model.
    """
    from ..services.llm_deckbuilder import llm_deckbuilder

    result = await llm_deckbuilder.build_deck(
        prompt=request.prompt,
        colors=request.colors,
        format=request.format
    )

    return LLMBuildResponse(
        success=result.get("success", False),
        deck=result.get("deck"),
        error=result.get("error")
    )


@router.post("/llm/suggest", response_model=LLMSuggestResponse)
async def llm_suggest_cards(request: LLMSuggestRequest) -> LLMSuggestResponse:
    """
    Use LLM to suggest improvements for an existing deck.

    Requires Ollama to be running with a compatible model.
    """
    from ..services.llm_deckbuilder import llm_deckbuilder

    # Load the deck
    deck_data = deck_storage.get_deck(request.deck_id)
    if not deck_data:
        return LLMSuggestResponse(
            success=False,
            error=f"Deck '{request.deck_id}' not found"
        )

    result = await llm_deckbuilder.suggest_cards(
        deck_name=deck_data['name'],
        archetype=deck_data['archetype'],
        colors=deck_data['colors'],
        mainboard=deck_data['mainboard'],
        sideboard=deck_data.get('sideboard', []),
        prompt=request.prompt
    )

    return LLMSuggestResponse(
        success=result.get("success", False),
        suggestions=result.get("suggestions"),
        error=result.get("error")
    )


@router.get("/llm/status")
async def llm_status() -> dict:
    """Check if LLM is available for deck building."""
    from ..services.llm_deckbuilder import llm_deckbuilder

    return {
        "available": llm_deckbuilder.is_available,
        "provider": llm_deckbuilder.provider.model_name if llm_deckbuilder.is_available else None,
        "message": "LLM deck building ready" if llm_deckbuilder.is_available else "Ollama not available. Run: ollama serve && ollama pull qwen2.5:7b"
    }


# =============================================================================
# Hybrid Deck Building (W3): heuristic skeleton + optional LLM polish
# =============================================================================

class HybridBuildRequest(BaseModel):
    """Request for the hybrid (heuristic + optional LLM polish) builder."""
    name: str = "Hybrid Build"
    archetype: str = Field(..., pattern="^(Aggro|Control|Midrange|Tempo|Ramp)$")
    colors: list[str] = Field(..., min_length=1, max_length=5)
    set_codes: list[str] = Field(default_factory=lambda: ["MTG"], min_length=1)
    user_hint: str = ""
    polish: bool = True


class HybridBuildResponse(BaseModel):
    """Response from the hybrid builder."""
    success: bool
    deck: Optional[dict] = None
    swaps: list[dict] = Field(default_factory=list)
    skeleton: Optional[dict] = None
    error: Optional[str] = None


@router.post("/hybrid/build", response_model=HybridBuildResponse)
async def hybrid_build_deck(request: HybridBuildRequest) -> HybridBuildResponse:
    """
    Build a deck using the heuristic engine, then (optionally) run an LLM polish
    pass for flavor name + 15-card sideboard + up to 6 mainboard swaps.

    If `polish` is False or the LLM is unavailable, the raw heuristic skeleton
    is returned. The original `/llm/build` route is unaffected.
    """
    # LAZY IMPORT to keep this worktree decoupled from W2's builder.py.
    from src.decks.heuristics.builder import build_heuristic_deck
    from ..services.llm_deckbuilder import llm_deckbuilder

    try:
        skeleton = build_heuristic_deck(
            name=request.name,
            archetype=request.archetype,
            colors=request.colors,
            set_codes=request.set_codes,
        )
    except Exception as exc:
        return HybridBuildResponse(
            success=False,
            error=f"Heuristic builder failed: {exc}",
        )

    skeleton_dict = skeleton.to_dict()

    # Skip the polish stage when the caller opted out or the LLM is offline.
    if not request.polish or not llm_deckbuilder.is_available:
        return HybridBuildResponse(
            success=True,
            deck=skeleton_dict,
            skeleton=skeleton_dict,
            swaps=[],
        )

    result = await llm_deckbuilder.polish_deck(
        skeleton,
        set_codes=request.set_codes,
        user_hint=request.user_hint,
    )

    if not result.get("success"):
        # Polish failed for any reason — fall back to the skeleton, surface the
        # error for the UI but still hand back a usable deck.
        return HybridBuildResponse(
            success=True,
            deck=skeleton_dict,
            skeleton=skeleton_dict,
            swaps=[],
            error=result.get("error"),
        )

    return HybridBuildResponse(
        success=True,
        deck=result.get("deck") or skeleton_dict,
        skeleton=skeleton_dict,
        swaps=result.get("swaps", []),
    )
