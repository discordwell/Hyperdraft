import pathlib, sys
root = pathlib.Path(__file__).resolve().parents[4]
def swap(path, *pairs):
    p = root / path
    t = p.read_text()
    for a, b in pairs:
        if t.count(a) != 1: sys.exit(f"{path}: {t.count(a)} of {a[:60]!r}")
        t = t.replace(a, b)
    p.write_text(t)
swap("yard/packages/client/src/encounter/RuleSign.tsx",
  ("  // What the count comes to with the cards on the clip, where the rule tells it.\n", "  // What the count comes to if the turn ends as it stands, where the rule tells it: at The Pot he sees which blow to stop before he lays a card.\n"),
  ("const then = busy || staging.spend.length === 0 ? undefined :", "const then = busy ? undefined :"))
swap("yard/packages/content-noir/src/act1/fights/dunphys.ts", ("cards left in your hand that cost his number or more", "cards left in your hand that together cost his number or more"))
swap("yard/games/four-dollars/wiki/hints.ts", ("the first turn they cost his number or more, you have won.", "the first turn that together they cost his number or more, you have won."))
swap("docs/yard/four-dollars/fights.md", ("cards left in your hand that cost his number or more", "cards left in your hand that together cost his number or more"))
swap("docs/yard/four-dollars/staying.md",
  ("**Then.** \"End a turn with cards left in your hand that cost his number or more", "**Then.** \"End a turn with cards left in your hand that together cost his number or more"),
  ("With a card on the clip the sign says what their blows will leave: 40 → 20.", "The sign says what their blows will leave if the turn ends as it stands: 40 → 20."))
