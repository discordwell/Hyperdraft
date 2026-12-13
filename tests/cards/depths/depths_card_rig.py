"""A two-seat Depths game for card tests, built the way the server builds one.

Each seat gets ``setup_depths_player`` with a SUBS Flagship and no deck. With
no deck the opening draw comes from an empty library and the seat loses; the
rig undoes that, as ``tests/ai/depths/puzzle_setup.py`` does.
"""

from __future__ import annotations

from src.cards.depths import DEPTHS_CARDS
from src.cards.depths.submarine_fleet.decks import make_subs_flagship
from src.engine import depths
from src.engine.depths import DepthBand
from src.engine.game import Game
from src.engine.types import ZoneType


def new_game(turn: int = 5):
    game = Game(mode="depths")
    seats = [game.add_player("A"), game.add_player("B")]
    for player in seats:
        depths.setup_depths_player(game, player, [], make_subs_flagship(f"{player.name} Flagship"))
        player.has_lost = False
        player.tc = player.sc = 0
    game.state.turn_number = turn
    game.state.active_player = seats[0].id
    return game, seats[0], seats[1]


def put(game, owner, name: str, zone: ZoneType = ZoneType.BATTLEFIELD, band: DepthBand | None = None):
    card_def = DEPTHS_CARDS[name]
    obj = game.create_object(
        name=card_def.name,
        owner_id=owner.id,
        zone=zone,
        characteristics=card_def.characteristics,
        card_def=card_def,
    )
    if band is not None:
        obj.state.depth_band = band
    return obj


def pools(player) -> tuple[int, int]:
    return (player.tc, player.sc)


def battlefield(game) -> list:
    return [game.state.objects[oid] for oid in game.state.zones["battlefield"].objects]
