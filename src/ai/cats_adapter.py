"""The legacy Cats bot: three tiers that play on the pure core (src/engine/cats_core.py).

- Easy plays a random card and claims a random pile that is not full.
- Medium plays its highest Value (its lowest when the Pounce is Scrappy) and
  claims in the order Snack, Nap, Territory, Attention.
- Hard looks one trick ahead against each card of the opponent's real hand (it
  reads the hidden hand), scores each outcome with fixed weights, and plays the
  best average.

It is kept as it plays until CATS-10 seats the new bot (src/ai/cats/); CATS-7's
bar plays against it.

    bot = CatsAIAdapter("hard", seat=1)
    action = bot.choose(state)     # a cats_core.Action, one of legal_actions(state)
"""

from __future__ import annotations

import random
from typing import Optional

from src.engine import cats_core as C

_CATEGORY_SLEEK = "Sleek"
_CATEGORY_FLUFFY = "Fluffy"
_CATEGORY_SCRAPPY = "Scrappy"
_CATEGORY_SNEAKY = "Sneaky"

_PILE_TERRITORY = C.TERRITORY
_PILE_NAP = C.NAP
_PILE_SNACK = C.SNACK
_PILE_ATTENTION = C.ATTENTION

# Medium's claim order, and Hard's guess at where a won trick lands.
_MEDIUM_PILE_ORDER = (_PILE_SNACK, _PILE_NAP, _PILE_TERRITORY, _PILE_ATTENTION)

# The printed caps the old engine's state is read against.
_PILE_CAPS = {
    _PILE_TERRITORY: 8,
    _PILE_NAP: 6,
    _PILE_SNACK: 5,
    _PILE_ATTENTION: 10**9,  # effectively unlimited
}


def _is_core(state) -> bool:
    return isinstance(state, C.CatsState)


class CatsAIAdapter:
    """The legacy Cats bot at one tier ("easy", "medium" or "hard") for one seat."""

    def __init__(self, difficulty: str = "medium", seat: int = 0):
        if difficulty not in ("easy", "medium", "hard"):
            raise ValueError(f"Unknown difficulty: {difficulty}")
        self.difficulty = difficulty
        self.seat = seat
        # The old engine's player id; unused on the core.
        self.player_id: Optional[str] = None

    # ─── The entry ───────────────────────────────────────────────

    def choose(self, state: C.CatsState) -> C.Action:
        """This seat's action in ``state``: a play at a Pounce or Counter, a claim at a claim decision."""
        turn = C.to_move(state)
        if turn is None or turn[0] != self.seat:
            raise ValueError(f"seat {self.seat} does not owe a move: {turn}")
        legal = C.legal_actions(state)
        if turn[1] == C.CLAIM:
            pile = self.choose_pile(state, list(state.trick.claim), [a.pile for a in legal])
            return C.Action(C.CLAIM_PILE, self.seat, pile=pile)
        return C.Action(C.PLAY, self.seat, card=self.choose_card(state, [a.card for a in legal]))

    # ─── Public API of the old engine (the old server and tournament) ──

    def choose_card(self, state, available_card_ids: list[str]) -> str:
        """Pick a card_obj_id from the player's hand to play this round.

        - easy: random
        - medium: highest-Value card unless installed rule is Scrappy
          (then lowest)
        - hard: 1-round lookahead — score each candidate against opponent's
          likely play
        """
        if not available_card_ids:
            # Pathological case — the turn manager shouldn't call us with an
            # empty hand, but guard anyway so we don't IndexError.
            return ""
        if len(available_card_ids) == 1:
            return available_card_ids[0]

        try:
            if self.difficulty == "easy":
                return self._easy_choose_card(state, available_card_ids)
            if self.difficulty == "medium":
                return self._medium_choose_card(state, available_card_ids)
            return self._hard_choose_card(state, available_card_ids)
        except AttributeError:
            # State is missing fields we expect. Degrade to easy.
            return self._easy_choose_card(state, available_card_ids)

    def choose_pile(
        self,
        state,
        won_card_ids: list[str],
        available_pile_names: list[str],
    ) -> str:
        """Pick which pile to send a won trick to.

        - easy: random non-full pile
        - medium: highest-scoring non-full pile (Snack > Nap > Territory > attention)
        - hard: weigh score-delta vs cap-pressure vs activation-potential
        """
        if not available_pile_names:
            # Shouldn't happen — attention is unlimited. Fail safe.
            return _PILE_ATTENTION
        if len(available_pile_names) == 1:
            return available_pile_names[0]

        try:
            if self.difficulty == "easy":
                return self._easy_choose_pile(state, won_card_ids, available_pile_names)
            if self.difficulty == "medium":
                return self._medium_choose_pile(state, won_card_ids, available_pile_names)
            return self._hard_choose_pile(state, won_card_ids, available_pile_names)
        except AttributeError:
            return self._easy_choose_pile(state, won_card_ids, available_pile_names)

    def choose_activations(self, state) -> list[tuple[str, int]]:
        """Pick which pile-card activations to fire this round.

        Returns a list of (card_id, ability_index) tuples — primitives, NOT
        a dataclass wrapper.

        - easy: never activates
        - medium: only activates when there's an obvious win-now opportunity
        - hard: activates reactively + proactively
        """
        try:
            if self.difficulty == "easy":
                return self._easy_choose_activations(state)
            if self.difficulty == "medium":
                return self._medium_choose_activations(state)
            return self._hard_choose_activations(state)
        except AttributeError:
            return []

    def mulligan_decision(self, state) -> bool:
        """Whether to mulligan the opening hand.

        Cats may not have mulligans yet, but include this method for forward
        compatibility with the per-mode adapter contract.
        """
        return False

    # ─── Reading the state ───────────────────────────────────────

    def _installed_rule_name(self, state) -> Optional[str]:
        """The Category the Pounce set ('Sleek' for a Pounce with none), or None before the Pounce."""
        if _is_core(state):
            if state.phase != C.COUNTER or state.trick.pounce is None:
                return None
            return state.spec(state.trick.pounce).category or _CATEGORY_SLEEK
        if state is None:
            return None
        # Shape 1: state.cats.trick.installed_rule (namespaced container)
        try:
            cats_container = getattr(state, "cats", None)
            if cats_container is not None:
                trick = getattr(cats_container, "trick", None)
                if trick is not None:
                    rule = getattr(trick, "installed_rule", None)
                    if rule:
                        return self._normalize_rule(rule)
        except AttributeError:
            pass
        # Shape 2: state.cats_current_rule (flat field — per the design doc's
        # "Required GameState fields" list in section 8).
        try:
            rule = getattr(state, "cats_current_rule", None)
            if rule:
                return self._normalize_rule(rule)
        except AttributeError:
            pass
        # Shape 3: legacy / alt name
        try:
            rule = getattr(state, "cats_trick_installed_rule", None)
            if rule:
                return self._normalize_rule(rule)
        except AttributeError:
            pass
        return None

    @staticmethod
    def _normalize_rule(rule) -> Optional[str]:
        """Convert whatever Agent 1 stores into one of the 4 category names."""
        if rule is None:
            return None
        # Could be a string ("Sleek"), an enum-like with .name, or a callable
        # whose __name__ encodes the category. Be forgiving.
        if isinstance(rule, str):
            for cat in (_CATEGORY_SLEEK, _CATEGORY_FLUFFY, _CATEGORY_SCRAPPY, _CATEGORY_SNEAKY):
                if rule.lower() == cat.lower() or cat.lower() in rule.lower():
                    return cat
            return None
        for attr in ("name", "__name__", "category"):
            val = getattr(rule, attr, None)
            if isinstance(val, str):
                for cat in (_CATEGORY_SLEEK, _CATEGORY_FLUFFY, _CATEGORY_SCRAPPY, _CATEGORY_SNEAKY):
                    if val.lower() == cat.lower() or cat.lower() in val.lower():
                        return cat
        return None

    def _get_card_object(self, state, card_id: str):
        """Resolve a card object by id, returning None if state is bare."""
        if state is None or not card_id:
            return None
        objects = getattr(state, "objects", None)
        if objects is None:
            return None
        try:
            return objects.get(card_id)
        except AttributeError:
            return None

    def _card_value(self, state, card_id: str) -> int:
        """The printed Value (a Mood's and a Trinket's is 0)."""
        if _is_core(state):
            return state.spec(card_id).value
        obj = self._get_card_object(state, card_id)
        if obj is None:
            return 0
        card_def = getattr(obj, "card_def", None)
        if card_def is not None:
            val = getattr(card_def, "value", None)
            if isinstance(val, (int, float)):
                return int(val)
            val = getattr(card_def, "cats_value", None)
            if isinstance(val, (int, float)):
                return int(val)
        try:
            val = obj.characteristics.power
            if isinstance(val, (int, float)):
                return int(val)
        except AttributeError:
            pass
        return 0

    def _card_category(self, state, card_id: str) -> Optional[str]:
        """The Category of a Cat card; None for any other card."""
        if _is_core(state):
            return state.spec(card_id).category
        obj = self._get_card_object(state, card_id)
        if obj is None:
            return None
        card_def = getattr(obj, "card_def", None)
        if card_def is not None:
            cat = getattr(card_def, "category", None)
            if isinstance(cat, str):
                return self._normalize_rule(cat) or cat
            cat = getattr(card_def, "cats_category", None)
            if isinstance(cat, str):
                return self._normalize_rule(cat) or cat
        try:
            for sub in obj.characteristics.subtypes:
                norm = self._normalize_rule(sub)
                if norm:
                    return norm
        except AttributeError:
            pass
        return None

    def _card_type_label(self, state, card_id: str) -> str:
        """'cat', 'mood', 'snack' or 'trinket'."""
        if _is_core(state):
            return state.spec(card_id).kind
        obj = self._get_card_object(state, card_id)
        if obj is None:
            return "unknown"
        try:
            from src.engine.types import CardType
            types = obj.characteristics.types
            if CardType.CATS_CAT in types:
                return "cat"
            if CardType.CATS_MOOD in types:
                return "mood"
            if CardType.CATS_SNACK in types:
                return "snack"
            if CardType.CATS_TRINKET in types:
                return "trinket"
        except (ImportError, AttributeError):
            pass
        card_def = getattr(obj, "card_def", None)
        if card_def is not None:
            name = (getattr(card_def, "name", "") or "").lower()
            for kw in ("mood", "zoomies", "loaf"):
                if kw in name:
                    return "mood"
        return "unknown"

    def _card_name(self, state, card_id: str) -> str:
        """The printed card name (a deterministic tie-break key)."""
        if _is_core(state):
            return state.spec(card_id).name
        obj = self._get_card_object(state, card_id)
        if obj is None:
            return ""
        card_def = getattr(obj, "card_def", None)
        if card_def is not None:
            name = getattr(card_def, "name", None)
            if isinstance(name, str):
                return name
        return getattr(obj, "name", "") or ""

    def _opponent_id(self, state):
        """The other seat (the old engine: the other player id)."""
        if _is_core(state):
            return 1 - self.seat
        if state is None or not self.player_id:
            return None
        players = getattr(state, "players", None)
        if not players:
            return None
        try:
            for pid in players:
                if pid != self.player_id:
                    return pid
        except (AttributeError, TypeError):
            return None
        return None

    def _me(self, state):
        return self.seat if _is_core(state) else self.player_id

    def _pile_size(self, state, pile_name: str) -> int:
        """Cards in this seat's pile."""
        if _is_core(state):
            return len(state.seats[self.seat].pile(pile_name))
        if state is None or not self.player_id:
            return 0
        cats_piles = getattr(state, "cats_piles", None)
        if cats_piles:
            try:
                piles = cats_piles.get(self.player_id, {})
                return len(piles.get(pile_name, []))
            except (AttributeError, TypeError):
                pass
        return 0

    def _cap(self, state, pile_name: str) -> Optional[int]:
        """This seat's cap on a pile; None for Attention, which has none."""
        if _is_core(state):
            return C.cap(state, self.seat, pile_name)
        cap = _PILE_CAPS.get(pile_name, 1)
        return None if cap >= 10**8 else cap

    def _is_pile_full(self, state, pile_name: str) -> bool:
        if not _is_core(state):
            return self._pile_size(state, pile_name) >= _PILE_CAPS.get(pile_name, 10**9)
        cap = self._cap(state, pile_name)
        return cap is not None and self._pile_size(state, pile_name) >= cap

    def _hand_card_ids(self, state, seat) -> list[str]:
        """A seat's hand, in hand order."""
        if _is_core(state):
            return list(state.seats[seat].hand)
        if state is None or not seat:
            return []
        zones = getattr(state, "zones", None)
        zone = zones.get(f"HAND_{seat}") if zones else None
        return list(zone.objects) if zone is not None else []

    def _playing_pounce(self, state) -> bool:
        if _is_core(state):
            return state.trick.pounce is None
        trick = getattr(state, "cats_current_trick", None) or {}
        return trick.get("pounce_card") in (None, "")

    # ─── Easy tier ───────────────────────────────────────────────

    def _easy_choose_card(self, state, card_ids: list[str]) -> str:
        return random.choice(card_ids)

    def _easy_choose_pile(self, state, won_cards, available_piles: list[str]) -> str:
        non_full = [p for p in available_piles if not self._is_pile_full(state, p)]
        return random.choice(non_full or available_piles)

    def _easy_choose_activations(self, state) -> list[tuple[str, int]]:
        return []

    # ─── Medium tier ─────────────────────────────────────────────

    def _medium_choose_card(self, state, card_ids: list[str]) -> str:
        """Highest-Value card unless the installed rule is Scrappy.

        Ties resolve deterministically by sorting by card_id (so that two
        equally-good plays don't oscillate between runs).
        """
        rule = self._installed_rule_name(state)
        scoring = []
        for cid in card_ids:
            val = self._card_value(state, cid)
            scoring.append((val, cid))
        if not scoring:
            return card_ids[0]
        # Sort by card_id first so ties are deterministic; then by value.
        scoring.sort(key=lambda x: x[1])  # stable: cid asc
        if rule == _CATEGORY_SCRAPPY:
            # Lowest value wins under Scrappy → AI should dump cheap.
            scoring.sort(key=lambda x: x[0])
            return scoring[0][1]
        # Default: highest value
        scoring.sort(key=lambda x: x[0], reverse=True)
        return scoring[0][1]

    def _medium_choose_pile(
        self,
        state,
        won_cards,
        available_piles: list[str],
    ) -> str:
        """Preference order: snack > nap > territory > attention.

        Skip piles at cap. If everything is full, fall back to the first
        available (typically attention, which is uncapped).
        """
        available_set = set(available_piles)
        for pref in _MEDIUM_PILE_ORDER:
            if pref in available_set and not self._is_pile_full(state, pref):
                return pref
        # Everything full or no preferences match — fall back.
        return available_piles[0]

    def _medium_choose_activations(self, state) -> list[tuple[str, int]]:
        return []

    # ─── Hard tier ───────────────────────────────────────────────

    def _hard_choose_card(self, state, card_ids: list[str]) -> str:
        """One-trick lookahead.

        For each card C in my hand, score the outcome against each card D of
        the opponent's hand (``_score_simulated_trick``), average, add the
        deliberate-loss bonus, and play the C with the highest score. Ties go
        to the card name, then the card id.
        """
        opp_id = self._opponent_id(state)
        opp_likely = self._estimate_opponent_likely_plays(state, opp_id)
        playing_pounce = self._playing_pounce(state)

        # Bias the deliberate-loss bonus by hand size: if we have ~5 cards we
        # can afford to throw one; if we're down to 2 we need every win.
        me = self._me(state)
        my_hand_size = len(self._hand_card_ids(state, me)) if me is not None else 5

        candidates: list[tuple[float, str, str]] = []
        for cid in card_ids:
            score_acc = 0.0
            n = 0
            for opp_cid in opp_likely or [None]:
                score_acc += self._score_simulated_trick(
                    state, cid, opp_cid, playing_pounce=playing_pounce,
                )
                n += 1
            avg = score_acc / max(n, 1)
            if self._should_deliberately_lose(state, cid, opp_likely, self._installed_rule_name(state)):
                # Only chase the sacrifice if we have hand depth to spare.
                avg += 6.0 if my_hand_size >= 4 else 2.0
            name = self._card_name(state, cid)
            candidates.append((avg, name, cid))

        candidates.sort(key=lambda x: (-x[0], x[1], x[2]))
        return candidates[0][2]

    def _resolve_simulated_winner(
        self,
        state,
        my_cid: str,
        opp_cid: Optional[str],
        playing_pounce: bool,
    ) -> bool:
        """Whether I win the trick (my card, and the opponent's when I Pounce).

        On the core the trick is played through ``cats_core.apply`` on the
        frozen state: my card, then (when I Pounce) the opponent's; the winner
        is read off the ``TrickResolved`` event. When I Counter, the Pounce on
        the table is the opponent's card and ``opp_cid`` plays no part.
        """
        if _is_core(state):
            step = C.apply(state, C.Action(C.PLAY, self.seat, card=my_cid))
            if playing_pounce:
                step = C.apply(step.state, C.Action(C.PLAY, 1 - self.seat, card=opp_cid))
            resolved = next(e for e in step.events if isinstance(e, C.TrickResolved))
            return resolved.winner == self.seat

        try:
            from src.engine.cats import (
                CATS_CATEGORY_RULES, sleek_rule,
            )
        except ImportError:
            return False

        # If we're Counter-pounce, the rule is already installed.
        if not playing_pounce:
            trick = getattr(state, "cats_current_trick", None) or {}
            rule_fn = trick.get("installed_rule") or getattr(state, "cats_current_rule", None) or sleek_rule
        else:
            # We're playing first — our card's category installs the rule.
            cat = self._card_category(state, my_cid)
            rule_fn = CATS_CATEGORY_RULES.get(cat or "", sleek_rule) if cat else sleek_rule

        if not callable(rule_fn):
            rule_fn = sleek_rule

        trick_view = dict(getattr(state, "cats_current_trick", None) or {})
        opp_id = self._opponent_id(state) or "_opp"
        my_id = self.player_id or "_me"
        if playing_pounce:
            trick_view["pounce_player"] = my_id
            trick_view["counter_player"] = opp_id
            pounce_card = my_cid
            counter_card = opp_cid
        else:
            trick_view["counter_player"] = my_id
            if not trick_view.get("pounce_player"):
                trick_view["pounce_player"] = opp_id
            pounce_card = trick_view.get("pounce_card") or opp_cid
            counter_card = my_cid

        if pounce_card is None or counter_card is None:
            my_val = self._card_value(state, my_cid)
            opp_val = self._card_value(state, opp_cid) if opp_cid else 5
            return my_val >= opp_val

        original = getattr(state, "cats_current_trick", None)
        state.cats_current_trick = trick_view
        try:
            winner_id = rule_fn(pounce_card, counter_card, state)
        except Exception:
            winner_id = ""
        finally:
            state.cats_current_trick = original

        return winner_id == my_id

    def _score_simulated_trick(
        self,
        state,
        my_cid: str,
        opp_cid: Optional[str],
        *,
        playing_pounce: bool,
    ) -> float:
        """Score the outcome of (my_cid vs opp_cid); higher is better for me.

        The score combines:
          - the trick's outcome: winning is worth 10 plus the target pile's
            points for 2 cards; losing costs 6 plus Snack's points for 1.5
          - cap pressure on the target pile
          - a high-Value Cat into Territory, and a card with effects
          - crossing Territory's 6-card bonus, and claiming into a Snack of 5+
          - a Snack in the trick (the claim goes to Snack, or Attention when full)
          - the tempo a Trinket or a Mood costs
        """
        my_type = self._card_type_label(state, my_cid)
        my_val = self._card_value(state, my_cid)
        opp_type = self._card_type_label(state, opp_cid) if opp_cid else "unknown"

        i_win = self._resolve_simulated_winner(state, my_cid, opp_cid, playing_pounce)

        score = 0.0
        snack_in_trick = my_type == "snack" or opp_type == "snack"
        target_pile = self._best_available_pile(state) if i_win else None
        if i_win and snack_in_trick:
            target_pile = _PILE_SNACK
            if self._is_pile_full(state, _PILE_SNACK):
                target_pile = _PILE_ATTENTION

        if i_win:
            score += 10.0  # winning a trick is the baseline goal
            if target_pile is not None:
                per_card_score = self._pile_score_potential(target_pile)
                score += per_card_score * 2.0  # 2 cards land per claim
                score -= self._cap_pressure(state, target_pile) * 3.0
                if my_type == "cat" and target_pile == _PILE_TERRITORY:
                    if my_val >= 7:
                        score += 2.0
                    elif my_val >= 5:
                        score += 1.0
                if self._has_effects(state, my_cid):
                    score += 1.0
                # Territory bonus pile threshold (≥6 cards = +5 pts).
                if target_pile == _PILE_TERRITORY:
                    cur = self._pile_size(state, _PILE_TERRITORY)
                    if cur < 6 and cur + 2 >= 6:
                        score += 5.0  # crossing the threshold this trick
                # Snack greed penalty: at 5+ cards Snack drops to 1pt/card.
                if target_pile == _PILE_SNACK:
                    cur = self._pile_size(state, _PILE_SNACK)
                    if cur >= 5:
                        score -= 3.0  # we'd be claiming into the penalty zone
        else:
            score -= 6.0  # losing the trick is bad
            score -= self._pile_score_potential(_PILE_SNACK) * 1.5
            if snack_in_trick:
                score += 1.5

        # Trinket tempo cost: a Trinket commits our round-play to attachment,
        # almost always losing the trick. Only worth it with hand depth.
        if my_type == "trinket":
            score -= 4.0  # tempo loss is real
            me = self._me(state)
            if me is not None:
                hand_remaining = len(self._hand_card_ids(state, me)) - 1
                if hand_remaining >= 3:
                    score += 2.0

        if my_type == "mood":
            if not playing_pounce:
                score += 2.0
            else:
                score -= 1.0

        return score

    def _has_effects(self, state, card_id: str) -> bool:
        """True if the card has effects (the old engine: a setup_interceptors function)."""
        if _is_core(state):
            return bool(state.spec(card_id).effects)
        obj = self._get_card_object(state, card_id)
        if obj is None:
            return False
        card_def = getattr(obj, "card_def", None)
        if card_def is None:
            return False
        return getattr(card_def, "setup_interceptors", None) is not None

    def _best_available_pile(self, state) -> str:
        """Pick the highest-scoring non-full pile (for hard-tier scoring)."""
        for pref in _MEDIUM_PILE_ORDER:
            if not self._is_pile_full(state, pref):
                return pref
        return _PILE_ATTENTION

    @staticmethod
    def _pile_score_potential(pile_name: str) -> float:
        """Approximate score-per-card for the named pile."""
        return {
            _PILE_SNACK: 3.0,       # 3pt/card if <5 cards
            _PILE_NAP: 2.0,         # 2pt/card
            _PILE_TERRITORY: 1.5,   # 1pt/card + 5 bonus at >=6
            _PILE_ATTENTION: 0.0,
        }.get(pile_name, 0.0)

    def _cap_pressure(self, state, pile_name: str) -> float:
        """Penalty 0.0-1.0 for piles that are close to cap: size / cap."""
        cap = self._cap(state, pile_name)
        if cap is None:  # attention is unbounded
            return 0.0
        size = self._pile_size(state, pile_name)
        return min(1.0, size / max(cap, 1))

    def _estimate_opponent_likely_plays(self, state, opp_id) -> list[str]:
        """The opponent's real hand: this tier reads the hidden hand."""
        if opp_id is None:
            return []
        return self._hand_card_ids(state, opp_id)

    def _should_deliberately_lose(
        self,
        state,
        my_cid: str,
        opp_likely: list[str],
        rule: Optional[str],
    ) -> bool:
        """True if dumping junk is +EV right now.

        Conditions (all must hold):
          - my card value is <=2 (it's junk)
          - opp's likely cards are mostly high-value (avg >=5.5)
          - a Snack is in my hand's card or in opp's likely cards
        """
        if not opp_likely:
            return False
        my_val = self._card_value(state, my_cid)
        if my_val > 2:
            return False
        opp_vals = [self._card_value(state, c) for c in opp_likely]
        avg_opp = sum(opp_vals) / max(len(opp_vals), 1)
        if avg_opp < 5.5:
            return False
        opp_has_snack = any(
            self._card_type_label(state, c) == "snack"
            for c in opp_likely
        )
        my_type = self._card_type_label(state, my_cid)
        return opp_has_snack or my_type == "snack"

    def _hard_choose_pile(
        self,
        state,
        won_cards,
        available_piles: list[str],
    ) -> str:
        """Score each available pile by points for the claimed cards, minus cap pressure."""
        best_pile = available_piles[0]
        best_score = float("-inf")

        for pile in available_piles:
            if self._is_pile_full(state, pile):
                continue
            cards_in = len(won_cards) if won_cards else 1
            score = self._pile_score_potential(pile) * cards_in
            if pile == _PILE_TERRITORY and won_cards:
                high_value_count = sum(
                    1 for c in won_cards if self._card_value(state, c) >= 6
                )
                score += high_value_count * 2.0
            score -= self._cap_pressure(state, pile) * 3.0
            # Snack pile greed penalty: at 5+ cards, snack drops from 3pt to 1pt
            if pile == _PILE_SNACK and self._pile_size(state, pile) + cards_in > 5:
                score -= 3.0

            if score > best_score:
                best_score = score
                best_pile = pile

        if best_score == float("-inf"):
            return _PILE_ATTENTION if _PILE_ATTENTION in available_piles else available_piles[0]
        return best_pile

    def _hard_choose_activations(self, state) -> list[tuple[str, int]]:
        return []
