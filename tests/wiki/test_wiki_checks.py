"""The wiki shell's checks, each shown failing on a planted fault and passing on its twin.

The fixture game (`wiki_shell_fixture.py`) is two instants on the shared `Game`
engine. Its cards' behavior tests are the `card_test` tests in this file.
"""

from __future__ import annotations

import asyncio
import sys
from dataclasses import replace
from pathlib import Path

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import ValidationError

from src.server.routes import wiki as wiki_routes
from src.wiki import checks, render, schema
from src.wiki.checks import ObjectSnap, Snapshot
from src.wiki.testing import card_test, census, collect, covers, play
from tests.wiki import wiki_shell_fixture as FIX


# ── Step 1: the payload ──────────────────────────────────────────────────────


def test_the_fixture_payload_validates():
    payload = FIX.build()
    again = schema.WikiPayload.model_validate(payload.model_dump())
    assert again == payload
    assert [c.key.name for c in again.cards] == ["Ember Jab", "Quick Study"]
    assert again.cards[0].text_sha == schema.text_sha("Deal 3 damage to target player.")


@pytest.mark.parametrize(
    "path",
    [("rules_version",), ("manual", 0, "proof"), ("glossary", 0, "sentence"), ("cards", 0, "text_sha"),
     ("cards", 0, "face", "type_line"), ("decks", 0, "cards", 0, "count")],
)
def test_a_payload_missing_a_required_field_does_not_validate(path):
    data = FIX.build().model_dump()
    node = data
    for step in path[:-1]:
        node = node[step]
    del node[path[-1]]
    with pytest.raises(ValidationError):
        schema.WikiPayload.model_validate(data)


def test_a_card_whose_sha_is_not_its_text_does_not_validate():
    data = FIX.build().model_dump()
    data["cards"][0]["rules_text"] = "Deal 2 damage to target player."
    with pytest.raises(ValidationError, match="text_sha is not the sha256"):
        schema.WikiPayload.model_validate(data)


def test_cards_are_exactly_the_served_decks_cards():
    data = FIX.build().model_dump()
    data["decks"][0]["cards"].pop()  # Quick Study is now in no deck
    with pytest.raises(ValidationError, match="Quick Study .* is in no served deck"):
        schema.WikiPayload.model_validate(data)
    data = FIX.build().model_dump()
    data["cards"].pop()  # the deck still lists Quick Study
    with pytest.raises(ValidationError, match="deck card Quick Study .* has no card entry"):
        schema.WikiPayload.model_validate(data)


@pytest.mark.parametrize(
    "term, slug",
    [("Divine Shield", "divine-shield"), ("First strike", "first-strike"), ("Sneaky", "sneaky"),
     ("+1/+1 counter", "1-1-counter"), ("Pokémon Tool", "pok-mon-tool")],
)
def test_glossary_slug_follows_the_contract_table(term, slug):
    assert schema.glossary_slug(term) == slug


def test_two_terms_with_one_slug_do_not_validate():
    data = FIX.build().model_dump()
    data["glossary"].append({**data["glossary"][0], "term": "damage!"})
    with pytest.raises(ValidationError, match="share the slug 'damage'"):
        schema.WikiPayload.model_validate(data)


# ── Step 2: numbers come only from code ──────────────────────────────────────


class _Consts:
    STARTING_LIFE = 20
    SCP_NAME = "SCP-0863"


def test_a_template_renders_its_numbers_from_constants():
    assert render.render("start.p1", "Each player starts at {STARTING_LIFE} life.", _Consts) == (
        "Each player starts at 20 life."
    )
    assert render.render("t", "{SCP_NAME} wakes.", {"SCP_NAME": "SCP-0863"}) == "SCP-0863 wakes."
    assert render.render("t", "Pay {{T}}.", _Consts) == "Pay {T}."
    assert FIX.build().manual[0].paragraphs == [f"Each player starts at {FIX.RULES.STARTING_LIFE} life."]


def test_a_digit_written_into_a_template_fails_naming_the_template_and_text():
    with pytest.raises(render.TemplateError) as err:
        render.render("start.p1", "Each player starts at 20 life.", _Consts)
    assert "'start.p1'" in str(err.value) and "'Each player starts at 20 life.'" in str(err.value)
    # A name that holds a digit goes through a slot as well.
    with pytest.raises(render.TemplateError, match="digit"):
        render.render("t", "SCP-0863 wakes.", _Consts)
    # Headings and glossary entries are templates too.
    with pytest.raises(render.TemplateError, match=r"'turn\.heading'"):
        render.section(_Consts, "turn", "Turn 1", [], proof="x::y")
    with pytest.raises(render.TemplateError, match="digit"):
        render.glossary_entry(_Consts, "Ward", "Counter it unless they pay 2.", proof="x::y")


def test_a_slot_with_no_constant_fails_naming_the_template_and_text():
    with pytest.raises(render.TemplateError) as err:
        render.render("start.p1", "Each player starts at {STARTING_HAND} cards.", _Consts)
    assert "'start.p1'" in str(err.value) and "{STARTING_HAND} has no constant" in str(err.value)
    assert "'Each player starts at {STARTING_HAND} cards.'" in str(err.value)
    with pytest.raises(render.TemplateError, match="not a slot"):
        render.render("t", "Pay {t}.", _Consts)
    with pytest.raises(render.TemplateError, match="opens or closes nothing"):
        render.render("t", "Pay {T.", _Consts)


def test_rules_version_moves_with_a_constant_or_a_printed_text():
    cards = FIX.build().cards
    base = render.rules_version(_Consts, cards)
    assert base == render.rules_version(_Consts, cards)
    assert base != render.rules_version({"STARTING_LIFE": 30, "SCP_NAME": "SCP-0863"}, cards)
    other = [cards[0].model_copy(update={"rules_text": "x", "text_sha": schema.text_sha("x")}), cards[1]]
    assert base != render.rules_version(_Consts, other)


# ── Step 3: the checks ───────────────────────────────────────────────────────

JAB_SHA = "81c7fe8fc131158eed52a1f0ade848ec9c804e4fca83b14150e995dd401ff8e6"
STUDY_SHA = "0510429ba72ec0819b2a4d62102b5c65a4631c37a41b29ee952f4bdc3e576c7b"
HERE = Path(__file__).resolve().parent


def test_fixture_manual_holds():
    """Proves the fixture's manual: each player starts at STARTING_LIFE life."""
    game, p1, p2 = FIX.new_game()
    assert p1.life == p2.life == FIX.RULES.STARTING_LIFE


@card_test(FIX.MODULE, "Ember Jab", text_sha=JAB_SHA)
@covers("Deal 3 damage to target player.")
def test_ember_jab_deals_its_damage():
    game, p1, p2 = FIX.new_game()
    FIX.cast(game, p1, FIX.EMBER_JAB, targets=[p2.id])
    with play(game):
        FIX.resolve(game)
    assert p2.life == FIX.RULES.STARTING_LIFE - 3


@card_test(FIX.MODULE, "Quick Study", text_sha=STUDY_SHA)
@covers("Draw two cards.", "Each opponent loses 1 life.")
def test_quick_study_draws_and_drains():
    game, p1, p2 = FIX.new_game()
    FIX.cast(game, p1, FIX.QUICK_STUDY)
    with play(game) as window:
        FIX.resolve(game)
    assert window.after.hand[p1.id] == window.before.hand[p1.id] + 2
    assert p2.life == FIX.RULES.STARTING_LIFE - 1


# The planted fault: Ember Jab's text, backed by an effect that deals 2. Not collected (no `test_` prefix).
@card_test(FIX.MODULE, "Ember Jab", text_sha=JAB_SHA)
@covers("Deal 3 damage to target player.")
def planted_jab_deals_two():
    game, p1, p2 = FIX.new_game()
    FIX.cast(game, p1, FIX.SHORT_JAB, targets=[p2.id])
    with play(game):
        FIX.resolve(game)


def test_the_floor_fails_a_test_whose_effect_deals_2_for_3():
    with pytest.raises(AssertionError) as err:
        planted_jab_deals_two()
    assert str(err.value) == (
        "the verb floor failed:\n"
        "Ember Jab (tests/wiki/test_wiki_checks.py::planted_jab_deals_two): 'Deal 3 damage to target player.' "
        "says 'deal N damage', but no play shows a player losing 3 life, an object taking 3 damage, "
        "or a creature with 3 or less toughness left destroyed"
    )
    test_ember_jab_deals_its_damage()  # the twin: the effect deals 3, and the floor passes


@pytest.mark.parametrize(
    "text, sentences",
    [
        ("Draw two cards. Each opponent loses 1 life.", ["Draw two cards.", "Each opponent loses 1 life."]),
        ("Haste\nWhen this enters, draw a card.", ["Haste", "When this enters, draw a card."]),
        ("Gain 3 life. (Reminder text stays with its sentence.)", ["Gain 3 life. (Reminder text stays with its sentence.)"]),
        ("Ward {2} (Counter it unless its controller pays {2}. Then stop.) Draw a card.",
         ["Ward {2} (Counter it unless its controller pays {2}. Then stop.)", "Draw a card."]),
        ('Equipped creature has "{T}: Add {R}." Draw a card!', ['Equipped creature has "{T}: Add {R}."', "Draw a card!"]),
        ("Pay 2.5 life? Never.", ["Pay 2.5 life?", "Never."]),
        ("Flying (This\ncan't be blocked.)", ["Flying (This can't be blocked.)"]),
        ("", []),
    ],
)
def test_split_sentences(text, sentences):
    assert checks.split_sentences(text) == sentences


def _card_tests(folder: Path, *tests: tuple[str, str, list[str]]) -> Path:
    """Write a game's card-test folder: one registered test per (card name, text_sha, covered sentences)."""
    folder.mkdir(parents=True, exist_ok=True)
    lines = ["from src.wiki.testing import card_test, covers", ""]
    for i, (name, sha, sentences) in enumerate(tests):
        lines += [f"@card_test({FIX.MODULE!r}, {name!r}, text_sha={sha!r})"]
        lines += [f"@covers({s!r})" for s in sentences]
        lines += [f"def test_card_{i}():", "    pass", ""]
    (folder / "test_cards.py").write_text("\n".join(lines))
    return folder


JAB_TEST = ("Ember Jab", JAB_SHA, ["Deal 3 damage to target player."])
STUDY_TEST = ("Quick Study", STUDY_SHA, ["Draw two cards.", "Each opponent loses 1 life."])


def test_census_passes_when_every_served_card_has_a_current_test(tmp_path):
    assert census(FIX.build(), _card_tests(tmp_path / "ok", JAB_TEST, STUDY_TEST)) == []
    # This file's own card tests pass the same census.
    assert census(FIX.build(), HERE) == []


def test_census_reports_a_served_card_with_no_test(tmp_path):
    faults = census(FIX.build(), _card_tests(tmp_path / "cards", JAB_TEST))
    assert faults == [f"Quick Study ({FIX.MODULE}): no behavior test is registered for it (its text_sha is {STUDY_SHA})"]


def test_census_reports_a_card_whose_printed_text_changed_after_its_test(tmp_path):
    old_sha = schema.text_sha("Deal 2 damage to target player.")
    folder = _card_tests(tmp_path / "cards", ("Ember Jab", old_sha, ["Deal 3 damage to target player."]), STUDY_TEST)
    assert census(FIX.build(), folder) == [
        f"Ember Jab ({FIX.MODULE}): {(folder / 'test_cards.py').resolve().as_posix()}::test_card_0 was written for other text "
        f"(its text_sha is {old_sha}; the printed text's is {JAB_SHA})"
    ]


def test_census_reports_a_sentence_no_test_covers(tmp_path):
    folder = _card_tests(tmp_path / "cards", JAB_TEST, ("Quick Study", STUDY_SHA, ["Draw two cards."]))
    assert census(FIX.build(), folder) == [f"Quick Study ({FIX.MODULE}): no test covers 'Each opponent loses 1 life.'"]


def test_census_reports_a_covered_sentence_not_in_the_text(tmp_path):
    folder = _card_tests(tmp_path / "cards", JAB_TEST, ("Quick Study", STUDY_SHA, [*STUDY_TEST[2], "Draw three cards."]))
    test_id = f"{(folder / 'test_cards.py').resolve().as_posix()}::test_card_1"
    assert census(FIX.build(), folder) == [
        f"Quick Study ({FIX.MODULE}): {test_id} covers 'Draw three cards.', which is not a sentence of its text"
    ]


def test_census_imports_a_folder_once(tmp_path):
    folder = _card_tests(tmp_path / "cards", JAB_TEST, STUDY_TEST)
    first = collect(folder)
    modules = len(sys.modules)
    assert collect(folder) == first and len(sys.modules) == modules and len(first) == 2


def test_proof_faults_name_an_uncollected_proof():
    payload = FIX.build()
    assert checks.proof_faults(payload) == []  # the twin: both proofs are tests in this file
    missing = payload.model_copy(deep=True)
    missing.glossary[0].proof = "tests/wiki/test_wiki_checks.py::test_no_such_test"
    missing.manual[0].proof = "tests/wiki/no_such_file.py::test_start"
    assert checks.proof_faults(missing) == [
        "manual 'start': its proof tests/wiki/no_such_file.py::test_start is not collected",
        "glossary 'Damage': its proof tests/wiki/test_wiki_checks.py::test_no_such_test is not collected",
    ]


def test_a_proof_that_is_not_a_test_id_is_a_fault():
    payload = FIX.build().model_copy(deep=True)
    payload.glossary[0].proof = "see the rules"
    assert checks.proof_faults(payload) == ["glossary 'Damage': its proof 'see the rules' is not a pytest id (path::test)"]


# The verb table, row by row: each sentence's verb passes on a play that shows its change and fails on one that
# does not. A and B are players; c1 is B's 2-toughness creature; h1 is in A's hand; l1, l2 in A's library; g1 in
# A's graveyard.
BEFORE = Snapshot(
    life={"A": 20, "B": 20},
    hand={"A": 1, "B": 0},
    objects={
        "c1": ObjectSnap("battlefield", "B", toughness=2),
        "h1": ObjectSnap("hand", "A"),
        "l1": ObjectSnap("library", "A"),
        "l2": ObjectSnap("library", "A"),
        "g1": ObjectSnap("graveyard", "A"),
    },
)


def _after(life=None, hand=None, **objects) -> Snapshot:
    merged = {**BEFORE.objects, **objects}
    return Snapshot(
        life={**BEFORE.life, **(life or {})},
        hand={**BEFORE.hand, **(hand or {})},
        objects={k: v for k, v in merged.items() if v is not None},
    )


C1 = BEFORE.objects["c1"]
TOKEN = ObjectSnap("battlefield", "A", toughness=1)
VERB_ROWS = [
    ("deal N damage", "Deal 3 damage to target player.", _after(life={"B": 17}), _after(life={"B": 18})),
    ("deal N damage", "It deals 1 damage to target creature.", _after(c1=replace(C1, damage=1)), _after(c1=replace(C1, damage=2))),
    ("deal N damage", "Deal 3 damage to target creature.", _after(c1=replace(C1, zone="graveyard", toughness=None)), _after()),
    ("draw N", "Draw two cards.",
     _after(l1=ObjectSnap("hand", "A"), l2=ObjectSnap("hand", "A"), hand={"A": 3}),
     _after(l1=ObjectSnap("hand", "A"), hand={"A": 2})),
    ("gain N life", "You gain 3 life.", _after(life={"A": 23}), _after(life={"A": 22})),
    ("lose N life", "Each opponent loses 1 life.", _after(life={"B": 19}), _after(life={"B": 18})),
    ("destroy", "Destroy target creature.", _after(c1=replace(C1, zone="graveyard", toughness=None)), _after()),
    ("exile", "Exile target card from a graveyard.", _after(g1=ObjectSnap("exile", "A")), _after()),
    ("return to hand", "Return target creature to its owner's hand.",
     _after(c1=ObjectSnap("hand", "B"), hand={"B": 1}), _after(l1=ObjectSnap("hand", "A"), hand={"A": 2})),
    ("create a token", "Create two 1/1 Soldier creature tokens.", _after(t1=TOKEN, t2=TOKEN), _after(t1=TOKEN)),
    ("add a counter", "Put a +1/+1 counter on target creature.", _after(c1=replace(C1, counters={"+1/+1": 1})), _after()),
    ("discard", "Target player discards a card.", _after(h1=ObjectSnap("graveyard", "A"), hand={"A": 0}), _after()),
    ("search", "Search your library for a card and put it onto the battlefield.",
     _after(l2=ObjectSnap("battlefield", "A")), _after()),
]


@pytest.mark.parametrize("verb, sentence, shows, misses", VERB_ROWS, ids=[f"{r[0]}: {r[1]}" for r in VERB_ROWS])
def test_each_verb_checks_its_change(verb, sentence, shows, misses):
    assert [v.name for v, _ in checks.verbs_in(sentence)] == [verb]
    assert checks.verb_faults("card", [sentence], [(BEFORE, shows)]) == []
    assert len(checks.verb_faults("card", [sentence], [(BEFORE, misses)])) == 1


def test_one_play_of_several_is_enough_and_every_verb_of_a_sentence_counts():
    sentence = "Draw a card and lose 1 life."
    assert checks.verb_faults("card", [sentence], [(BEFORE, _after(life={"A": 19})),
                                                    (BEFORE, _after(l1=ObjectSnap("hand", "A")))]) == []
    assert checks.verb_faults("card", [sentence], [(BEFORE, _after(life={"A": 19}))]) == [
        "card: 'Draw a card and lose 1 life.' says 'draw N', but no play shows 1 cards going from a library "
        "to its owner's hand, or a hand growing by 1"
    ]


@pytest.mark.parametrize(
    "sentence",
    ["This creature can't be destroyed.", "If a source would deal damage to you, prevent it.",
     "Add {G} for each creature you control with a +1/+1 counter on it.", "Flying", "Counter target spell."],
)
def test_a_sentence_with_no_effect_verb_asks_for_nothing(sentence):
    assert checks.verbs_in(sentence) == []
    assert checks.verb_faults("card", [sentence], []) == []


@card_test(FIX.MODULE, "Quick Study", text_sha=STUDY_SHA)
@covers("Draw two cards.")
async def planted_async_test_with_no_play():
    await asyncio.sleep(0)


def test_a_covered_verb_with_no_play_fails_an_async_test_too():
    with pytest.raises(AssertionError, match="'Draw two cards.' says 'draw N', but the test recorded no play"):
        asyncio.run(planted_async_test_with_no_play())


# ── Step 4: the route ────────────────────────────────────────────────────────

FIXTURE_WIKIS = "tests.wiki.fixture_wikis"


def _client(loader) -> TestClient:
    app = FastAPI()
    app.include_router(wiki_routes.router, prefix="/api")
    app.dependency_overrides[wiki_routes.get_loader] = lambda: loader
    return TestClient(app)


def test_the_route_serves_a_game_wiki_module_built_at_request_time(monkeypatch):
    monkeypatch.setattr(wiki_routes.about, "read", lambda game: [])  # what is asked about the real cards does not fit the two of the fixture
    response = _client(wiki_routes.ModuleLoader(FIXTURE_WIKIS)).get("/api/wiki/scp")
    assert response.status_code == 200
    wiki = schema.WikiPayload.model_validate(response.json())
    assert wiki.hints is not None  # the route adds the hints, and each deck's id at the table
    assert wiki.model_copy(update={"hints": None, "decks": [d.model_copy(update={"id": None}) for d in wiki.decks]}) == FIX.build()


def test_the_route_answers_404_with_the_reason_for_a_game_with_no_wiki_module():
    response = _client(wiki_routes.ModuleLoader(FIXTURE_WIKIS)).get("/api/wiki/cats")
    assert response.status_code == 404
    assert response.json() == {"detail": "No wiki for cats yet."}


@pytest.mark.parametrize("game", ["nope", "schema", "testing", "scp.nope", "SCP"])
def test_the_route_imports_nothing_for_an_id_outside_the_ten(game):
    asked = []
    loader = wiki_routes.ModuleLoader(FIXTURE_WIKIS)
    response = _client(lambda g: asked.append(g) or loader(g)).get(f"/api/wiki/{game}")
    assert response.status_code == 404
    assert asked == []
    assert f"{FIXTURE_WIKIS}.nope" not in sys.modules


def test_the_server_answers_every_game_from_src_wiki():
    """On the real app: each of the ten answers with its wiki, or 404 'No wiki for <game> yet.' with no module."""
    from src.server.main import app

    client = TestClient(app)
    for game in sorted(wiki_routes.WIKI_GAMES):
        response = client.get(f"/api/wiki/{game}")
        if (Path(wiki_routes.__file__).parents[2] / "wiki" / f"{game}.py").exists():
            assert response.status_code == 200, (game, response.text)
            schema.WikiPayload.model_validate(response.json())
        else:
            assert (response.status_code, response.json()) == (404, {"detail": f"No wiki for {game} yet."})
    assert (client.get("/api/wiki/nope").status_code, client.get("/api/wiki/nope").json()) == (
        404, {"detail": "Unknown game."}
    )


def test_a_wiki_is_sent_once_to_a_browser_that_keeps_it():
    client = _client(wiki_routes.get_loader())
    first = client.get("/api/wiki/cats/entries.json")
    assert first.json()["game"]["id"] == "cats"
    tag = first.headers["etag"]
    for kept in (tag, f"{tag[:-1]}-zstd\"", f'"other", {tag}'):  # the site's proxy writes how it was compressed into the tag
        again = client.get("/api/wiki/cats/entries.json", headers={"If-None-Match": kept})
        assert (again.status_code, again.content) == (304, b"")
    assert client.get("/api/wiki/cats/entries.json", headers={"If-None-Match": '"another"'}).content == first.content


def test_a_verb_and_its_object_sit_in_one_clause():
    assert [v.name for v, _ in checks.verbs_in("At the beginning of your draw step, exile target card.")] == ["exile"]
    assert [v.name for v, _ in checks.verbs_in("It deals combat damage to a player, then you draw a card.")] == [
        "deal N damage", "draw N"
    ]
