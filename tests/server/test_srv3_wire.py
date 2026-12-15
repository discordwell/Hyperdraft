"""The request types and state fields the client is typed with are the ones the server has.

``frontend/src/types/game.ts`` types the client's requests with its own
``ActionType`` union. It drifted from the server's ``models.ActionType``: it
lacked four Depths types the server takes, and it named nine Clankers intents
the server never takes (the Clankers board types those with its own union and
sends server types). The server also kept four request types and two state
fields that nothing sends or reads; a request with a deleted type is refused
by the request model.
"""

from __future__ import annotations

import re
from pathlib import Path

import pydantic
import pytest

from src.server import models

GAME_TS = Path(__file__).resolve().parents[2] / "frontend" / "src" / "types" / "game.ts"

DELETED_REQUEST_TYPES = ("DECLARE_ATTACKERS", "DECLARE_BLOCKERS", "YGO_SPECIAL_SUMMON", "CATS_KNOCK_OVER")
DELETED_STATE_FIELDS = ("chain_links", "minecraft_exposed_targets")


def _client_action_types() -> set[str]:
    text = GAME_TS.read_text(encoding="utf-8")
    block = re.search(r"export type ActionType =(.*?);", text, re.S)
    assert block, f"no `export type ActionType =` block in {GAME_TS}"
    return set(re.findall(r"'([A-Z0-9_]+)'", block.group(1)))


def test_the_clients_action_types_are_the_servers():
    client = _client_action_types()
    server = {member.value for member in models.ActionType}
    only_client = sorted(client - server)
    only_server = sorted(server - client)
    assert not only_client and not only_server, (
        f"game.ts ActionType names types the server does not take: {only_client}; "
        f"the server takes types game.ts does not name: {only_server}"
    )


@pytest.mark.parametrize("action_type", DELETED_REQUEST_TYPES)
def test_a_deleted_request_type_is_refused_by_the_request_model(action_type):
    with pytest.raises(pydantic.ValidationError):
        models.PlayerActionRequest(action_type=action_type, player_id="p")


@pytest.mark.parametrize("field", DELETED_STATE_FIELDS)
def test_the_state_has_no_dead_field(field):
    assert field not in models.GameStateResponse.model_fields
