#!/usr/bin/env python3
"""Starts one agent that knows nothing but what it is given here. Its answer goes to stdout.

  python3 yard/tools/lead/cold.py title.png opening-1.png [--also "The last two are cards one gets on the way."]
      the cold look (cold.md) at pages in their order, pictures or texts (.txt): one to three minutes
  python3 yard/tools/lead/cold.py --order story.txt [--web]
      another order, whole, for whoever has to begin with nothing: under.md with his message in its place; --web: it may search and read the web

An agent started from a session gets that session's last messages and our pages along with its task. Asked about an opening the owner had just
spoken of, one said itself that it "was not fully cold" (2026-12-27). This one is started outside: an empty folder, the order, the pages, and no
tool but the one that opens a file (and the web, where that is asked for).
"""
import argparse
import contextlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

CLAUDE = ["claude", "-p", "--setting-sources", "", "--no-session-persistence"]


def look():
    """The order of the cold look: what stands under the line of cold.md."""
    return Path(__file__).with_name("cold.md").read_text().split("\n---\n", 1)[1].strip()


def said(stream):
    """Everything it said after it last opened a file. An answer longer than one message goes on in a second one, and plain `claude -p` prints the last alone: two thirds of a game's
    hidden page were lost that way (1 January 2027)."""
    texts = []
    for line in stream.splitlines():
        with contextlib.suppress(ValueError, KeyError, TypeError):
            event = json.loads(line)
            for block in event["message"]["content"] if event["type"] == "assistant" else ():
                if block["type"] == "tool_use":
                    texts = []
                elif block["type"] == "text":
                    texts.append(block["text"])
    return "".join(texts).strip()


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("pages", nargs="*")
    p.add_argument("--also", default="", help="one plain sentence on what kind of pages they are, never on what they should say")
    p.add_argument("--order", help="a file with another order than the cold look's")
    p.add_argument("--web", action="store_true")
    p.add_argument("--model", default="claude-opus-5-6")
    p.add_argument("--effort", default="high")
    a = p.parse_args()
    if not a.pages and a.order is None:
        p.error("which pages?")
    ask, who = (Path(a.order).read_text().strip(), "You make games.") if a.order else (look(), "You look at pages and say what you see.")
    with tempfile.TemporaryDirectory(prefix="cold-") as folder:
        if a.pages:  # numbered: a file's name would tell what it is
            copies = [str(shutil.copyfile(page, Path(folder, f"page-{i}{Path(page).suffix.lower()}"))) for i, page in enumerate(a.pages, 1)]
            ask = "\n".join([f"{ask}\n\nNothing on these pages can be pressed: say only what you expect. {a.also}".rstrip(), "Open them in this order:", *copies])
        tools = "Read,WebSearch,WebFetch" if a.web else "Read"
        run = [*CLAUDE, "--output-format", "stream-json", "--verbose", "--tools", tools, "--allowedTools", tools, "--model", a.model, "--effort", a.effort, "--system-prompt", who]
        ran = subprocess.run(run, input=ask, text=True, capture_output=True, cwd=folder, timeout=1800, env={**os.environ, "CLAUDE_CODE_DISABLE_AUTO_MEMORY": "1"})
    text = said(ran.stdout)
    print(text)
    if ran.returncode != 0 or not text:
        print(f"cold: no answer ({ran.returncode}): {ran.stderr.strip()[-400:]}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
