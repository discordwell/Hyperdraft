"""What the SCP server sends a person and what a person's requests do (src/server/modes/scp.py, SCP-5).

The state: no face-down Foundation card reaches an Insurgency viewer, the generic ``battlefield`` and
``graveyard`` lists go out empty, and the ``scp`` payload carries what the board shows (layer type and
strength, the hand limit, the score area, the run in progress).

Each session is made through the match route's ``create_match``, the person in seat 0 (the Foundation)
against the bot Insurgency.
"""
from __future__ import annotations

import asyncio
import json
import random

import pytest
from fastapi import BackgroundTasks

from src.cards.scp import foundation as F
from src.engine import scp
from src.engine import scp_actions as A
from src.engine.types import ZoneType
from src.server.models import CreateMatchRequest
from src.server.modes import scp as scp_mode
from src.server.routes import match as match_routes
from src.server.routes.match import create_match
from src.server.session import session_manager
from tests.test_scp_actions import give


@pytest.fixture(autouse=True)
def _quiet_server(monkeypatch):
    async def _noop(**_kwargs):
        return True
    monkeypatch.setattr(match_routes, "_spawn_ultra_subprocess", _noop)
    monkeypatch.setattr(scp_mode, "BOT_ACTION_PAUSE_S", 0)


async def new_session(seed=2024):
    """A started match, the person in seat 0 (the Foundation), seeded as the recorder seeds it."""
    response = await create_match(
        request=CreateMatchRequest(mode="human_vs_bot", game_mode="scp", ai_difficulty="medium",
                                   player_name="TestHuman"),
        background_tasks=BackgroundTasks())
    session = session_manager.get_session(response.match_id)
    random.seed(seed)
    session.game.state.rng_seed = seed
    await session.mode_adapter.setup_game(session)
    session.is_started = True
    human = response.player_id
    bot = next(p for p in session.player_ids if p != human)
    return session, human, bot


def rec(session, pid):
    return scp.ensure_scp_state(session.game.state, pid)


def install(session, pid, card_def, place=None):
    """``card_def`` from ``pid``'s hand to ``place`` through the engine, as a play the server took."""
    obj = give(session.game, pid, card_def)
    ok, reason, _events = scp.play_card(session.game, pid, obj.id, target=place)
    assert ok, reason
    return obj


def end_persons_turn(session, human):
    """The person's turn ends through the rules API, inside the hand limit, and the bot's turn begins."""
    game = session.game
    while len(scp.hand_ids(game.state, human)) > scp.hand_limit(game.state, human):
        scp.discard_card(game, human, scp.hand_ids(game.state, human)[0])
    ok, reason, _events = A.apply(game, A.SCPAction(human, "end_turn"))
    assert ok, reason


def layers_in(seat: dict) -> list[dict]:
    return [layer for cell in seat["cells"] for layer in cell["layers"]] + \
        [layer for stack in seat["centrals"].values() for layer in stack]


# --- Step 1: what the state sends ---------------------------------------------------------------


def test_no_state_sent_to_the_insurgency_names_a_face_down_foundation_card():
    """Regression (PLAN §4.12 item 17): the generic ``battlefield`` list named the Foundation's face-down
    cards to an Insurgency viewer while the ``scp`` board showed them face down."""
    async def run():
        session, human, bot = await new_session()
        rec(session, human).update(ap=50, credits=50)
        anomaly = install(session, human, F.WORLDSPINE_WURM, ("new",))
        cell_layer = install(session, human, F.KILL_ON_SIGHT, ("cell", anomaly.state.scp_cell))
        hq_layer = install(session, human, F.AMNESTIC_MIST, ("central", "hq"))
        asset = install(session, human, F.BLACK_SITE_FUNDING)
        hidden = [anomaly, cell_layer, hq_layer, asset]
        assert all(getattr(o.state, "scp_facedown", False) for o in hidden)
        sent = session.get_client_state(bot).model_dump_json()
        assert [o.name for o in hidden if o.name in sent] == []
        # The person, who owns them, is sent their names.
        mine = session.get_client_state(human).model_dump_json()
        assert all(o.name in mine for o in hidden)
        await session_manager.remove_session(session.id)

    asyncio.run(run())


def test_the_generic_battlefield_and_graveyard_go_out_empty_to_every_viewer():
    async def run():
        session, human, bot = await new_session()
        rec(session, human).update(ap=50, credits=50)
        install(session, human, F.SENTIENT_LOCKBOX, ("new",))
        scp.discard_card(session.game, human, scp.hand_ids(session.game.state, human)[0])
        assert session.game.get_battlefield() and session.game.get_graveyard(human)
        for viewer in (human, bot, None):
            state = session.get_client_state(viewer)
            assert (state.battlefield, state.graveyard) == ([], {}), viewer
            assert state.scp["me"] is not None, viewer
        await session_manager.remove_session(session.id)

    asyncio.run(run())


def test_a_rezzed_layer_shows_its_type_and_strength_to_both_seats_an_unrezzed_one_to_its_owner():
    async def run():
        session, human, bot = await new_session()
        rec(session, human).update(ap=50, credits=50)
        anomaly = install(session, human, F.SENTIENT_LOCKBOX, ("new",))
        cell = anomaly.state.scp_cell
        door = install(session, human, F.BLAST_DOOR, ("cell", cell))
        nest = install(session, human, F.SNIPER_NEST, ("central", "research"))
        nest.state.scp_rezzed, nest.state.scp_facedown = True, False

        own = {layer["id"]: layer for layer in layers_in(session.get_client_state(human).scp["me"])}
        seen = {layer["id"]: layer for layer in layers_in(session.get_client_state(bot).scp["opponent"])}
        assert own[door.id] == {"id": door.id, "name": "Blast Door", "hidden": False, "rezzed": False,
                                "ltype": "barrier", "strength": F.BLAST_DOOR.scp_strength, "rez": F.BLAST_DOOR.scp_rez,
                                "text": F.BLAST_DOOR.text}
        assert seen[door.id] == {"id": door.id, "name": "[FACE-DOWN]", "rezzed": False, "hidden": True}
        for view in (own, seen):
            layer = view[nest.id]
            assert (layer["name"], layer["ltype"], layer["strength"], layer["rez"], layer["rezzed"]) == \
                ("Sniper Nest", "sentry", F.SNIPER_NEST.scp_strength, F.SNIPER_NEST.scp_rez, True)
        # The person's own cell anomaly carries its threshold, Value and trap flag; the Insurgency's view none.
        mine = session.get_client_state(human).scp["me"]["cells"][0]["anomaly"]
        theirs = session.get_client_state(bot).scp["opponent"]["cells"][0]["anomaly"]
        assert (mine["threshold"], mine["value"], mine["trap"]) == (F.SENTIENT_LOCKBOX.scp_threshold,
                                                                    F.SENTIENT_LOCKBOX.scp_value, False)
        assert set(theirs) == {"id", "advancement", "name", "hidden"}
        await session_manager.remove_session(session.id)

    asyncio.run(run())


def test_each_seat_sends_its_hand_limit_and_the_score_area_lists_a_contained_anomaly():
    async def run():
        session, human, bot = await new_session()
        game = session.game
        rec(session, human).update(ap=50, credits=50)
        for viewer in (human, bot):
            view = session.get_client_state(viewer).scp
            assert view["me"]["hand_limit"] == scp.hand_limit(game.state, viewer)
            assert view["opponent"]["hand_limit"] == scp.hand_limit(game.state, scp.opponent_of(game.state, viewer))
            assert view["me"]["contained"] == [] and view["opponent"]["contained"] == []
        anomaly = install(session, human, F.SENTIENT_LOCKBOX, ("new",))
        anomaly.state.scp_advancement = F.SENTIENT_LOCKBOX.scp_threshold
        assert scp.contain(game, human, anomaly.id)[0]
        entry = {"id": anomaly.id, "name": anomaly.name, "value": F.SENTIENT_LOCKBOX.scp_value}
        assert session.get_client_state(human).scp["me"]["contained"] == [entry]
        assert session.get_client_state(bot).scp["opponent"]["contained"] == [entry]
        assert session.get_client_state(bot).scp["me"]["contained"] == []
        await session_manager.remove_session(session.id)

    asyncio.run(run())


def test_run_names_the_target_and_the_layer_at_a_rez_stop_and_is_null_after_the_run():
    async def run():
        session, human, bot = await new_session()
        game = session.game
        rec(session, human).update(ap=50, credits=50)
        anomaly = install(session, human, F.SENTIENT_LOCKBOX, ("new",))
        cell = anomaly.state.scp_cell
        door = install(session, human, F.BLAST_DOOR, ("cell", cell))
        for viewer in (human, bot):
            assert session.get_client_state(viewer).scp["run"] is None
        end_persons_turn(session, human)
        ok, reason, _events = A.apply(game, A.SCPAction(bot, "infiltrate", place=("cell", cell)))
        assert ok, reason
        assert A.decision(game) == A.SCPDecision(human, scp.REZ)
        for viewer in (human, bot):
            assert session.get_client_state(viewer).scp["run"] == {
                "target": ["cell", str(cell)], "layer": door.id, "pending": "rez"}, viewer
        ok, reason, _events = A.apply(game, A.SCPAction(human, "decline", door.id))
        assert ok, reason
        assert anomaly.zone == ZoneType.GRAVEYARD, "the run passed the door and freed the anomaly"
        for viewer in (human, bot):
            assert session.get_client_state(viewer).scp["run"] is None
        await session_manager.remove_session(session.id)

    asyncio.run(run())


def test_a_state_with_no_viewer_is_the_public_view():
    """Regression (PLAN §4.14 item 10, SCP-8 step 4): a state asked for with no viewer (a spectator, ``/state``
    without ``player_id``, a replay frame) was the Foundation's own view: its hand, its face-down cards by name
    and ``foundation_reachable``, which a person playing the Insurgency could read."""
    async def run():
        session, human, bot = await new_session()
        game = session.game
        fid, iid = scp.foundation_id(game.state), scp.insurgency_id(game.state)
        rec(session, fid).update(ap=50, credits=50)
        anomaly = install(session, fid, F.SENTIENT_LOCKBOX, ("new",))
        layer = install(session, fid, F.BLAST_DOOR, ("cell", anomaly.state.scp_cell))
        asset = install(session, fid, F.SITE_DIRECTOR)
        hidden = [anomaly, layer, asset]
        hands = [game.state.objects[o] for seat in (fid, iid) for o in scp.hand_ids(game.state, seat)]
        assert hands and all(c.state.scp_facedown for c in hidden)
        session._record_frame(action=None)
        from src.server.routes.match import get_match_state
        for blob in (session.get_client_state(None).model_dump_json(),
                     (await get_match_state(session.id, None)).model_dump_json(),
                     json.dumps(session.replay_frames[-1].state)):
            for card in hidden:
                assert card.name not in blob, card.name
            for card in hands:
                assert card.id not in blob, (card.id, card.name)
        state = session.get_client_state(None).scp
        assert state["foundation_reachable"] is None and state["viewer_faction"] is None
        assert (state["me"]["faction"], state["opponent"]["faction"]) == (scp.FOUNDATION, scp.INSURGENCY)
        assert state["me"]["hand"] is None and state["opponent"]["hand"] is None
        assert state["me"]["hand_count"] == len(scp.hand_ids(game.state, fid))
        cell = next(c for c in state["me"]["cells"] if c["id"] == anomaly.state.scp_cell)
        assert cell["anomaly"]["name"] == "[FACE-DOWN]" and cell["layers"][0]["name"] == "[FACE-DOWN]"
        assert [a["name"] for a in state["me"]["assets"]] == ["[REDACTED]"]
        # A seat's own viewer is sent as before.
        own = session.get_client_state(fid).scp
        assert own["foundation_reachable"] is not None and own["me"]["hand"] is not None
        await session_manager.remove_session(session.id)

    asyncio.run(run())


def test_honeypot_cell_and_black_lodge_cell_carry_flavor_apart_from_their_rules():
    """Regression (PLAN §4.14 item 44): "Dressed as a fat Euclid" and "(deny the Foundation its containment
    supply)" were rules text, on every hover. Each is now the card's flavor, sent apart, where the card is seen."""
    from src.cards.scp import insurgency as I
    assert F.HONEYPOT_CELL.text == "TRAP. On access, deal 3 damage."
    assert F.HONEYPOT_CELL.flavor == "Dressed as a fat Euclid."
    assert I.BLACK_LODGE_CELL.text == "Identity. Begin with 1 extra Cell; your mill effects trash +1 card each."
    assert I.BLACK_LODGE_CELL.flavor == "Deny the Foundation its containment supply."

    async def run():
        response = await create_match(
            request=CreateMatchRequest(mode="human_vs_bot", game_mode="scp", ai_difficulty="medium",
                                       player_name="TestHuman", ai_deck_id="SCP_black_lodge_cell"),
            background_tasks=BackgroundTasks())
        session = session_manager.get_session(response.match_id)
        random.seed(2024)
        session.game.state.rng_seed = 2024
        await session.mode_adapter.setup_game(session)
        session.is_started = True
        human = response.player_id
        bot = next(p for p in session.player_ids if p != human)
        game = session.game
        rec(session, human).update(ap=50, credits=50)
        held = give(game, human, F.HONEYPOT_CELL)
        mine = session.get_client_state(human).scp
        card = next(c for c in mine["me"]["hand"] if c["id"] == held.id)
        assert (card["text"], card["flavor"]) == (F.HONEYPOT_CELL.text, F.HONEYPOT_CELL.flavor)
        placed = install(session, human, F.HONEYPOT_CELL, ("new",))
        mine = session.get_client_state(human).scp
        cell = next(c for c in mine["me"]["cells"] if c["id"] == placed.state.scp_cell)
        assert cell["anomaly"]["flavor"] == F.HONEYPOT_CELL.flavor
        for viewer in (human, bot, None):
            state = session.get_client_state(viewer).scp
            lodge = state["opponent"] if viewer == human else state["me"] if viewer == bot else state["opponent"]
            assert (lodge["identity"], lodge["identity_flavor"]) == ("Black Lodge Cell", I.BLACK_LODGE_CELL.flavor)
        theirs = session.get_client_state(bot).model_dump_json()
        assert F.HONEYPOT_CELL.flavor not in theirs, "a face-down card's flavor reaches no one who cannot see it"
        await session_manager.remove_session(session.id)

    asyncio.run(run())


# --- Step 2: a person's decisions wait for the person ------------------------------------------


def request(**fields):
    from src.server.models import PlayerActionRequest
    return PlayerActionRequest(**fields)


def offer(session, person, offer_id):
    """The person's ``scp.legal`` entry of that id; it fails when the server offers none."""
    legal = session.get_client_state(person).scp["legal"]
    found = [e for e in legal if e["id"] == offer_id]
    assert found, (offer_id, [e["id"] for e in legal])
    return found[0]


async def send(session, person, entry):
    """Send an offer's request as the client does: as the server wrote it, with the person's id."""
    return await session.handle_action(request(player_id=person, **entry["request"]))


async def settle(session):
    """Return once the person decides: the bot's turn is done, or it waits on the person's answer."""
    while (task := scp_mode.bot_turn(session)) is not None and not task.done() \
            and not scp_mode.waits_on_person(session):
        await asyncio.sleep(0)


def digest(session) -> tuple:
    from tests.test_scp_actions import scp_digest
    return scp_digest(session.game), len(session._game_log)


def test_the_person_picks_the_breaker_a_sentry_they_rezzed_trashes():
    async def run():
        session, human, bot = await new_session()
        game = session.game
        rec(session, human).update(ap=50, credits=50)
        anomaly = install(session, human, F.SENTIENT_LOCKBOX, ("new",))
        cell = anomaly.state.scp_cell
        team = install(session, human, F.RESPONSE_TEAM, ("cell", cell))
        end_persons_turn(session, human)
        rec(session, bot).update(ap=50, credits=50)
        from src.cards.scp import insurgency as I
        oldest, newest = install(session, bot, I.INFILTRATOR), install(session, bot, I.GHOST)
        ok, reason, _events = A.apply(game, A.SCPAction(bot, "infiltrate", place=("cell", cell)))
        assert ok, reason
        assert await send(session, human, offer(session, human, f"rez:{team.id}")) == (True, "Action accepted")
        assert team.state.scp_rezzed
        legal = session.get_client_state(human).scp["legal"]
        assert [(e["id"], e["label"]) for e in legal] == [
            (f"neutralize:{oldest.id}", f"Trash {oldest.name}"), (f"neutralize:{newest.id}", f"Trash {newest.name}")]
        assert all(scp_mode.to_action(game.state, request(player_id=human, **e["request"])).id == e["id"] for e in legal)
        assert session.get_client_state(human).scp["run"]["pending"] == "neutralize"
        assert await send(session, human, legal[1]) == (True, "Action accepted")
        assert (oldest.zone, newest.zone) == (ZoneType.BATTLEFIELD, ZoneType.GRAVEYARD), "the one the person named"
        assert session.get_client_state(human).scp["run"] is None
        await session_manager.remove_session(session.id)

    asyncio.run(run())


async def insurgency_session(seed=3):
    """A started match with the person in seat 1, the Insurgency, against the bot Foundation, built as the
    seats were before /create let a person pick the Insurgency (the bot is added first)."""
    session = await session_manager.create_session(mode="human_vs_bot", game_mode="scp")
    bot = session.add_player("Bot", is_ai=True)
    person = session.add_player("Person")
    random.seed(seed)
    await session.mode_adapter.setup_game(session)
    session.is_started = True
    assert scp.faction_of(session.game.state, person) == scp.INSURGENCY
    return session, person, bot


@pytest.mark.parametrize("answer", ["break", "decline"])
def test_a_person_insurgency_is_asked_to_break_a_rezzed_layer_and_letting_it_fire_ends_the_run(answer):
    """Regression (SCP-8 step 2): at a rezzed layer the person's own run could break, the server broke it for
    them; the person is now asked, and "Let it fire" lets the barrier end the run."""
    async def run():
        session, person, bot = await insurgency_session()
        game = session.game
        rec(session, bot).update(ap=50, credits=50)
        anomaly = install(session, bot, F.SENTIENT_LOCKBOX, ("new",))
        door = install(session, bot, F.BLAST_DOOR, ("cell", anomaly.state.scp_cell))
        door.state.scp_rezzed, door.state.scp_facedown = True, False  # rezzed earlier, as the engine rezzes
        rec(session, person).update(ap=50, credits=50)
        from src.cards.scp import insurgency as I
        install(session, person, I.INFILTRATOR)
        rec(session, person)["credits"] = 10
        run_it = offer(session, person, f"infiltrate:cell/{anomaly.state.scp_cell}")
        assert await send(session, person, run_it) == (True, "Action accepted")
        state = session.get_client_state(person).scp
        assert A.decision(game) == A.SCPDecision(person, scp.BREAK), "the person decides the break"
        assert state["run"]["layer"] == door.id and state["run"]["pending"] == scp.BREAK
        assert [(e["id"], e["label"]) for e in state["legal"]] == [
            (f"break:{door.id}", "Break Blast Door: 2 Cells"), (f"decline:{door.id}", "Let Blast Door fire")]
        assert anomaly.zone == ZoneType.BATTLEFIELD and rec(session, person)["credits"] == 10, "nothing answered yet"
        assert session.get_client_state(bot).scp["legal"] == [], "the bot is offered nothing"
        assert await send(session, person, offer(session, person, f"{answer}:{door.id}")) == (True, "Action accepted")
        if answer == "break":
            assert anomaly.zone == ZoneType.GRAVEYARD and rec(session, person)["credits"] == 8
        else:
            assert anomaly.zone == ZoneType.BATTLEFIELD and rec(session, person)["credits"] == 10
            session.get_client_state(person)
            assert session._game_log[-1].text == "Blast Door ended the run"
        assert A.decision(game) == A.SCPDecision(person, A.MAIN) and session.get_client_state(person).scp["run"] is None
        await session_manager.remove_session(session.id)

    asyncio.run(run())


def test_a_layer_goes_where_the_person_plays_it_and_a_layer_with_no_place_is_refused():
    async def run():
        session, human, _bot = await new_session()
        game = session.game
        rec(session, human).update(ap=50, credits=50)
        door = give(game, human, F.BLAST_DOOR)
        assert await send(session, human, offer(session, human, f"play:{door.id}:central/hq")) == \
            (True, "Action accepted")
        assert rec(session, human)["centrals"]["hq"] == [door.id] and rec(session, human)["cells"] == []

        # Regression: SCP-4's stopgap put a layer with no place on the newest cell, or a new one.
        bulkhead = give(game, human, F.REINFORCED_BULKHEAD)
        before = digest(session)
        ok, msg = await session.handle_action(request(action_type="SCP_PLAY", player_id=human, card_id=bulkhead.id))
        assert (ok, msg) == (False, "Choose where it goes")
        assert digest(session) == before and bulkhead.zone == ZoneType.HAND

        # An anomaly to an empty walled cell lands there; the offer names the cell.
        first = install(session, human, F.SENTIENT_LOCKBOX, ("new",))
        cell = first.state.scp_cell
        install(session, human, F.CONTAINMENT_FIELD, ("cell", cell))
        first.state.scp_advancement = F.SENTIENT_LOCKBOX.scp_threshold
        assert scp.contain(game, human, first.id)[0]
        vault = give(game, human, F.SEALED_VAULT)
        places = sorted(e["id"] for e in session.get_client_state(human).scp["legal"]
                        if e["id"].startswith(f"play:{vault.id}:"))
        assert places == [f"play:{vault.id}:cell/{cell}", f"play:{vault.id}:new"]
        assert await send(session, human, offer(session, human, f"play:{vault.id}:cell/{cell}")) == \
            (True, "Action accepted")
        assert vault.state.scp_cell == cell and len(rec(session, human)["cells"]) == 1
        await session_manager.remove_session(session.id)

    asyncio.run(run())


def test_the_person_activates_site_director_from_its_offer():
    async def run():
        session, human, _bot = await new_session()
        game = session.game
        r = rec(session, human)
        r.update(ap=4, credits=5)
        director = install(session, human, F.SITE_DIRECTOR)
        r.update(ap=4, credits=5)
        hand = len(scp.hand_ids(game.state, human))
        entry = offer(session, human, f"activate:{director.id}")
        assert entry["request"] == {"action_type": "SCP_ACTIVATE", "card_id": director.id}
        assert entry["disabled_reason"] is None
        assert await send(session, human, entry) == (True, "Action accepted")
        assert (len(scp.hand_ids(game.state, human)), r["ap"], r["credits"]) == (hand + 1, 3, 4)
        r["credits"] = 0
        assert offer(session, human, f"activate:{director.id}")["disabled_reason"] == "Not enough Funding"
        await session_manager.remove_session(session.id)

    asyncio.run(run())


def test_a_persons_refusal_for_money_names_the_board_s_money():
    """Regression (PLAN §4.14 item 10): a disabled Advance and its refused request said "Insufficient credits"."""
    async def run():
        session, human, _bot = await new_session()
        rec(session, human).update(ap=4, credits=5)
        anomaly = install(session, human, F.SENTIENT_LOCKBOX, ("new",))
        rec(session, human)["credits"] = 0
        entry = offer(session, human, f"advance:{anomaly.id}")
        assert entry["disabled_reason"] == "Not enough Funding"
        assert await send(session, human, entry) == (False, "Not enough Funding")
        await session_manager.remove_session(session.id)

    asyncio.run(run())


def test_a_request_from_a_seat_that_is_not_deciding_is_refused_and_changes_nothing():
    async def run():
        session, human, bot = await new_session()
        game = session.game
        rec(session, human).update(ap=50, credits=50)
        anomaly = install(session, human, F.SENTIENT_LOCKBOX, ("new",))
        cell = anomaly.state.scp_cell
        door = install(session, human, F.BLAST_DOOR, ("cell", cell))
        before = digest(session)
        assert await session.handle_action(request(action_type="SCP_GAIN", player_id=bot)) == \
            (False, "Not your turn to act")
        assert digest(session) == before

        end_persons_turn(session, human)
        rec(session, bot).update(ap=50, credits=50)
        ok, reason, _events = A.apply(game, A.SCPAction(bot, "infiltrate", place=("cell", cell)))
        assert ok, reason
        before = digest(session)
        assert await session.handle_action(request(action_type="SCP_GAIN", player_id=human)) == \
            (False, "A run is in progress")
        assert await session.handle_action(request(action_type="SCP_DRAW", player_id=bot)) == \
            (False, "Not your turn to act")
        assert await session.handle_action(request(action_type="SCP_ACTIVATE", player_id=human,
                                                   ability_id=f"rez:{anomaly.id}")) == \
            (False, "Not the layer being met")
        assert digest(session) == before and A.decision(game) == A.SCPDecision(human, scp.REZ)
        assert await send(session, human, offer(session, human, f"decline:{door.id}")) == (True, "Action accepted")
        await session_manager.remove_session(session.id)

    asyncio.run(run())


def test_a_match_finished_during_a_prompt_ends_the_bot_turn(monkeypatch):
    from src.cards.scp import insurgency as I
    from src.server.routes.match import concede_match

    monkeypatch.setattr(scp_mode, "PERSON_RECHECK_S", 0.05)

    async def run():
        session, human, bot = await new_session()
        rec(session, human).update(ap=50, credits=50)
        rec(session, bot).update(ap=50, credits=50)
        anomaly = install(session, human, F.SENTIENT_LOCKBOX, ("new",))
        install(session, human, F.BLAST_DOOR, ("cell", anomaly.state.scp_cell))
        anomaly.state.scp_advancement = 3
        for cd in (I.INFILTRATOR, I.GHOST, I.GHOST):
            install(session, bot, cd)
        rec(session, human)["credits"], rec(session, bot)["credits"] = 10, 10
        assert await session.handle_action(request(action_type="SCP_END_TURN", player_id=human)) == \
            (True, "Turn ended")
        await settle(session)
        task = scp_mode.bot_turn(session)
        assert not task.done() and scp_mode.waits_on_person(session)
        await concede_match(session.id, human)
        await asyncio.wait_for(task, 5)
        assert session.is_finished and task.exception() is None
        await session_manager.remove_session(session.id)

    asyncio.run(run())


def test_every_offer_at_every_decision_kind_maps_back_to_its_id():
    """Seeded matches of seeded random offers, the person answering each prompt the bot's turn brings:
    seed 11 meets two rez prompts, and seed 1 with Draw weighted up meets end-of-turn discards."""
    async def walk(seed, draw_weight):
        session, human, _bot = await new_session(seed=seed)
        game = session.game
        rng = random.Random(seed)
        kinds = set()
        for _ in range(400):
            if game.is_game_over():
                break
            d = A.decision(game)
            assert d.seat == human, d
            kinds.add(d.kind)
            legal = session.get_client_state(human).scp["legal"]
            for entry in legal:
                action = scp_mode.to_action(game.state, request(player_id=human, **entry["request"]))
                assert action.id == entry["id"], entry
            enabled = [e for e in legal if not e["disabled_reason"]]
            weights = [0.5 if e["kind"] == "end_turn" else 20 if e["kind"] == "contain"
                       else draw_weight if e["kind"] == "draw" else 1 for e in enabled]
            ok, msg = await send(session, human, rng.choices(enabled, weights)[0])
            assert ok, msg
            await settle(session)
        assert game.is_game_over()
        await session_manager.remove_session(session.id)
        return kinds

    kinds = asyncio.run(walk(11, 1)) | asyncio.run(walk(1, 8))
    assert kinds == {A.MAIN, scp.REZ, A.DISCARD}, kinds
