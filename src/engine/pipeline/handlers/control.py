"""
Control-change handler.
"""

from ...types import Event, GameState


def _handle_gain_control(event: Event, state: GameState):
    """Handle GAIN_CONTROL event (controller change, usually temporary)."""
    object_id = event.payload.get("object_id")
    new_controller = event.payload.get("new_controller")
    duration = event.payload.get("duration", "end_of_turn")
    if isinstance(duration, str):
        d = duration.strip().lower().replace(" ", "_")
        if d in {"until_end_of_turn", "until_eot", "eot"}:
            duration = "end_of_turn"

    if not object_id or object_id not in state.objects or not new_controller:
        return

    obj = state.objects[object_id]
    if duration == "end_of_turn" and not hasattr(obj.state, "_restore_controller_eot"):
        obj.state._restore_controller_eot = obj.controller

    obj.controller = new_controller

    # A new controller has not controlled it since their most recent turn
    # began (CR 302.6): the flag says so, and the stamp says when control
    # changed, which mana.summoning_sick compares with the turn's start.
    obj.state.summoning_sickness = True
    obj.state._controlled_since = state.next_timestamp()
