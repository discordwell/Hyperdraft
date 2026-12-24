"""The tutorial of the draft on the real packs: each line is true over the pack it stands over, for who follows it and for who does not.

What it says is worked out in the page (``frontend/src/table/games/draft/run/tutorial.ts``, which needs no browser): node reads that file here."""
from __future__ import annotations

import atexit
import json
import random
import shutil
import subprocess
from collections import Counter
from functools import cache
from typing import Any, Callable, Iterator, Optional

import pytest

from src.ai.draft.run import NAMES, Drafting, Run
from tests.client import SOURCES, client_source

PAGE = """
import { createInterface } from 'node:readline';
import { SEED, inPack, atDeck } from %s;
console.log(SEED);
for await (const line of createInterface({ input: process.stdin })) {
  const { run, at } = JSON.parse(line);
  console.log(JSON.stringify(run.phase === 'pick' ? inPack(run, at) : atDeck(run, at)));
}
"""


@cache
def page_code() -> tuple[subprocess.Popen, int]:
    """The page's own code, waiting to be asked, and the seed it deals the tutorial from."""
    client_source("games/draft/run/tutorial.ts")
    if (node := shutil.which("node")) is None or not subprocess.run([node, "-p", "process.features.typescript || ''"], capture_output=True, text=True).stdout.strip():
        pytest.skip("no node that reads TypeScript by itself")
    told_by = PAGE % json.dumps((SOURCES / "table/games/draft/run/tutorial.ts").as_uri())
    page = subprocess.Popen([node, "--input-type=module", "-e", told_by], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
    atexit.register(page.kill)
    return page, int(page.stdout.readline())


def tells(run: dict[str, Any], **at: Any) -> Any:
    """What the page says there."""
    page, _ = page_code()
    print(json.dumps({"run": run, "at": at}), file=page.stdin, flush=True)
    return json.loads(page.stdout.readline())


def dealt(level: str = "regular") -> Drafting:
    return Drafting(Run("tutorial", page_code()[1], level))


def seen(drafting: Drafting) -> dict[str, Any]:
    return json.loads(json.dumps(drafting.page()))


Chooses = Callable[[list[str], list[str]], list[str]]     # out of what is lit and what else lies there


def followed(level: str, choose: Chooses) -> Iterator[tuple[Drafting, dict[str, Any], dict[str, Any], dict[str, Any]]]:
    """The first pack from its packet to the next one: the draft, its page, what of it is open and taken, and what is said there."""
    drafting = dealt(level)

    def look(sealed: bool, taken: list[str]) -> tuple[Drafting, dict[str, Any], dict[str, Any], dict[str, Any]]:
        page, at = seen(drafting), {"sealed": sealed, "taken": taken}
        return drafting, page, at, tells(page, **at)

    yield look(True, [])
    while drafting.pod.round == 0:
        taken: list[str] = []
        while True:
            _, page, _, told = now = look(False, taken)
            yield now
            if len(page["pack"]) <= page["take"]:
                taken = page["pack"]
            if len(taken) == page["take"]:
                break
            rest = [n for n in page["pack"] if n not in taken]
            taken = [*taken, choose(told["lit"], [n for n in rest if n not in told["lit"]])[0]]
        drafting.pick(taken)
    yield look(True, [])


def as_told(lit: list[str], rest: list[str]) -> list[str]:
    return [*lit, *rest]


def by_chance(n: int, of_lit: float) -> Chooses:
    dice = random.Random(n)
    return lambda lit, rest: dice.sample(lit, len(lit)) if lit and dice.random() < of_lit else dice.sample([*lit, *rest], len(lit) + len(rest))


def holds(drafting: Drafting, page: dict[str, Any], at: dict[str, Any], told: dict[str, Any], first: list[str]) -> Optional[str]:
    """What is not so in what is said, or nothing."""
    say, pack, cards, pod = told["say"], page["pack"], page["cards"], drafting.pod
    counted = Counter(c for n in page["pool"] for c in cards[n]["colors"])
    own, most = set(counted), {c for c in counted if counted[c] >= sorted(counted.values())[-2:][0]}      # `most`: the two they have most of
    words = {"white": "W", "blue": "U", "black": "B", "red": "R", "green": "G"}
    if len(say.split()) > 12 or say.count(".") != 1 or not say.endswith("."):
        return "it is one sentence of at most twelve words"
    if any(n not in pack or n in at["taken"] for n in told["lit"]):
        return "what it lights lies there"
    if told["go"] != (at["sealed"] or len(at["taken"]) == page["take"] or len(pack) <= page["take"]):
        return "it means the button when the button can be pressed"
    if told["go"] and told["lit"]:
        return "it means the button or cards, not both"
    if page["picks"]["made"] and any(not cards[n]["colors"] or not set(cards[n]["colors"]) <= most for n in told["lit"]):
        return "it lights cards of the two colours one has most of"
    checks: dict[str, Callable[[], bool]] = {
        "look for two cards": lambda: at["sealed"] and page["round"] == 1 and page["take"] == 2,
        "Take two cards you like": lambda: page["picks"]["made"] == 0 and not page["pool"],
        "you get what Cleo passes on": lambda: "Pass the rest to Ada" in say and page["passing"] == "left" and [NAMES[0], NAMES[2]] == [page["around"][0]["name"], page["around"][2]["name"]],
        "every colour needs its own lands": lambda: ({words[w] for w in say.split(",")[0].split() if w in words} == own) if say.startswith("Take ") and len(own) in (1, 2) else
        say.startswith("Stay with two colours") if len(own) > 2 else say.startswith("Take cards of one colour") and not own,
        "costs 1 or 2": lambda: told["met"] == any(cards[n]["value"] in (1, 2) and cards[n]["colors"] and set(cards[n]["colors"]) <= most for n in at["taken"])
        and (told["met"] or told["go"] or bool(told["lit"]) and told["cost"] and all(cards[n]["value"] in (1, 2) for n in told["lit"])),
        "your first pack comes back to you next": lambda: set(pod.front[3]) <= set(first),
        "Your first pack is back": lambda: set(pack) < set(first) and len(page["gone"]) == 6,
        "Go on until the pack is empty": lambda: page["round"] == 1 and len(pack) == 4,
        "Take the last two": lambda: page["round"] == 1 and len(pack) == page["take"] == 2 and told["pile"],
        "Open the second pack": lambda: page["round"] == 2 and at["sealed"] and len(pack) == 14,
    }
    said = [name for name in checks if name in say]
    return "nobody has checked this line" if len(said) != 1 else None if checks[said[0]]() else said[0]


@pytest.mark.parametrize("level", ["regular", "hard"])
def test_it_can_be_followed_to_its_end(level):
    """On Hard too, though it is given on Regular: the three others take other cards there."""
    steps, first = [], []
    for drafting, page, at, told in followed(level, as_told):
        first = first or page["pack"]
        assert holds(drafting, page, at, told, first) is None, (told, page["pack"])
        assert level == "hard" or told["go"] or told["lit"] or told["done"] == 6, told
        steps.append(told["done"])
    assert steps == sorted(steps) and set(steps) == set(range(7))


@pytest.mark.parametrize("n", range(10))
def test_whoever_goes_another_way_is_told_nothing_that_is_not_so(n):
    first: list[str] = []
    for drafting, page, at, told in followed("hard" if n % 2 else "regular", by_chance(n, (n % 4) / 4)):
        first = first or page["pack"]
        assert (wrong := holds(drafting, page, at, told, first)) is None, (wrong, told, page["pool"], at["taken"], page["pack"])


def test_what_cleo_passes_on_comes_to_the_person_and_theirs_goes_to_ada():
    drafting = dealt()
    mine, cleos = list(drafting.pod.pack), list(drafting.pod.front[3])
    drafting.pick(mine[:2])
    assert drafting.pod.front[1] == mine[2:] and drafting.pod.pack == [n for n in cleos if n not in drafting.run.theirs[0][2]]


def test_the_deck_is_ready_and_ada_is_the_first_to_play():
    drafting, dice = dealt(), random.Random(3)
    while drafting.phase == "pick":
        drafting.pick(dice.sample(drafting.pod.pack, min(2, len(drafting.pod.pack))))
    page = seen(drafting)
    ready, changed, short = (tells(page, seen=known, deck=page["deck"], short=lacks) for known, lacks in ((False, 0), (True, 0), (True, 1)))
    assert page["deck"] == page["suggested"] and page["size"] == 40 and "Your deck is ready" in ready["say"] and not ready["go"]
    left = {n for n in page["pool"] if n not in page["deck"]["spells"]}
    assert not ready["lit"] and set(short["lit"]) <= left and all(set(page["cards"][n]["colors"]) <= {c for c, k in page["deck"]["lands"].items() if k} for n in short["lit"])
    assert "Play Ada first" in changed["say"] and page["next"]["name"] == "Ada" and changed["go"]
    assert "at least forty cards" in short["say"] and page["least"] == 40 and not short["go"]
    assert all(len(told["say"].split()) <= 12 for told in (ready, changed, short))
    drafting.next_match()
    drafting.began("m")
    drafting.ended(True)        # "a win earns you one of her cards"
    won = drafting.beaten()[0]
    drafting.take(won)
    assert drafting.prize(0) == won and tells(seen(drafting), seen=True, deck=page["deck"], short=0) is None
