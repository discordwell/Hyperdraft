"""pair.py <first> <how many> <out.jsonl>: the lines told to a visiting AI (``Bot.lines``, 3 seconds) on full positions of Minecraft, each in a process of its
own. Run it once with the tree as it was and once with the mended one (BOUNDS_TREE), then compare."""
import json, sys
from climb import look
first, n, out = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
for seed in range(first, first + n):
    m = look(seed, [])
    with open(out, "a") as f:
        f.write(json.dumps({"seed": seed, **m}) + "\n")
