"""The two counting programs hold the collector back as the server does (`uncollected`) and no longer switch it off for a whole match."""
import sys
from pathlib import Path

root = Path(sys.argv[1])


def change(path: str, *pairs: tuple[str, str]) -> None:
    text = (root / path).read_text()
    for old, new in pairs:
        assert text.count(old) == 1, (path, old, text.count(old))
        text = text.replace(old, new)
    (root / path).write_text(text)


change("scripts/table/count.py",
       ("    gc.disable()  # the copies a bot throws away are cleared between matches, not during one\n    while True:\n",
        "    while True:\n"),
       ("        out.put(play(registry, rules, job(registry, rules, missing[at], args.seed, args.every), args.seed))\n        gc.collect()\n",
        "        with uncollected():  # switched off for a whole match, one of Magic kept 7 GB of thrown-away games (2026-12-28)\n"
        "            out.put(play(registry, rules, job(registry, rules, missing[at], args.seed, args.every), args.seed))\n        gc.collect()\n"),
       ("    from src.ai.core import bench\n", "    from src.ai.core import bench\n    from src.ai.core.uncollected import uncollected\n"))
change("scripts/yardstick.py",
       ("    if sys.implementation.name == \"cpython\":  # the copies a bot throws away are cleared between matches, not during one\n        gc.disable()\n", ""),
       ("        out.put(play_one(registry, {**job, \"n\": n}, bots, args.seed))\n        gc.collect()\n",
        "        with uncollected():  # switched off for a whole match, one of Magic kept 7 GB of thrown-away games (2026-12-28)\n"
        "            out.put(play_one(registry, {**job, \"n\": n}, bots, args.seed))\n        gc.collect()\n"))
