"""setw.py weights.json : writes the weights into src/ai/minecraft/bot.py (rounded), formatted."""
import json, re, sys
p = "src/ai/minecraft/bot.py"; s = open(p).read(); f = json.load(open(sys.argv[1]))
def block(name, items, per):
    out, row = [], []
    for k, v in items:
        row.append(f'"{k}": {round(v, 2) + 0.0:g}')
        if len(", ".join(row)) > 110: out.append("    " + ", ".join(row) + ","); row = []
    if row: out.append("    " + ", ".join(row) + ",")
    return f"{name} = {{\n" + "\n".join(out) + "\n}\n"
for name in ("W", "KEY", "SPECIAL"):
    items = [(k.split("/", 1)[1], v) for k, v in f.items() if k.startswith(name + "/") and not (name == "SPECIAL" and abs(v) < 0.15)]
    a = s.index(f"\n{name} = {{") + 1; b = s.index("\n}\n", a) + 3
    s = s[:a] + block(name, items, 8) + s[b:]
mat = [f[f"MAT/{i}"] for i in range(5)]
s = re.sub(r"\nMAT = \([^)]*\)", "\nMAT = (" + ", ".join(f"{round(x, 2):g}" for x in mat) + ")", s)
open(p, "w").write(s)
