"""Depths' seeded walk through the server (``tests/play/walk.py``) and its corpus.

The person plays against the medium bot. Its offers are read from the state the
person is sent, as the board reads them (``frontend/src/games/depths.tsx``): each
hand card by how ``mode_state.depths_cards`` says it plays, each Vessel's dive,
surface and attacks, each ability, End turn; at a defence prompt each detection
and interception the combat context lists, and the empty answer; at the Surface
discard each set of cards the choice takes. A card the pools cannot pay for and a
used ability are offered disabled, with the reason the board shows.

Depths' game loop runs in ``/start``'s task (PLAN §4.2, "Walks"): ``settle``
yields until the session waits on the person or is finished, and ``running``
turns off the replay archive the finished loop writes.
"""
from __future__ import annotations

import asyncio
import contextlib
import dataclasses
import itertools
import random
import uuid
from typing import Optional

import pytest

from tests.play.walk import CORPUS_DIR, Offer, corpus_difference, walk, waits_on_person

DECKS = ("SUBS_wolfpack", "SUBS_silent_hunter", "SUBS_carrier", "SUBS_deep_strike")
BANDS = ("SURFACE", "PERISCOPE", "MID", "DEEP", "CRUSH")

# The seeded choice leans to moves that bring the game to an end; End turn and the empty answers are rarer.
WEIGHTS = {"attack": 8.0, "play": 3.0, "ability": 2.0, "dive": 1.0, "surface": 1.0, "end": 1.5,
           "detect": 3.0, "intercept": 3.0, "pass": 1.0, "discard": 1.0}


def shortfall(cost: dict, tc: int, sc: int, x: int = 0) -> Optional[str]:
    """Why ``cost`` cannot be paid with X at ``x``, in the engine's words (``DepthsChargeSystem.shortfall``);
    the board's ``chargeShortfall``."""
    t = cost.get("tc", 0) + (x if cost.get("x") == "T" else 0)
    s = cost.get("sc", 0) + (x if cost.get("x") == "S" else 0)
    either = cost.get("either", 0) + (x if cost.get("x") == "either" else 0)
    if tc >= t and sc >= s and tc - t + sc - s >= either:
        return None
    needs = " ".join(part for part in (t and f"{t}T", s and f"{s}S", either and f"{either} T or S") if part)
    pools = f"{tc}T" if t and not s and not either else f"{sc}S" if s and not t and not either else f"{tc}T {sc}S"
    return f"Needs {needs}, you have {pools}"


def _is_vessel(card: dict) -> bool:
    return "DEPTHS_VESSEL" in card["types"]


def _is_flagship(card: dict) -> bool:
    return bool(card.get("is_flagship")) or "Flagship" in card["subtypes"]


def _person(session) -> str:
    """The person's seat: the match has one."""
    (person,) = session.human_players
    return person


def _firing_band(vessel: dict, target: dict) -> str:
    """The board's default: the target's band when it is at or above the Vessel's own, else its own."""
    own, theirs = BANDS.index(vessel["depth_band"]), BANDS.index(target["depth_band"])
    return BANDS[theirs if theirs <= own else own]


@dataclasses.dataclass(frozen=True)
class DepthsWalk:
    game_mode: str = "depths"
    # About three times the longest walk measured: 125 of the person's actions (seed 13) over seeds 0 to 40, all
    # of which end.
    max_actions: int = 380
    # A used ability is offered disabled as "Already used", the board's word for both limits; the engine
    # says "Already used this turn" for a once-a-turn ability. Every other reason is the engine's.
    exact_reasons: bool = False

    def create_body(self, seed: int) -> dict:
        """Seeds 0 to 3 play every fleet on both seats."""
        return {"mode": "human_vs_bot", "game_mode": "depths", "player_name": "Walker", "ai_difficulty": "medium",
                "player_deck_id": DECKS[seed % len(DECKS)], "ai_deck_id": DECKS[(seed + 1) % len(DECKS)]}

    def prepare(self, session, seed: int) -> None:
        """The deal is the seed's. ``/create`` deals each seat's hand and library before this runs, so
        both are dealt again from ``random.Random(seed)`` by the engine's re-deal (``fork.redeal_pools``),
        which also reseeds the game's RNG for everything after."""
        from src.ai.core.fork import redeal_pools

        person = _person(session)
        bot = next(pid for pid in session.player_ids if pid != person)
        rng = random.Random(seed)
        redeal_pools(session.game, bot, rng, [[f"hand_{person}", f"library_{person}"]])
        redeal_pools(session.game, person, rng, [[f"hand_{bot}", f"library_{bot}"]])

    def offers(self, state: dict, seat: str) -> list[Offer]:
        choice = state.get("pending_choice")
        if choice and choice.get("player") == seat:
            return self._discards(choice, seat)
        combat = state.get("depths_combat") or {}
        if combat.get("defending_player") == seat:
            return self._defence(state, combat, seat)
        if state.get("active_player") != seat:
            return []
        return self._main(state, seat)

    @staticmethod
    def _discards(choice: dict, seat: str) -> list[Offer]:
        ids = [option["id"] for option in choice["options"]]
        return [Offer(id=f"discard:{'+'.join(picked)}", label=f"Discard {len(picked)}", disabled_reason=None,
                      route="choice", body={"choice_id": choice["id"], "player_id": seat, "selected": list(picked)})
                for picked in itertools.combinations(ids, choice["min_choices"])]

    @staticmethod
    def _defence(state: dict, combat: dict, seat: str) -> list[Offer]:
        names = {card["id"]: card["name"] for card in state["battlefield"]}
        sonar = state["players"][seat]["sc"]
        rows = combat.get("attackers") or []
        if combat.get("phase") == "detection_resolution":
            offers = [Offer(id="detect:none", label="Detect none", disabled_reason=None, route="action",
                            body={"player_id": seat, "action_type": "DEPTHS_DETECT", "detect_targets": []})]
            for row in rows:
                if row.get("detected") or row.get("detectable") is False or row.get("cost", 0) > sonar:
                    continue
                offers.append(Offer(id=f"detect:{row['attacker_id']}", label=f"Detect {names.get(row['attacker_id'])}",
                                    disabled_reason=None, route="action",
                                    body={"player_id": seat, "action_type": "DEPTHS_DETECT",
                                          "detect_targets": [row["attacker_id"]]}))
            return offers
        offers = [Offer(id="intercept:none", label="Take Hit", disabled_reason=None, route="action",
                        body={"player_id": seat, "action_type": "DEPTHS_DECLARE_INTERCEPTORS", "interceptors": []})]
        for row in rows:
            if not row.get("detected"):
                continue
            for vessel in row.get("interceptors") or []:
                offers.append(Offer(
                    id=f"intercept:{row['attacker_id']}:{vessel}",
                    label=f"{names.get(vessel)} intercepts {names.get(row['attacker_id'])}", disabled_reason=None,
                    route="action", body={"player_id": seat, "action_type": "DEPTHS_DECLARE_INTERCEPTORS",
                                          "interceptors": [{"attacker_id": row["attacker_id"], "interceptor_id": vessel}]}))
        return offers

    def _main(self, state: dict, seat: str) -> list[Offer]:
        me = state["players"][seat]
        tc, sc = me["tc"], me["sc"]
        cards = (state.get("mode_state") or {}).get("depths_cards") or {}
        mine = [c for c in state["battlefield"] if c["controller"] == seat and _is_vessel(c)]
        theirs = [c for c in state["battlefield"] if c["controller"] != seat and _is_vessel(c)]
        offers: list[Offer] = []

        def add(kind: str, key: str, label: str, body: dict, reason: Optional[str] = None) -> None:
            offers.append(Offer(id=f"{kind}:{key}", label=label, disabled_reason=reason, route="action",
                                body={"player_id": seat, **body}))

        for card in state["hand"]:
            info = cards.get(card["id"], {})
            play = {"action_type": "DEPTHS_PLAY_CARD", "card_id": card["id"]}
            cost = card.get("depths_cost") or {}
            kind = info.get("play")
            if kind == "deploy":
                prices = info.get("band_costs") or {}
                default = info.get("default_band")
                add("play", f"{card['id']}:default", f"Deploy {card['name']}", play,
                    shortfall(prices.get(default, cost), tc, sc))
                for band in BANDS:
                    add("play", f"{card['id']}:{band}", f"Deploy {card['name']} at {band}",
                        {**play, "depth_band": band}, shortfall(prices.get(band, cost), tc, sc))
            elif kind == "mine":
                for band in BANDS:
                    add("play", f"{card['id']}:{band}", f"Lay {card['name']} at {band}",
                        {**play, "depth_band": band}, shortfall(cost, tc, sc))
            elif kind == "attach":
                for host in mine:
                    if not _is_flagship(host):
                        add("play", f"{card['id']}:{host['id']}", f"Attach {card['name']} to {host['name']}",
                            {**play, "targets": [[host["id"]]]}, shortfall(cost, tc, sc))
            elif kind == "cast":
                xs = range(1, max(1, tc + sc) + 1) if cost.get("x") else [0]
                target = info.get("target")
                aims: list[Optional[dict]] = [None]
                if target:
                    side = target.get("side", "any")
                    aims = [c for c in mine + theirs
                            if (side == "any" or (side == "own") == (c["controller"] == seat))
                            and (target.get("flagship") or not _is_flagship(c))]
                for x in xs:
                    for aim in aims:
                        body = {**play, **({"x_value": x} if x else {}),
                                **({"targets": [[aim["id"]]]} if aim else {})}
                        add("play", f"{card['id']}:{x}:{aim['id'] if aim else ''}", f"Cast {card['name']}", body,
                            shortfall(cost, tc, sc, x))

        for vessel in mine:
            if _is_flagship(vessel):
                continue
            band = vessel["depth_band"]
            if band != "CRUSH":
                add("dive", vessel["id"], f"Dive {vessel['name']}", {"action_type": "DEPTHS_DIVE", "vessel_id": vessel["id"]},
                    shortfall({"sc": 1}, tc, sc))
            if band != "SURFACE":
                add("surface", vessel["id"], f"Surface {vessel['name']}",
                    {"action_type": "DEPTHS_SURFACE_VESSEL", "vessel_id": vessel["id"]})
            # The board's canUseVessel: ready, and no Defender.
            if state.get("depths_phase") == "PRECOMBAT_MAIN" and not vessel["tapped"] \
                    and not vessel.get("summoning_sickness") and "defender" not in (vessel.get("keywords") or []):
                for target in theirs:
                    add("attack", f"{vessel['id']}:{target['id']}", f"{vessel['name']} fires at {target['name']}",
                        {"action_type": "DEPTHS_DECLARE_ATTACKERS", "attackers": [
                            {"attacker_id": vessel["id"], "target_id": target["id"],
                             "firing_band": _firing_band(vessel, target)}]})

        for source_id, info in cards.items():
            for ability in info.get("abilities") or []:
                reason = "Already used" if ability["used"] else shortfall(ability["cost"], tc, sc)
                body = {"action_type": "DEPTHS_ACTIVATE_ABILITY", "source_id": source_id,
                        "ability_index": ability["index"]}
                aims = mine + theirs if ability["targets"] else [None]
                for aim in aims:
                    add("ability", f"{source_id}:{ability['index']}:{aim['id'] if aim else ''}", ability["text"],
                        {**body, **({"targets": [[aim["id"]]]} if aim else {})}, reason)

        add("end", "turn", "End turn", {"action_type": "DEPTHS_END_TURN"})
        return offers

    async def settle(self, session) -> None:
        """The game loop runs in ``/start``'s task: the person decides once the session waits on them."""
        person = _person(session)
        while not waits_on_person(session, person) and not session.is_finished:
            await asyncio.sleep(0)

    def weight(self, offer: Offer) -> float:
        kind = offer.id.split(":", 1)[0]
        if offer.id in ("detect:none", "intercept:none"):
            kind = "pass"
        return WEIGHTS.get(kind, 1.0)

    @contextlib.contextmanager
    def running(self):
        """No replay archive (``run_game_session`` writes one under ``storage/replays`` when the game ends), and
        ids from a seeded stream: the medium bot breaks ties by id, and ids come from ``uuid4``, so without it
        one seed would not give one game. Both are put back afterwards, on a fault too."""
        import src.engine.types as engine_types
        import src.server.session as server_session
        from src.server import replay_archive

        ids = random.Random("depths-walk-ids")
        saved = (replay_archive.archive_match, engine_types.uuid4, server_session.uuid4)
        replay_archive.archive_match = lambda *args, **kwargs: None
        engine_types.uuid4 = server_session.uuid4 = lambda: uuid.UUID(int=ids.getrandbits(128), version=4)
        try:
            yield
        finally:
            replay_archive.archive_match, engine_types.uuid4, server_session.uuid4 = saved


WALK = DepthsWalk()

# Each fleet on each seat.
WALK_SEEDS = (0, 1, 2, 3)
# The committed corpus, the shortest walk of each way the seeded walks ended over seeds 0 to 40: the bot sinks the
# person's Flagship (40), the person sinks the bot's (35), the person draws from an empty deck (20).
CORPUS_SEEDS = (40, 35, 20)


def run(seed: int, game=WALK):
    return asyncio.run(walk(game, seed))


@pytest.fixture(scope="module")
def walked():
    """Each seed walked once for this file's tests."""
    results = {}

    def get(seed: int):
        if seed not in results:
            results[seed] = run(seed)
        return results[seed]

    yield get
    results.clear()


@pytest.mark.parametrize("seed", WALK_SEEDS)
def test_a_seeded_walk_meets_no_break(seed, walked):
    result = walked(seed)
    assert result.end["over"] and result.end["winner"] is not None, result.end
    assert result.end["actions"] >= 1 and result.corpus["states"]


@pytest.mark.parametrize("seed", CORPUS_SEEDS)
def test_the_committed_corpus_is_a_fresh_walk(seed, walked):
    difference = corpus_difference(walked(seed).corpus)
    assert difference is None, difference


def test_the_corpus_folder_holds_its_seeds_only():
    assert sorted(p.name for p in (CORPUS_DIR / "depths").glob("*")) == sorted(f"seed-{s}.json.gz" for s in CORPUS_SEEDS)
