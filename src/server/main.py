"""
Hyperdraft API Server

FastAPI application with Socket.IO for real-time game updates.
"""

import asyncio
import os
from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import socketio

from .routes import (
    match_router, cards_router, bot_game_router,
    deckbuilder_router, pokemon_gatherer_router, spectate_router,
    admin_router,
)
from .routes.wiki import router as wiki_router
from . import auto_repair, spectator, strategy_doc
from .cache_headers import NO_CACHE, HashedFiles
from .ask import AskSettings
from .roguelike import mount_roguelikes

# Directories
PROJECT_ROOT = Path(__file__).parent.parent.parent
CARD_ART_DIR = PROJECT_ROOT / "assets" / "card_art"
FRONTEND_DIR = PROJECT_ROOT / "frontend" / "dist"
ROGUELIKE_DIR = PROJECT_ROOT / "roguelike"
from .session import session_manager
from .models import WSJoinMatch, PlayerActionRequest


# =============================================================================
# Socket.IO Setup
# =============================================================================

# Create Socket.IO server
sio = socketio.AsyncServer(
    async_mode='asgi',
    cors_allowed_origins='*',
    logger=True,
    engineio_logger=False
)


@sio.event
async def connect(sid, environ):
    """Handle client connection."""
    print(f"Client connected: {sid}")
    await sio.emit('connected', {'sid': sid}, to=sid)


@sio.event
async def disconnect(sid):
    """Handle client disconnection."""
    print(f"Client disconnected: {sid}")

    # Find and clean up any sessions this socket was in
    result = session_manager.get_session_by_socket(sid)
    if result:
        session, player_id = result
        session.disconnect_socket(sid)

        # Notify other players
        for pid, other_sid in session.player_sockets.items():
            await sio.emit('player_disconnected', {
                'player_id': player_id
            }, to=other_sid)


@sio.event
async def join_match(sid, data):
    """
    Join a match room.

    Expected data: { match_id: string, player_id: string }
    """
    try:
        match_id = data.get('match_id')
        player_id = data.get('player_id')

        if not match_id or not player_id:
            await sio.emit('error', {
                'message': 'match_id and player_id required'
            }, to=sid)
            return

        session = session_manager.get_session(match_id)
        if not session:
            await sio.emit('error', {
                'message': 'Match not found'
            }, to=sid)
            return

        # Connect socket to session
        session.connect_socket(player_id, sid)

        # Join Socket.IO room for this match
        await sio.enter_room(sid, f"match_{match_id}")

        # Set up state change callback. Per-socket emit covers the active
        # match participant; the room emit covers live spectators who joined
        # `match_{match_id}` without a player_id of their own. We gate the
        # room emit on bot_vs_bot to avoid leaking hidden-info (the AI's
        # perspective of a human-vs-bot match would expose the human's hand
        # to anyone in the room).
        async def on_state_change(pid, state):
            state['state_seq'] = session.next_state_seq()
            socket_id = session.player_sockets.get(pid)
            if socket_id:
                await sio.emit('game_state', state, to=socket_id)
            if session.mode == "bot_vs_bot":
                await sio.emit('game_state', state, room=f"match_{match_id}")

        session.on_state_change = on_state_change

        # Send current game state
        state = session.get_client_state(player_id)
        state.state_seq = session.next_state_seq()
        await sio.emit('game_state', state.model_dump(), to=sid)

        # Notify room
        await sio.emit('player_joined', {
            'player_id': player_id,
            'match_id': match_id
        }, room=f"match_{match_id}")

    except Exception as e:
        print(f"Error in join_match: {e}")
        await sio.emit('error', {'message': str(e)}, to=sid)


@sio.event
async def leave_match(sid, data):
    """
    Leave a match room.

    Expected data: { match_id: string }
    """
    match_id = data.get('match_id')
    if match_id:
        await sio.leave_room(sid, f"match_{match_id}")

        session = session_manager.get_session(match_id)
        if session:
            player_id = session.disconnect_socket(sid)
            if player_id:
                await sio.emit('player_left', {
                    'player_id': player_id
                }, room=f"match_{match_id}")


@sio.event
async def player_action(sid, data):
    """
    Handle a player action via WebSocket.

    Expected data: PlayerActionRequest format
    """
    try:
        match_id = data.get('match_id')
        if not match_id:
            await sio.emit('error', {'message': 'match_id required'}, to=sid)
            return

        session = session_manager.get_session(match_id)
        if not session:
            await sio.emit('error', {'message': 'Match not found'}, to=sid)
            return

        # Build action request
        action = PlayerActionRequest(
            action_type=data.get('action_type', 'PASS'),
            player_id=data.get('player_id', ''),
            card_id=data.get('card_id'),
            targets=data.get('targets', []),
            x_value=data.get('x_value', 0),
            ability_id=data.get('ability_id'),
            source_id=data.get('source_id'),
            attackers=data.get('attackers', []),
            blockers=data.get('blockers', []),
            cell=data.get('cell'),
            biome_index=data.get('biome_index'),
            action_kind=data.get('action_kind'),
        )

        success, message = await session.handle_action(action)

        if success:
            # Broadcast updated state to all players in match
            for pid, socket_id in session.player_sockets.items():
                state = session.get_client_state(pid)
                state.state_seq = session.next_state_seq()
                await sio.emit('game_state', state.model_dump(), to=socket_id)
        else:
            await sio.emit('action_error', {
                'success': False,
                'message': message
            }, to=sid)

    except Exception as e:
        print(f"Error in player_action: {e}")
        await sio.emit('error', {'message': str(e)}, to=sid)


@sio.event
async def spectate_game(sid, data):
    """
    Start spectating a bot game.

    Expected data: { game_id: string }
    """
    game_id = data.get('game_id')
    if not game_id:
        await sio.emit('error', {'message': 'game_id required'}, to=sid)
        return

    # Join spectator room
    await sio.enter_room(sid, f"spectate_{game_id}")

    # Get current state
    from .routes.bot_game import active_bot_games
    session = active_bot_games.get(game_id)
    if session:
        state = session.get_client_state()
        await sio.emit('game_state', state.model_dump(), to=sid)
    else:
        await sio.emit('error', {'message': 'Game not found'}, to=sid)


@sio.event
async def stop_spectating(sid, data):
    """Stop spectating a game."""
    game_id = data.get('game_id')
    if game_id:
        await sio.leave_room(sid, f"spectate_{game_id}")


# =============================================================================
# FastAPI Application
# =============================================================================

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan manager."""
    # Startup
    print("Hyperdraft API Server starting...")

    # Seed the writable strategy-doc volume from the shipped docs/strategy
    # baseline on first boot; safe-idempotent on subsequent boots (existing
    # files preserved so LLM-pilot edits from past matches survive).
    strategy_doc.bootstrap()

    # Phase 3: auto-repair cadence (no-op when REPAIR_ENABLED is false).
    repair_task = asyncio.create_task(auto_repair.cadence_loop())

    # Phase 4: spectator demo supervisor (no-op when HYPERDRAFT_SPECTATOR_ENABLED
    # is false; the loop polls is_enabled() each tick so it picks up runtime toggles).
    await spectator.start()

    try:
        yield
    finally:
        # Shutdown
        print("Hyperdraft API Server shutting down...")
        await spectator.stop()
        repair_task.cancel()
        try:
            await repair_task
        except (asyncio.CancelledError, Exception):  # noqa: BLE001
            pass
        await auto_repair.shutdown()


# Create FastAPI app
app = FastAPI(
    title="Hyperdraft API",
    description="MTG Arena-style game API with real-time updates",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, restrict to your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount routers
app.include_router(match_router, prefix="/api")
app.include_router(cards_router, prefix="/api")
app.include_router(bot_game_router, prefix="/api")
app.include_router(deckbuilder_router, prefix="/api")
app.include_router(pokemon_gatherer_router, prefix="/api")
app.include_router(spectate_router, prefix="/api")
app.include_router(admin_router, prefix="/api")
app.include_router(wiki_router, prefix="/api")

# Mount static files for card art
if CARD_ART_DIR.exists():
    app.mount("/api/card-art", StaticFiles(directory=str(CARD_ART_DIR)), name="card-art")

# The roguelike shelf's games (YARD builds), before the SPA's catch-all below. Their art is read from the host's
# art-runs (mounted read-only in production), their run logs go to the run log service (compose's `runlog`), and their
# ask is set by the HYPERDRAFT_YARD_ASK* environment (src/server/ask.py), its day's count kept on the storage volume.
mount_roguelikes(
    app,
    ROGUELIKE_DIR,
    art_root=Path(os.environ.get("HYPERDRAFT_YARD_ART_ROOT", str(PROJECT_ROOT / "art-runs"))),
    runlog_service=os.environ.get("HYPERDRAFT_YARD_RUNLOG_URL") or None,
    ask=AskSettings.from_env(os.environ, day_file=PROJECT_ROOT / "storage" / "yard-ask-day.json"),
)


# Health check endpoint
@app.get("/api/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "service": "hyperdraft-api"}

# Back-compat health check (older clients call /health)
@app.get("/health")
async def health_check_legacy():
    """Health check endpoint (legacy path)."""
    return {"status": "healthy", "service": "hyperdraft-api"}


# Serve frontend if built
if FRONTEND_DIR.exists():
    # Mount frontend assets
    app.mount("/assets", HashedFiles(directory=str(FRONTEND_DIR / "assets")), name="frontend-assets")

    @app.get("/")
    async def serve_spa_root():
        """Serve the SPA index.html for root."""
        return FileResponse(FRONTEND_DIR / "index.html", headers=NO_CACHE)

    @app.get("/{full_path:path}")
    async def serve_spa(request: Request, full_path: str):
        """Serve the SPA for all non-API routes."""
        # Never mask API / Socket.IO paths with a 200 SPA response.
        if full_path == "api" or full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="Not found")
        if full_path == "socket.io" or full_path.startswith("socket.io/"):
            raise HTTPException(status_code=404, detail="Not found")

        # Check if it's a static file
        static_file = FRONTEND_DIR / full_path
        if static_file.exists() and static_file.is_file():
            return FileResponse(static_file, headers=NO_CACHE if static_file.suffix == ".html" else None)

        # Return index.html for SPA routing
        return FileResponse(FRONTEND_DIR / "index.html", headers=NO_CACHE)
else:
    @app.get("/")
    async def root():
        """Root endpoint with API info (no frontend built)."""
        return {
            "name": "Hyperdraft API",
            "version": "1.0.0",
            "docs": "/docs",
            "health": "/api/health",
            "note": "Frontend not built. Run 'cd frontend && npm run build' to serve frontend."
        }


# Mount Socket.IO
socket_app = socketio.ASGIApp(sio, app)


# For running with uvicorn directly
def create_app():
    """Create the ASGI application."""
    return socket_app


# Main entry point
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "src.server.main:socket_app",
        host="0.0.0.0",
        port=8030,
        reload=True
    )
