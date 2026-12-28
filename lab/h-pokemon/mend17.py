"""Damage counters that all go onto one Pokémon are told as one number: "10 to Latias ex" stood there six times and ran out of the line."""
from pathlib import Path

path = Path("~/wt/h-pokemon/frontend/src/table/games/pokemon/index.tsx")
text = path.read_text()
old = "  const harm = beats.filter((b) => ['damage', 'counters', 'recoil'].includes(b.kind) && b.n), hits = harm.map("
assert text.count(old) == 1
text = text.replace(old, """  const harm: typeof beats = []; // counters laid one by one on the same Pokémon are one number (2026-12-28)
  for (const b of beats.filter((one) => ['damage', 'counters', 'recoil'].includes(one.kind) && one.n)) {
    const same = b.kind === 'counters' ? harm.findIndex((one) => one.kind === 'counters' && one.on === b.on) : -1;
    if (same < 0) harm.push(b);
    else harm[same] = { ...harm[same], n: Number(harm[same].n) + Number(b.n) };
  }
  const hits = harm.map(""")
path.write_text(text)
print("done")
