"""The Cats wiki (src/wiki/cats.py): PLAN 3.5's checks on it, its cards against the census, its numbers
against the core, the board's glossary against its own, and the route that serves it."""

from __future__ import annotations

import re
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from test_cats_cards_census import served_payload

import src.engine.cats_core as C
from src.cards.cats.CATS import ALL_CARDS
from src.wiki import cats
from src.wiki.checks import proof_faults
from src.wiki.schema import WikiPayload, glossary_slug
from src.wiki.testing import census

HERE = Path(__file__).parent
GLOSSARY_FILE = HERE.parents[2] / "frontend" / "src" / "draft" / "cats.ts"  # the board reads its glossary from here


def _manual(payload: WikiPayload, section: str) -> str:
    s = next(s for s in payload.manual if s.id == section)
    return "\n".join((s.heading, *s.paragraphs))


def _sentence(payload: WikiPayload, term: str) -> str:
    return next(g.sentence for g in payload.glossary if g.term == term)


# ── PLAN 3.5's checks 1, 2 and 6 ─────────────────────────────────────────────


def test_every_served_card_does_what_its_page_says():
    assert census(cats.build(), HERE) == []


def test_every_manual_and_glossary_entry_names_a_collected_test():
    assert proof_faults(cats.build()) == []


# ── The cards are the census's ───────────────────────────────────────────────


def test_the_wikis_cards_and_decks_are_the_census_payloads():
    wiki, served = cats.build(), served_payload()
    assert {c.key: c.text_sha for c in wiki.cards} == {c.key: c.text_sha for c in served.cards}
    assert {d.name: {e.key: e.count for e in d.cards} for d in wiki.decks} == {
        d.name: {e.key: e.count for e in d.cards} for d in served.decks
    }


def test_a_face_shows_what_the_boards_face_shows_and_each_icon_names_a_glossary_entry():
    payload = cats.build()
    cards = {c.key.name: c for c in payload.cards}
    stats = lambda rows: {s.label: s.value for s in rows}  # noqa: E731
    velvet, whispertoes = cards["Duchess Velvet"], cards["Whispertoes"]
    assert (velvet.face.type_line, stats(velvet.face.stats), velvet.face.icons) == (
        "Sleek Cat", {"Value": 6}, ["sleek", "on-win", "draw"])
    assert stats(whispertoes.face.stats) == {"Value": 2, "Sneaky value": 9}
    assert stats(whispertoes.stats) == {"Value": 2, "Sneaky value": 9, "Category": "Sneaky", "Kind": "Cat"}
    karen = cards["Karen the Dignified Calico"]
    assert (karen.face.stats, stats(karen.stats), karen.face.icons) == ([], {"Kind": "Commander"}, ["commander", "trinket-cap"])
    assert stats(cards["Sunbeam"].stats) == {"Value": 0, "Kind": "Trinket", "Attaches to": "Nap"}
    printed = {c.name: (c.text, c.flavor) for c in ALL_CARDS}
    assert all((c.rules_text, c.flavor) == printed[c.key.name] for c in payload.cards)
    linked = {g.icon for g in payload.glossary if g.icon}
    assert {icon for c in payload.cards for icon in c.face.icons} <= linked


# ── Every number is the core's ───────────────────────────────────────────────


def test_each_number_is_the_cores_name_or_what_its_score_gives():
    n = cats.constants()
    assert (n["ROUNDS"], n["HAND_SIZE"], n["TRINKETS_PER_PILE"]) == (C.ROUNDS, C.HAND_SIZE, C.TRINKETS_PER_PILE)
    assert (n["TERRITORY_CAP"], n["NAP_CAP"], n["SNACK_CAP"]) == (C.CAPS[C.TERRITORY], C.CAPS[C.NAP], C.CAPS[C.SNACK])
    at, per, bonus = n["TERRITORY_BONUS_AT"], n["TERRITORY_PER_CARD"], n["TERRITORY_BONUS"]
    assert cats._pile_score(C.TERRITORY, at - 1) == per * (at - 1)
    assert cats._pile_score(C.TERRITORY, at) == per * at + bonus
    assert cats._pile_score(C.NAP, C.CAPS[C.NAP]) == n["NAP_PER_CARD"] * C.CAPS[C.NAP]
    full = n["SNACK_FULL_AT"]
    assert cats._pile_score(C.SNACK, full - 1) == n["SNACK_PER_CARD"] * (full - 1)
    assert cats._pile_score(C.SNACK, full) == n["SNACK_PER_CARD_FULL"] * full
    assert n["MOOD_VALUE"] == C.CardSpec("Any Mood", C.MOOD).value


def test_a_planted_cap_and_round_count_move_the_page(monkeypatch):
    before = cats.build()
    assert f"Nap {C.CAPS[C.NAP]} and Snack" in _manual(before, "claims")
    assert f"A game is {C.ROUNDS} rounds." in _manual(before, "goal")
    monkeypatch.setitem(C.CAPS, C.NAP, 7)
    monkeypatch.setattr(C, "ROUNDS", 8)
    after = cats.build()
    assert "Nap 7 and Snack" in _manual(after, "claims")
    assert "A game is 8 rounds." in _manual(after, "goal")
    assert "After round 8 the game ends." in _manual(after, "end")
    assert after.rules_version != before.rules_version


def test_a_planted_nap_score_moves_the_page(monkeypatch):
    assert "Nap scores 2 points a card" in _manual(cats.build(), "scoring")
    real = C._pile_points

    def nap_scores_3(state, seat, pile, active):
        if pile == C.NAP:
            return 3 * len(state.seats[seat].pile(C.NAP))
        return real(state, seat, pile, active)

    monkeypatch.setattr(C, "_pile_points", nap_scores_3)
    after = cats.build()
    assert "Nap scores 3 points a card" in _manual(after, "scoring")
    assert _sentence(after, "Nap") == "3 points a card."


def test_a_territory_with_no_bonus_stops_the_page_rather_than_print_a_false_sentence(monkeypatch):
    real = C._pile_points

    def flat_territory(state, seat, pile, active):
        if pile == C.TERRITORY:
            return len(state.seats[seat].pile(C.TERRITORY))
        return real(state, seat, pile, active)

    monkeypatch.setattr(C, "_pile_points", flat_territory)
    with pytest.raises(cats.ScoringShapeError, match="Territory"):
        cats.build()


# ── The board and the wiki say one thing ─────────────────────────────────────

_ENTRY = re.compile(r"""^\s*(?:(?P<bare>[A-Za-z]+)|'(?P<sq>[^']+)'|"(?P<dq>[^"]+)"):\s*"""
                    r"""(?:'(?P<s1>(?:[^'\\]|\\.)*)'|"(?P<s2>(?:[^"\\]|\\.)*)"),\s*$""")


def board_glossary() -> dict[str, str]:
    """The board's glossary, `CATS_GLOSSARY` in frontend/src/draft/cats.ts (games/cats.tsx's `GLOSSARY`):
    each line between `export const CATS_GLOSSARY` and `};`."""
    lines = GLOSSARY_FILE.read_text(encoding="utf-8").splitlines()
    start = next((i for i, line in enumerate(lines) if line.startswith("export const CATS_GLOSSARY")), None)
    assert start is not None, f"{GLOSSARY_FILE}: no line starts `export const CATS_GLOSSARY`"
    end = next((i for i in range(start + 1, len(lines)) if lines[i] == "};"), None)
    assert end is not None, f"{GLOSSARY_FILE}: `export const CATS_GLOSSARY` at line {start + 1} has no closing `}};` line"
    out = {}
    for i in range(start + 1, end):
        m = _ENTRY.match(lines[i])
        assert m, (f"{GLOSSARY_FILE}:{i + 1}: not a glossary entry of the form `Term: 'sentence',` on one line, "
                   f"which this test reads: {lines[i]!r}")
        term = m["bare"] or m["sq"] or m["dq"]
        sentence = m["s1"] if m["s1"] is not None else m["s2"]
        out[term] = re.sub(r"\\(.)", r"\1", sentence)
    return out


def test_the_boards_glossary_is_the_wikis():
    board = board_glossary()
    assert len(board) >= 40
    wiki = {glossary_slug(g.term): g for g in cats.build().glossary}
    faults = []
    for term, sentence in board.items():
        entry = wiki.get(glossary_slug(term))
        if entry is None:
            faults.append(f"{term!r}: the wiki has no glossary entry")
        elif (entry.term, entry.sentence) != (term, sentence):
            faults.append(f"{term!r}: the board says {sentence!r}, the wiki {entry.term!r}: {entry.sentence!r}")
    assert faults == []


def test_the_terms_the_card_texts_use_have_entries():
    terms = {g.term for g in cats.build().glossary}
    texts = " ".join(c.rules_text for c in cats.build().cards)
    used = {t for t, said in (("Behind", "if behind"), ("As Counter", "As Counter:"), ("Pile cards", "pile cards"))
            if said in texts}
    assert used == {"Behind", "As Counter", "Pile cards"} and used <= terms


# ── The route ────────────────────────────────────────────────────────────────


def test_the_server_answers_the_cats_wiki():
    from src.server.main import app

    response = TestClient(app).get("/api/wiki/cats")
    assert response.status_code == 200
    payload = WikiPayload.model_validate(response.json())
    assert len(payload.decks) == 6
    assert payload == cats.build()
