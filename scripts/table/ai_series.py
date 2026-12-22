"""A series of matches: Claude in a guest's seat against our bot, through the same address a person's AI uses.

    python scripts/table/ai_series.py hearthstone --model sonnet --effort low --matches 6 --at http://127.0.0.1:8130
    python scripts/table/ai_series.py depths --deck Wolfpack --foe Convoy --against hard --out /tmp/series

Each match is one headless ``claude`` run on the machine's own login, told no more than a person would tell it. The
record of every match (what it read, thought and played) is kept in ``--out`` beside ``series.jsonl``, which has one line
a match: deck, result, how it ended, the bot's level, tool calls, minutes and tokens. Decks are played from both seats in turn.
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import tempfile
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

PROMPT = "Take the seat with code {code} at Hyperdraft (your name: {name}) and play the match to its end. Play to win."


def ask(at: str, path: str, body: dict | None = None) -> dict:
    data = None if body is None else json.dumps(body).encode()
    request = urllib.request.Request(f"{at}/api/table{path}", data, {"Content-Type": "application/json"})
    with urllib.request.urlopen(request, timeout=60) as answer:
        return json.load(answer)


def one(args: argparse.Namespace, n: int) -> dict:
    deck, foe = (args.deck, args.foe)
    page = ask(args.at, "", {"game": args.game, "deck": deck, "foe_deck": foe, "level": args.against, "guest": "you",
                             "seed": args.seed + n})
    record = args.out / f"{args.game}-{args.model}-{args.seed + n}-{page['id']}.jsonl"
    config = json.dumps({"mcpServers": {"hyperdraft": {"type": "http", "url": f"{args.at}/mcp"}}})
    # A run started from inside another Claude Code must not take itself for a part of it; how it retries stays as set.
    env = {k: v for k, v in os.environ.items() if not k.startswith("CLAUDE") or "RETR" in k}
    began = time.time()
    with open(record, "w") as out, tempfile.TemporaryDirectory() as empty:
        subprocess.run(["claude", "-p", PROMPT.format(code=page["guest"]["code"], name=args.model.title()),
                        "--model", args.model, "--effort", args.effort, "--setting-sources", "", "--strict-mcp-config",
                        "--mcp-config", config, "--tools", "", "--allowedTools", "mcp__hyperdraft", "--verbose",
                        "--output-format", "stream-json", "--no-session-persistence"],
                       stdout=out, stderr=subprocess.STDOUT, cwd=empty, env=env, timeout=args.minutes * 60)
    end = ask(args.at, f"/{page['id']}")
    calls, last = {}, {}
    for line in record.read_text().splitlines():
        try:
            said = json.loads(line)
        except ValueError:
            continue
        if said.get("type") == "result":
            last = said
        for part in (said.get("message") or {}).get("content") or [] if said.get("type") == "assistant" else []:
            if isinstance(part, dict) and part.get("type") == "tool_use":
                tool = part["name"].removeprefix("mcp__hyperdraft__")
                calls[tool] = calls.get(tool, 0) + 1
    usage = last.get("usage") or {}
    row = {"game": args.game, "model": args.model, "effort": args.effort, "against": args.against, "seed": args.seed + n,
           "deck": end["decks"]["you"]["name"], "foe": end["decks"]["foe"]["name"], "won": (end["over"] or {}).get("won"),
           "over": end["over"], "life": [end["steps"][-1]["board"][s].get("life") for s in ("you", "foe")],
           "calls": calls, "minutes": round((time.time() - began) / 60, 1), "out_tokens": usage.get("output_tokens"),
           "read_tokens": (usage.get("cache_read_input_tokens") or 0) + (usage.get("cache_creation_input_tokens") or 0),
           "match": page["id"], "record": record.name, "last": str(last.get("result"))[:300]}
    with open(args.out / "series.jsonl", "a") as out:
        out.write(json.dumps(row) + "\n")
    return row


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("game")
    p.add_argument("--deck")
    p.add_argument("--foe")
    p.add_argument("--against", default="hard", choices=("hard", "regular"))
    p.add_argument("--model", default="sonnet")
    p.add_argument("--effort", default="low")
    p.add_argument("--matches", type=int, default=2)
    p.add_argument("--side", type=int, default=2, help="matches at once")
    p.add_argument("--seed", type=int, default=1000)
    p.add_argument("--minutes", type=float, default=60)
    p.add_argument("--at", default="http://127.0.0.1:8030")
    p.add_argument("--out", type=Path, default=Path(tempfile.gettempdir()) / "ai-series")
    args = p.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    won = played = 0
    with ThreadPoolExecutor(args.side) as pool:
        for row in pool.map(lambda n: one(args, n), range(args.matches)):
            played += row["won"] is not None
            won += row["won"] is True
            print(f"{row['deck']} v {row['foe']}: {'won' if row['won'] else 'lost' if row['won'] is False else 'not finished'}"
                  f" ({(row['over'] or {}).get('cause')}) {row['life']} {row['minutes']} min {row['calls']}"
                  f" {row['out_tokens']} tokens out, {row['read_tokens']} read", flush=True)
    print(f"{args.model} at {args.effort} against {args.against}: {won} of {played}")


if __name__ == "__main__":
    main()
