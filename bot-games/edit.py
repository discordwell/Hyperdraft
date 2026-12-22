def edit(path, *pairs):
    s = open(path).read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, s.count(a), a[:80])
        s = s.replace(a, b)
    open(path, "w").write(s)

edit("src/server/session.py",
 ("from .modes import get_server_mode_adapter\n\nif TYPE", "from .bot_room import give_way\nfrom .modes import get_server_mode_adapter\n\nif TYPE"),
 ("    # Callbacks\n    on_state_change: Optional[Callable[[str, dict], Any]] = None\n",
  "    # Callbacks\n    on_state_change: Optional[Callable[[str, dict], Any]] = None\n\n"
  "    # The event loop this game is played on when it is not the server's own (bot against bot, bot_room.py): whoever\n"
  "    # reads or changes the game goes through ``bot_room.at(session.home, ...)``.\n"
  "    home: Optional[asyncio.AbstractEventLoop] = None\n"),
 ("        self._state_seq += 1\n        return self._state_seq\n",
  "        self._state_seq += 1\n        return self._state_seq\n\n"
  "    def next_state(self, player_id: Optional[str] = None) -> GameStateResponse:\n"
  "        \"\"\"The state as ``player_id`` sees it now, numbered as the next one sent.\"\"\"\n"
  "        state = self.get_client_state(player_id)\n"
  "        state.state_seq = self.next_state_seq()\n"
  "        return state\n"),
 ("            if should_delay:\n                await asyncio.sleep(self.spectator_delay_ms / 1000.0)\n",
  "            if should_delay:\n                await asyncio.sleep(self.spectator_delay_ms / 1000.0)\n        await give_way(self)\n"),
)
edit("src/server/modes/base.py",
 ("from src.server.models import GameLogEntry\n", "from src.server.bot_room import give_way\nfrom src.server.models import GameLogEntry\n"),
 ("            await broadcast_state(session)\n\n    # --- Action handling", "            await broadcast_state(session)\n            await give_way(session)\n\n    # --- Action handling"),
)
edit("src/server/modes/clankers.py",
 ("from src.server.models import GameLogEntry\n", "from src.server.bot_room import give_way\nfrom src.server.models import GameLogEntry\n"),
 ("                if session.spectator_delay_ms > 0:\n                    await asyncio.sleep(session.spectator_delay_ms / 1000.0)\n            return\n",
  "                if session.spectator_delay_ms > 0:\n                    await asyncio.sleep(session.spectator_delay_ms / 1000.0)\n                await give_way(session)\n            return\n"),
)
edit("src/server/modes/cats.py",
 ("from src.server.models import GameLogEntry\n", "from src.server.bot_room import give_way\nfrom src.server.models import GameLogEntry\n"),
 ("                await asyncio.sleep(session.spectator_delay_ms / 1000.0)\n",
  "                await asyncio.sleep(session.spectator_delay_ms / 1000.0)\n            await give_way(session)\n"),
)
edit("src/server/routes/bot_game.py",
 ("from .. import agents\n", "from .. import agents, bot_room\n"),
 ('''    if "claude_code" in (request.bot1_brain.value, request.bot2_brain.value):
        agents.refuse_unless_allowed()
''', '''    # An Ultra seat is played from outside too, except in Cats; with no agent the game would wait for it for ever.
    ultra = "ultra" in (request.bot1_difficulty.value, request.bot2_difficulty.value) and request.mode != "cats"
    if ultra or "claude_code" in (request.bot1_brain.value, request.bot2_brain.value):
        agents.refuse_unless_allowed()
    bot_room.refuse_when_full()
'''),
 ("    # Start game in background with delay\n    background_tasks.add_task(\n        run_bot_game,\n        session\n    )\n",
  "    # Start game in background with delay\n    background_tasks.add_task(bot_room.play, session, run_bot_game)\n"),
 ("                break\n\n        # Store completed replay\n", "                break\n\n            await bot_room.give_way(session)\n\n        # Store completed replay\n"),
 ("    return session.get_client_state()\n", "    return await bot_room.at(session.home, session.get_client_state)\n"),
)
edit("src/server/routes/match.py",
 ("from .. import agents, replay_archive, ultra_telemetry\n", "from .. import agents, bot_room, replay_archive, ultra_telemetry\n"),
 ('''    if session.is_started:
        raise HTTPException(status_code=400, detail="Match already started")

    # Start the game in background
    background_tasks.add_task(run_game_session, session)
''', '''    if session.is_started or session.home is not None:
        raise HTTPException(status_code=400, detail="Match already started")

    # Start the game in background
    if session.mode == "bot_vs_bot":
        bot_room.refuse_when_full()
        background_tasks.add_task(bot_room.play, session, run_game_session)
    else:
        background_tasks.add_task(run_game_session, session)
'''),
 ('''        await session.run_until_human_input()
    except Exception as e:
''', '''        await session.run_until_human_input()
    except asyncio.CancelledError:
        # finish_match cancels the question the match waits on. When that is the opening hand (a match conceded there, or
        # lost there with too few cards to draw), it ends start_game; let through, it would fail the /start request this
        # runs behind, and with it the visitor's connection.
        if not session.is_finished:
            raise
    except Exception as e:
'''),
 ('''    state = session.get_client_state(player_id)
    state.state_seq = session.next_state_seq()
    return state


@router.post("/{match_id}/action"''', '''    return await bot_room.at(session.home, session.next_state, player_id)


@router.post("/{match_id}/action"'''),
 ('''    session = session_manager.get_session(match_id)
    if not session:
        raise HTTPException(status_code=404, detail="Match not found")

    if session.game.is_game_over():
        session.finish_match()
        raise HTTPException(status_code=400, detail="Game is finished")

    # Capture turn/phase''', '''    session = session_manager.get_session(match_id)
    if not session:
        raise HTTPException(status_code=404, detail="Match not found")
    return await bot_room.at(session.home, _take_action, session, action)


async def _take_action(session: GameSession, action: PlayerActionRequest) -> ActionResultResponse:
    if session.game.is_game_over():
        session.finish_match()
        raise HTTPException(status_code=400, detail="Game is finished")

    # Capture turn/phase'''),
 ("                match_id=match_id,\n                player_id=action.player_id,\n", "                match_id=session.id,\n                player_id=action.player_id,\n"),
 ('decision logging failed for match={match_id}: {exc}', 'decision logging failed for match={session.id}: {exc}'),
 ('''    # Get updated state
    new_state = session.get_client_state(action.player_id)
    new_state.state_seq = session.next_state_seq()

    return ActionResultResponse(
        success=True,
        message=message,
        new_state=new_state
    )
''', '''    return ActionResultResponse(
        success=True,
        message=message,
        new_state=session.next_state(action.player_id)
    )

'''),
 ('''    session = session_manager.get_session(match_id)
    if not session:
        raise HTTPException(status_code=404, detail="Match not found")

    if session.game.is_game_over():
        session.finish_match()
        raise HTTPException(status_code=400, detail="Game is finished")

    # Check there's''', '''    session = session_manager.get_session(match_id)
    if not session:
        raise HTTPException(status_code=404, detail="Match not found")
    return await bot_room.at(session.home, _take_choice, session, request)


async def _take_choice(session: GameSession, request: SubmitChoiceRequest) -> ChoiceResultResponse:
    if session.game.is_game_over():
        session.finish_match()
        raise HTTPException(status_code=400, detail="Game is finished")

    # Check there's'''),
 ('''    # Get updated state
    new_state = session.get_client_state(request.player_id)
    new_state.state_seq = session.next_state_seq()

    return ChoiceResultResponse(
        success=True,
        message="Choice submitted",
        new_state=new_state,
''', '''    return ChoiceResultResponse(
        success=True,
        message="Choice submitted",
        new_state=session.next_state(request.player_id),
'''),
 ('''    session = session_manager.get_session(match_id)
    if not session:
        raise HTTPException(status_code=404, detail="Match not found")

    pending_choice = session.game.get_pending_choice()
    if not pending_choice:
        return {"pending_choice": None}
''', '''    session = session_manager.get_session(match_id)
    if not session:
        raise HTTPException(status_code=404, detail="Match not found")
    return await bot_room.at(session.home, _asked, session, player_id)


def _asked(session: GameSession, player_id: Optional[str]) -> dict:
    pending_choice = session.game.get_pending_choice()
    if not pending_choice:
        return {"pending_choice": None}
'''),
 ('''    session = session_manager.get_session(match_id)
    if not session:
        raise HTTPException(status_code=404, detail="Match not found")

    if session.is_finished:
        raise HTTPException(status_code=400, detail="Game is already finished")
''', '''    session = session_manager.get_session(match_id)
    if not session:
        raise HTTPException(status_code=404, detail="Match not found")
    return await bot_room.at(session.home, _concede, session, player_id)


async def _concede(session: GameSession, player_id: str) -> dict:
    if session.is_finished:
        raise HTTPException(status_code=400, detail="Game is already finished")
'''),
)
edit("src/server/main.py",
 ("from . import auto_repair, pictures, spectator, strategy_doc\n", "from . import auto_repair, bot_room, pictures, spectator, strategy_doc\n"),
 ('''        async def on_state_change(pid, state):
            state['state_seq'] = session.next_state_seq()
            socket_id = session.player_sockets.get(pid)
''', '''        async def send(pid, state):
            socket_id = session.player_sockets.get(pid)
'''),
 ('''        session.on_state_change = on_state_change

        # Send current game state
        state = session.get_client_state(player_id)
        state.state_seq = session.next_state_seq()
''', '''        server = asyncio.get_running_loop()

        async def on_state_change(pid, state):
            state['state_seq'] = session.next_state_seq()
            await bot_room.at(server, send, pid, state)  # the sockets are the server's

        session.on_state_change = on_state_change

        # Send current game state
        state = await bot_room.at(session.home, session.next_state, player_id)
'''),
 ("        success, message = await session.handle_action(action)\n", "        success, message = await bot_room.at(session.home, session.handle_action, action)\n"),
 ('''            for pid, socket_id in session.player_sockets.items():
                state = session.get_client_state(pid)
                state.state_seq = session.next_state_seq()
''', '''            for pid, socket_id in list(session.player_sockets.items()):
                state = await bot_room.at(session.home, session.next_state, pid)
'''),
 ("        state = session.get_client_state()\n", "        state = await bot_room.at(session.home, session.get_client_state)\n"),
)
edit("src/server/replay_archive.py",
 ("import os\nimport time\n", "import os\nimport threading\nimport time\n"),
 ("log = logging.getLogger(__name__)\n", "log = logging.getLogger(__name__)\n_index_lock = threading.Lock()  # matches end in the server's thread and in the bot room's\n"),
)
