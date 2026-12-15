"""
Finance TCG — Combat Manager

Implements declare-attackers / declare-blockers / simultaneous-damage-resolution
for the Finance game.

Combat flow (called from FinanceTurnManager during TRADING_SESSION):
    1. get_legal_attackers(player_id)    → list of attackable Trader object IDs
    2. declare_attackers(player_id, ids) → tap each, emit ATTACK_DECLARED
    3. get_legal_blockers(player_id, attacker_ids)  → list of blockable Trader IDs
    4. declare_blockers(player_id, blocks)  → blocks = {attacker_id: blocker_id}
    5. resolve_combat_damage(attacker_ids, blocks, defending_player_id)
       → simultaneous damage, lethal → OBJECT_DESTROYED

Key rules:
  - Damage persists (does NOT reset at Market Close).
  - Lethal: damage >= Defense Rating → Trader is Liquidated (OBJECT_DESTROYED).
  - A blocked attacker's damage goes to its blocker only. With trample, the
    Aggression above the blocker's Defense Rating also hits the defending
    player's Capital Reserve.
  - Unblocked attacker deals full Aggression to opponent's Capital Reserve.
  - Summoning sickness: Traders with obj.state.summoning_sickness=True cannot
    attack; their controller's Pre-Market clears it.
"""

from __future__ import annotations

import logging
from typing import TYPE_CHECKING, Optional

from .queries import get_power, get_toughness, has_ability
from .types import (
    CardType,
    Event,
    EventType,
    GameState,
    GameObject,
    ZoneType,
)

if TYPE_CHECKING:
    from .pipeline import EventPipeline

logger = logging.getLogger(__name__)


def _power(obj: GameObject, state: GameState) -> int:
    return int(get_power(obj, state) or 0)


def _toughness(obj: GameObject, state: GameState) -> int:
    return int(get_toughness(obj, state) or 0)


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _is_fin_trader(obj: GameObject) -> bool:
    """Return True if *obj* is a FIN_TRADER on the battlefield."""
    if obj is None:
        return False
    if obj.zone != ZoneType.BATTLEFIELD:
        return False
    return CardType.FIN_TRADER in obj.characteristics.types


def _battlefield_objects(state: GameState) -> list[GameObject]:
    """Iterate objects on the battlefield."""
    bf = state.zones.get("battlefield")
    if not bf:
        return []
    return [obj for oid in bf.objects if (obj := state.objects.get(oid)) is not None]


# ---------------------------------------------------------------------------
# FinanceCombatManager
# ---------------------------------------------------------------------------

class FinanceCombatManager:
    """Combat manager for Finance TCG.

    The pipeline is required: it routes DAMAGE / LIFE_CHANGE events through
    card interceptors and applies them. ``create_combat_manager`` builds the
    manager without one, and ``Game._connect_subsystems`` sets it.

    Typical call sequence per Trading Session:
        attackers = mgr.get_legal_attackers(active_player_id)
        # (AI / player picks a subset)
        await mgr.declare_attackers(active_player_id, chosen_attacker_ids)

        blockers = mgr.get_legal_blockers(defending_player_id, chosen_attacker_ids)
        # (AI / player assigns blocks: {attacker_id: blocker_id})
        await mgr.declare_blockers(defending_player_id, blocks_dict)

        await mgr.resolve_combat_damage(chosen_attacker_ids, blocks_dict, defending_player_id)
    """

    def __init__(self, state: GameState, pipeline: "EventPipeline" = None) -> None:
        self.state = state
        self.pipeline = pipeline

    # ------------------------------------------------------------------
    # Public query helpers
    # ------------------------------------------------------------------

    def get_legal_attackers(self, player_id: str) -> list[str]:
        """Return object IDs that can legally attack this turn.

        Requirements:
          - On the battlefield
          - Type FIN_TRADER
          - Controlled by player_id
          - Not tapped
          - No summoning sickness
          - No card has said it cannot attack this turn
            (``fin_cant_attack_<id>``, a turn flag)
        """
        legal: list[str] = []
        for obj in _battlefield_objects(self.state):
            if obj.controller != player_id:
                continue
            if not _is_fin_trader(obj):
                continue
            if obj.state.tapped:
                continue
            if obj.state.summoning_sickness:
                continue
            if self.state.turn_data.get(f"fin_cant_attack_{obj.id}"):
                continue
            legal.append(obj.id)
        return legal

    def get_legal_blockers(self, player_id: str, attacker_ids: list[str]) -> list[str]:
        """Return object IDs that can legally block any of the given attackers.

        Requirements:
          - On the battlefield
          - Type FIN_TRADER
          - Controlled by player_id (the defending player)
          - Not tapped
          - No card has said it cannot block this turn
            (``fin_cant_block_<id>``, a turn flag)

        One blocker may only block one attacker; the caller handles the mapping.
        ``attacker_ids`` is accepted for future use (e.g. "can't be blocked"
        restrictions) but is not filtered here yet.
        """
        legal: list[str] = []
        for obj in _battlefield_objects(self.state):
            if obj.controller != player_id:
                continue
            if not _is_fin_trader(obj):
                continue
            if obj.state.tapped:
                continue
            if self.state.turn_data.get(f"fin_cant_block_{obj.id}"):
                continue
            legal.append(obj.id)
        return legal

    # ------------------------------------------------------------------
    # Declaration steps
    # ------------------------------------------------------------------

    async def declare_attackers(
        self, player_id: str, attacker_ids: list[str]
    ) -> list[Event]:
        """Tap each attacker and emit ATTACK_DECLARED per attacker.

        Silently skips IDs that are no longer legal (e.g. tapped between now
        and when the AI chose them). Returns the list of ATTACK_DECLARED events
        that were emitted.

        Bug #2/#18 fix v1 (still kept): set ``attacking=True`` on ALL attackers
        BEFORE emitting any ATTACK_DECLARED events, so that alpha-strike
        triggers (which count attacking traders at trigger time) see the final
        count for THIS call, not a partial one.

        Bug #2 fix v2 (new — sequential-call robustness): the v1 fix only made
        per-attacker triggers see the final count *within a single
        declare_attackers call*. If the harness or AI calls declare_attackers
        sequentially (one ID per call), the first call's ATTACK_DECLARED still
        sees count==1 and stamps a +3 PT_MOD; the second call's ATTACK_DECLARED
        sees count==2 and emits nothing — but the +3 from call 1 is "stuck"
        on the first attacker, which is no longer alone.

        After emitting per-attacker events we therefore call
        ``_cleanup_stale_alpha_pt_mods``: if the post-call attacker count is
        > 1, revoke any ``_tag='alpha_strike'`` PT_MOD entries on every
        attacking Trader for this player and clear
        ``fin_alpha_struck_alone_<player>``. This makes "alone is alone"
        robust regardless of declaration call pattern.
        """
        emitted: list[Event] = []
        legal = set(self.get_legal_attackers(player_id))

        # First pass: mark all valid attackers as tapped/attacking. This makes
        # rules.count_attacking_traders consistent across every trigger that fires
        # below — every per-attacker ATTACK_DECLARED handler sees the same
        # final attacker set, regardless of declaration order.
        valid_attackers: list[str] = []
        for aid in attacker_ids:
            if aid not in legal:
                logger.debug("finance_combat: skipping illegal attacker %s", aid)
                continue
            obj = self.state.objects.get(aid)
            if obj is None:
                continue
            obj.state.tapped = True
            obj.state.attacking = True
            valid_attackers.append(aid)

        # Second pass: emit ATTACK_DECLARED per attacker (alpha triggers see
        # the full set due to the first-pass marking).
        for aid in valid_attackers:
            ev = Event(
                type=EventType.ATTACK_DECLARED,
                payload={
                    "attacker_id": aid,
                    "attacking_player": player_id,
                    "is_finance": True,
                },
                source=aid,
                controller=player_id,
            )
            await self._emit(ev)
            emitted.append(ev)

        # Bug #2 sequential-call cleanup. Runs after every declare_attackers
        # call; it's a no-op when the cumulative attacker count is still 1
        # OR when no alpha PT_MODs exist (defensive).
        self._cleanup_stale_alpha_pt_mods(player_id)

        return emitted

    # ------------------------------------------------------------------
    # Bug #2 sequential-call helper
    # ------------------------------------------------------------------

    def _cleanup_stale_alpha_pt_mods(self, player_id: str) -> None:
        """Revoke ``_tag='alpha_strike'`` PT_MOD entries when multi-attack.

        Called at the end of ``declare_attackers`` and again at the start of
        ``resolve_combat_damage`` (defensive double-tap so an external caller
        skipping the post-declare hook still gets cleaned up).

        If the cumulative count of FIN_TRADERs with ``state.attacking=True``
        for ``player_id`` is > 1, the attacker is no longer "alone" — the +3
        Alpha Strike bonus must be revoked from every attacker that received
        it, AND the ``fin_alpha_struck_alone_<player_id>`` flag must be cleared
        so Tick Data Archive does not draw next turn for a non-solo attack.
        """
        # Count current attackers for this player.
        attacking_traders = [
            obj for obj in _battlefield_objects(self.state)
            if obj.controller == player_id
            and _is_fin_trader(obj)
            and getattr(obj.state, "attacking", False)
        ]
        if len(attacking_traders) <= 1:
            return  # alone — keep the +3 buff intact

        # Multi-attack — revoke any alpha-strike PT_MODs and clear the flag.
        for atk in attacking_traders:
            mods = getattr(atk.state, "pt_modifiers", None)
            if not mods:
                continue
            atk.state.pt_modifiers = [
                m for m in mods
                if not (m.get("_tag") == "alpha_strike"
                        and m.get("_source_id") == atk.id)
            ]
        # Clear the alone flag — it was set when count was momentarily 1
        # but the player has since added more attackers.
        flag_key = f"fin_alpha_struck_alone_{player_id}"
        if self.state.turn_data.get(flag_key):
            self.state.turn_data[flag_key] = False

    async def declare_blockers(
        self, player_id: str, blocks: dict[str, str]
    ) -> list[Event]:
        """Register blocking assignments and emit BLOCK_DECLARED per pair.

        ``blocks`` maps attacker_id → blocker_id. Each blocker may only appear
        once; duplicates are silently dropped (last-write-wins order is
        intentionally avoided — first occurrence wins to be deterministic).
        Returns the list of BLOCK_DECLARED events emitted.
        """
        emitted: list[Event] = []
        legal_blockers = set(self.get_legal_blockers(player_id, list(blocks.keys())))
        used_blockers: set[str] = set()

        for attacker_id, blocker_id in blocks.items():
            if blocker_id not in legal_blockers:
                logger.debug(
                    "finance_combat: illegal blocker %s for attacker %s",
                    blocker_id,
                    attacker_id,
                )
                continue
            if blocker_id in used_blockers:
                logger.debug(
                    "finance_combat: blocker %s already assigned, skipping duplicate",
                    blocker_id,
                )
                continue
            blocker = self.state.objects.get(blocker_id)
            if blocker is None:
                continue

            used_blockers.add(blocker_id)
            blocker.state.blocking = True

            ev = Event(
                type=EventType.BLOCK_DECLARED,
                payload={
                    "blocker_id": blocker_id,
                    "attacker_id": attacker_id,
                    "is_finance": True,
                },
                source=blocker_id,
                controller=player_id,
            )
            await self._emit(ev)
            emitted.append(ev)

        return emitted

    # ------------------------------------------------------------------
    # Damage resolution
    # ------------------------------------------------------------------

    async def resolve_combat_damage(
        self,
        attacker_ids: list[str],
        blocks: dict[str, str],
        defending_player_id: str,
    ) -> list[Event]:
        """Resolve combat damage simultaneously for all declared attackers.

        For each attacker:
          - Blocked: both sides deal damage to each other. Check overflow.
          - Unblocked: attacker deals full Aggression to opponent Capital Reserve.

        After all damage is dealt, check lethality and liquidate dead Traders.

        ``blocks`` maps attacker_id → blocker_id (the subset accepted in
        declare_blockers; pass the same dict).

        Returns all events emitted during this step (DAMAGE, LIFE_CHANGE,
        OBJECT_DESTROYED, ZONE_CHANGE) in emission order.
        """
        emitted: list[Event] = []

        # Bug #2 defensive cleanup: ensure stale alpha PT_MODs are revoked
        # before damage is computed, even if the caller bypassed
        # declare_attackers' post-loop hook.
        if attacker_ids:
            attacking_player_id: Optional[str] = None
            for aid in attacker_ids:
                obj = self.state.objects.get(aid)
                if obj is not None:
                    attacking_player_id = obj.controller
                    break
            if attacking_player_id:
                self._cleanup_stale_alpha_pt_mods(attacking_player_id)

        # Collect all objects that take damage so we can check lethality after
        # simultaneous resolution. Keys are object IDs; values are unused here
        # (we re-read from state.objects after damage is applied).
        damage_recipients: set[str] = set()

        for attacker_id in attacker_ids:
            attacker = self.state.objects.get(attacker_id)
            if attacker is None or attacker.zone != ZoneType.BATTLEFIELD:
                continue

            atk_power = _power(attacker, self.state)
            blocker_id = blocks.get(attacker_id)

            if blocker_id is not None:
                blocker = self.state.objects.get(blocker_id)
                # Blocker may have been removed between declare and resolve.
                if blocker is None or blocker.zone != ZoneType.BATTLEFIELD:
                    blocker = None

            if blocker_id is not None and blocker is not None:
                # --- Blocked combat ---
                blk_power = _power(blocker, self.state)
                blk_toughness = _toughness(blocker, self.state)

                # Attacker → blocker
                evs = await self._apply_damage(attacker_id, blocker_id, atk_power)
                emitted.extend(evs)
                damage_recipients.add(blocker_id)

                # Blocker → attacker
                evs = await self._apply_damage(blocker_id, attacker_id, blk_power)
                emitted.extend(evs)
                damage_recipients.add(attacker_id)

                # Bug #1: overflow to defender's Capital Reserve only when the
                # attacker has the trample keyword. Without trample, blocked
                # damage is fully absorbed by the blocker.
                if atk_power > blk_toughness and has_ability(attacker, "trample", self.state):
                    overflow = atk_power - blk_toughness
                    ev = Event(
                        type=EventType.LIFE_CHANGE,
                        payload={
                            "player": defending_player_id,
                            "amount": -overflow,
                            "source": attacker_id,
                            "reason": "finance_combat_overflow",
                        },
                        source=attacker_id,
                        controller=attacker.controller,
                    )
                    await self._emit(ev)
                    emitted.append(ev)
                    self._check_bankruptcy(defending_player_id)

            else:
                # --- Unblocked attacker → Capital Reserve ---
                if atk_power > 0:
                    ev = Event(
                        type=EventType.LIFE_CHANGE,
                        payload={
                            "player": defending_player_id,
                            "amount": -atk_power,
                            "source": attacker_id,
                            "reason": "finance_combat_unblocked",
                        },
                        source=attacker_id,
                        controller=attacker.controller,
                    )
                    await self._emit(ev)
                    emitted.append(ev)
                    self._check_bankruptcy(defending_player_id)

        # Post-damage SBA: liquidate any Traders with damage >= Defense Rating.
        for obj_id in damage_recipients:
            evs = await self._liquidate_if_lethal(obj_id)
            emitted.extend(evs)

        # Clear per-combat state flags.
        for attacker_id in attacker_ids:
            obj = self.state.objects.get(attacker_id)
            if obj is not None:
                obj.state.attacking = False
        for blocker_id in blocks.values():
            obj = self.state.objects.get(blocker_id)
            if obj is not None:
                obj.state.blocking = False

        return emitted

    # ------------------------------------------------------------------
    # Internal helpers
    # ------------------------------------------------------------------

    def _is_lethal(self, obj: GameObject) -> bool:
        """Return True if accumulated damage on *obj* >= its Defense Rating."""
        if obj is None:
            return False
        toughness = _toughness(obj, self.state)
        if toughness is None or toughness <= 0:
            # Zero-toughness: treat as immediately lethal.
            return True
        return int(obj.state.damage or 0) >= toughness

    async def _apply_damage(
        self, source_id: str, target_id: str, amount: int
    ) -> list[Event]:
        """Emit a DAMAGE event and accumulate damage on the target.

        Returns the list of events emitted (usually just the one DAMAGE event).
        """
        if amount <= 0:
            return []

        target = self.state.objects.get(target_id)
        if target is None:
            return []

        ev = Event(
            type=EventType.DAMAGE,
            payload={
                "target": target_id,
                "amount": amount,
                "source": source_id,
                "is_combat": True,
                "is_finance": True,
            },
            source=source_id,
            controller=(
                self.state.objects[source_id].controller
                if source_id in self.state.objects
                else None
            ),
        )
        # The pipeline's DAMAGE handler adds the (possibly transformed) amount
        # to target.state.damage; adding it here as well would count it twice.
        await self._emit(ev)
        target.state.last_damage_source = source_id

        return [ev]

    async def _liquidate_if_lethal(self, obj_id: str) -> list[Event]:
        """If the Trader at *obj_id* has lethal damage, liquidate it.

        Emits OBJECT_DESTROYED. The pipeline's _handle_object_destroyed routes
        the corpse to its owner's graveyard (graveyard_<owner_id>) and the
        REACT phase fires death triggers before interceptor cleanup.

        bug #16: previously emitted a follow-up ZONE_CHANGE with
        from='battlefield', to='graveyard' (literal strings, not zone keys).
        That event ran _remove_object_from_all_zones (yanking the corpse out
        of the graveyard where OBJECT_DESTROYED had just placed it) and then
        failed to re-add since 'graveyard' is not a real zone key (the actual
        keys are 'graveyard_<player_id>'). Net effect: the obj.zone was set
        to GRAVEYARD but the graveyard zone list was empty.

        Returns the OBJECT_DESTROYED event, or [] if the Trader is not yet dead.
        """
        obj = self.state.objects.get(obj_id)
        if obj is None:
            return []
        # Already off the battlefield (e.g. killed by a previous pass).
        if obj.zone != ZoneType.BATTLEFIELD:
            return []
        if not self._is_lethal(obj):
            return []

        emitted: list[Event] = []

        destroyed = Event(
            type=EventType.OBJECT_DESTROYED,
            payload={
                "object_id": obj_id,
                "reason": "finance_liquidated",
                "last_damage_source": obj.state.last_damage_source,
            },
            source=obj.state.last_damage_source,
            controller=obj.controller,
        )
        await self._emit(destroyed)
        emitted.append(destroyed)

        return emitted

    # ------------------------------------------------------------------
    # Bankruptcy
    # ------------------------------------------------------------------

    def _check_bankruptcy(self, player_id: str) -> None:
        """Set has_lost once a LIFE_CHANGE has taken Capital Reserve to 0.

        The pipeline's LIFE_CHANGE handler already moved player.life. Setting
        has_lost here lets the turn manager's game-over check see the loss at
        once, without waiting for the next SBA pass.
        """
        player = self.state.players.get(player_id)
        if player is None:
            return
        if player.life <= 0 and not player.has_lost:
            player.has_lost = True
            logger.info(
                "finance_combat: player %s Capital Reserve reached 0 — bankruptcy",
                player_id,
            )

    # ------------------------------------------------------------------
    # Pipeline emit
    # ------------------------------------------------------------------

    async def _emit(self, event: Event) -> None:
        """Route an event through the pipeline."""
        self.pipeline.emit(event)


# ---------------------------------------------------------------------------
# __all__
# ---------------------------------------------------------------------------

__all__ = [
    "FinanceCombatManager",
]
