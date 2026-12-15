"""The legacy Cats bot: three tiers that play on the pure core (src/engine/cats_core.py).

- Easy plays a random card and claims a random pile that is not full. Its
  random draws come from the state's own numbers (its seed, its random-step
  counter, the round, the phase and the seat), so a seeded game replays.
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
_CATEGORY_SCRAPPY = "Scrappy"

_PILE_TERRITORY = C.TERRITORY
_PILE_NAP = C.NAP
_PILE_SNACK = C.SNACK
_PILE_ATTENTION = C.ATTENTION

# Medium's claim order, and Hard's guess at where a won trick lands.
_MEDIUM_PILE_ORDER = (_PILE_SNACK, _PILE_NAP, _PILE_TERRITORY, _PILE_ATTENTION)


class CatsAIAdapter:
    """The legacy Cats bot at one tier ("easy", "medium" or "hard") for one seat."""

    def __init__(self, difficulty: str = "medium", seat: int = 0):
        if difficulty not in ("easy", "medium", "hard"):
            raise ValueError(f"Unknown difficulty: {difficulty}")
        self.difficulty = difficulty
        self.seat = seat

    # ─── The entry ───────────────────────────────────────────────

    def choose(self, state: C.CatsState) -> C.Action:
        """This seat's action in ``state``: a play at a Pounce or Counter, a claim at a claim decision."""
        turn = C.to_move(state)
        if turn is None or turn[0] != self.seat:
            raise ValueError(f"seat {self.seat} does not owe a move: {turn}")
        legal = C.legal_actions(state)
        if turn[1] == C.CLAIM:
            pile = self._choose_pile(state, list(state.trick.claim), [a.pile for a in legal])
            return C.Action(C.CLAIM_PILE, self.seat, pile=pile)
        return C.Action(C.PLAY, self.seat, card=self._choose_card(state, [a.card for a in legal]))

    def _choose_card(self, state: C.CatsState, card_ids: list[str]) -> str:
        if len(card_ids) == 1:
            return card_ids[0]
        if self.difficulty == "easy":
            return self._easy_choose_card(state, card_ids)
        if self.difficulty == "medium":
            return self._medium_choose_card(state, card_ids)
        return self._hard_choose_card(state, card_ids)

    def _choose_pile(self, state: C.CatsState, won_card_ids: list[str], piles: list[str]) -> str:
        if len(piles) == 1:
            return piles[0]
        if self.difficulty == "easy":
            return self._easy_choose_pile(state, won_card_ids, piles)
        if self.difficulty == "medium":
            return self._medium_choose_pile(state, won_card_ids, piles)
        return self._hard_choose_pile(state, won_card_ids, piles)

    # ─── Reading the state ───────────────────────────────────────

    def _installed_rule_name(self, state: C.CatsState) -> Optional[str]:
        """The Category the Pounce set ('Sleek' for a Pounce with none), or None before the Pounce."""
        if state.phase != C.COUNTER or state.trick.pounce is None:
            return None
        return state.spec(state.trick.pounce).category or _CATEGORY_SLEEK

    def _card_value(self, state: C.CatsState, card_id: str) -> int:
        """The printed Value (a Mood's and a Trinket's is 0)."""
        return state.spec(card_id).value

    def _card_type_label(self, state: C.CatsState, card_id: str) -> str:
        """'cat', 'mood', 'snack' or 'trinket'."""
        return state.spec(card_id).kind

    def _card_name(self, state: C.CatsState, card_id: str) -> str:
        """The printed card name (a deterministic tie-break key)."""
        return state.spec(card_id).name

    def _pile_size(self, state: C.CatsState, pile_name: str) -> int:
        """Cards in this seat's pile."""
        return len(state.seats[self.seat].pile(pile_name))

    def _cap(self, state: C.CatsState, pile_name: str) -> Optional[int]:
        """This seat's cap on a pile; None for Attention, which has none."""
        return C.cap(state, self.seat, pile_name)

    def _is_pile_full(self, state: C.CatsState, pile_name: str) -> bool:
        cap = self._cap(state, pile_name)
        return cap is not None and self._pile_size(state, pile_name) >= cap

    def _hand_card_ids(self, state: C.CatsState, seat: int) -> list[str]:
        """A seat's hand, in hand order."""
        return list(state.seats[seat].hand)

    # ─── Easy tier ───────────────────────────────────────────────

    def _easy_random(self, state: C.CatsState) -> random.Random:
        """This decision's generator, from the state's own numbers: one seat has one decision per phase a round."""
        phase = (C.POUNCE, C.COUNTER, C.CLAIM).index(state.phase)
        return random.Random((((state.seed << 32 | state.rng) * 16 + state.round) * 4 + phase) * 2 + self.seat)

    def _easy_choose_card(self, state: C.CatsState, card_ids: list[str]) -> str:
        return self._easy_random(state).choice(card_ids)

    def _easy_choose_pile(self, state: C.CatsState, won_cards, available_piles: list[str]) -> str:
        non_full = [p for p in available_piles if not self._is_pile_full(state, p)]
        return self._easy_random(state).choice(non_full or available_piles)

    # ─── Medium tier ─────────────────────────────────────────────

    def _medium_choose_card(self, state: C.CatsState, card_ids: list[str]) -> str:
        """Highest-Value card unless the installed rule is Scrappy.

        Ties resolve deterministically by sorting by card_id (so that two
        equally-good plays don't oscillate between runs).
        """
        rule = self._installed_rule_name(state)
        scoring = []
        for cid in card_ids:
            val = self._card_value(state, cid)
            scoring.append((val, cid))
        # Sort by card_id first so ties are deterministic; then by value.
        scoring.sort(key=lambda x: x[1])  # stable: cid asc
        if rule == _CATEGORY_SCRAPPY:
            # Lowest value wins under Scrappy → AI should dump cheap.
            scoring.sort(key=lambda x: x[0])
            return scoring[0][1]
        # Default: highest value
        scoring.sort(key=lambda x: x[0], reverse=True)
        return scoring[0][1]

    def _medium_choose_pile(self, state: C.CatsState, won_cards, available_piles: list[str]) -> str:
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

    # ─── Hard tier ───────────────────────────────────────────────

    def _hard_choose_card(self, state: C.CatsState, card_ids: list[str]) -> str:
        """One-trick lookahead.

        For each card C in my hand, score the outcome against each card D of
        the opponent's hand (``_score_simulated_trick``), average, add the
        deliberate-loss bonus, and play the C with the highest score. Ties go
        to the card name, then the card id.
        """
        opp_likely = self._estimate_opponent_likely_plays(state, 1 - self.seat)
        playing_pounce = state.trick.pounce is None

        # Bias the deliberate-loss bonus by hand size: if we have ~5 cards we
        # can afford to throw one; if we're down to 2 we need every win.
        my_hand_size = len(self._hand_card_ids(state, self.seat))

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
        state: C.CatsState,
        my_cid: str,
        opp_cid: Optional[str],
        playing_pounce: bool,
    ) -> bool:
        """Whether I win the trick, played through ``cats_core.apply`` on the frozen state.

        My card, then (when I Pounce) the opponent's; the winner is read off
        the ``TrickResolved`` event. When I Counter, the Pounce on the table
        is the opponent's card and ``opp_cid`` plays no part.
        """
        step = C.apply(state, C.Action(C.PLAY, self.seat, card=my_cid))
        if playing_pounce:
            step = C.apply(step.state, C.Action(C.PLAY, 1 - self.seat, card=opp_cid))
        resolved = next(e for e in step.events if isinstance(e, C.TrickResolved))
        return resolved.winner == self.seat

    def _score_simulated_trick(
        self,
        state: C.CatsState,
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
            hand_remaining = len(self._hand_card_ids(state, self.seat)) - 1
            if hand_remaining >= 3:
                score += 2.0

        if my_type == "mood":
            if not playing_pounce:
                score += 2.0
            else:
                score -= 1.0

        return score

    def _has_effects(self, state: C.CatsState, card_id: str) -> bool:
        return bool(state.spec(card_id).effects)

    def _best_available_pile(self, state: C.CatsState) -> str:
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

    def _cap_pressure(self, state: C.CatsState, pile_name: str) -> float:
        """Penalty 0.0-1.0 for piles that are close to cap: size / cap."""
        cap = self._cap(state, pile_name)
        if cap is None:  # attention is unbounded
            return 0.0
        size = self._pile_size(state, pile_name)
        return min(1.0, size / max(cap, 1))

    def _estimate_opponent_likely_plays(self, state: C.CatsState, opp_seat: int) -> list[str]:
        """The opponent's real hand: this tier reads the hidden hand."""
        return self._hand_card_ids(state, opp_seat)

    def _should_deliberately_lose(
        self,
        state: C.CatsState,
        my_cid: str,
        opp_likely: list[str],
        rule: Optional[str],
    ) -> bool:
        """True if dumping junk is +EV right now.

        Conditions (all must hold):
          - my card value is <=2 (it's junk)
          - opp's likely cards are mostly high-value (avg >=5.5)
          - a Snack is my card or among opp's likely cards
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

    def _hard_choose_pile(self, state: C.CatsState, won_cards, available_piles: list[str]) -> str:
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
