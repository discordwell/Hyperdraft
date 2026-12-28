from pathlib import Path
R = Path("~/wt/h-scp")
def put(path, *pairs):
    p = R / path; s = p.read_text()
    for a, b in pairs:
        assert s.count(a) == 1, (path, s.count(a), a); s = s.replace(a, b)
    p.write_text(s)
put("src/table/match.py", ('''UNSURE = {"unsure": True}  # stands in a preview's board where the deals disagree
''', '''UNSURE = {"unsure": True}  # stands in a preview's board where the deals disagree
MAYBE = {**UNSURE, "maybe": True}  # a card that lies there in some of the deals only: so many more there may be
'''), ('''            return stay + [dict(UNSURE) for _ in range(max(map(len, boards)) - len(stay))]
''', '''            fewest, most = min(map(len, boards)), max(map(len, boards))
            return stay + [dict(UNSURE) for _ in range(fewest - len(stay))] + [dict(MAYBE) for _ in range(most - fewest)]
'''))
put("tests/table/test_what_a_match_promises.py", ('''"hand": ["a", "b", UNSURE], "life": 20''', '''"hand": ["a", "b", MAYBE], "life": 20'''))
put("tests/table/test_cats_promises.py", ('''and {"unsure": True} in shown:''', '''and any(isinstance(one, dict) and one.get("unsure") for one in shown):'''),
    ('''for one in shown if one != {"unsure": True} and one not in is_]''', '''for one in shown if not (isinstance(one, dict) and one.get("unsure")) and one not in is_]'''))
put("tests/table/test_scp_promises.py", ('''    if isinstance(shown, list) and {"unsure": True} in shown:  # cards: those that surely lie there, and up to so many more
        return [f"{path}: {c} is not in {is_}" for c in shown if c != {"unsure": True} and c not in is_]
''', '''    if isinstance(shown, list) and any(isinstance(c, dict) for c in shown):  # cards: those that surely lie there, and up to so many more
        least = sum(not (isinstance(c, dict) and c.get("maybe")) for c in shown)
        return [f"{path}: {c} is not in {is_}" for c in shown if not isinstance(c, dict) and c not in is_] + ([] if least <= len(is_) <= len(shown) else [f"{path}: {shown} is {is_}"])
'''))
put("frontend/src/table/types.ts", ('''  unsure: true;
}
''', '''  unsure: true;
  /** One of the cards of a pile that may lie there or not: how many they are is unsure too. */
  maybe?: true;
}
'''), ('''const UNSURE = Object.defineProperties({ unsure: true as const }, {
  [Symbol.iterator]: { value: function* () { yield '?'; } }, // React draws what it can walk through
  toString: { value: () => '?' },
}) satisfies Unsure;
''', '''const drawn = (it: Unsure): Unsure => Object.defineProperties(it, {
  [Symbol.iterator]: { value: function* () { yield '?'; } }, // React draws what it can walk through
  toString: { value: () => '?' },
});
const UNSURE = drawn({ unsure: true }), MAYBE = drawn({ unsure: true, maybe: true });
'''), ('''  if (isUnsure(told)) return UNSURE as T;
''', '''  if (isUnsure(told)) return (told.maybe ? MAYBE : UNSURE) as T;
'''))
put("frontend/src/table/kit/compare.ts", ('''  if (Array.isArray(here)) return here.length;
''', '''  if (Array.isArray(here)) return here.some((card) => isUnsure(card) && card.maybe) ? UNKNOWN : here.length; // "7" stood red over a pile that a lie would go to, and told that it was one (2026-12-28, SCP)
'''))
put("frontend/src/table/foreseen.test.tsx", ('''// 22, Nine Fires: an answer was given with the big button;''', '''// 28, SCP: the guards' thrown-away cards read "6 7" before a break-in: so it was a lie that lay there, for only lies go to that pile.
it('of a pile that may get a card says "?", and of one that surely gets one how many it has then', async () => {
  const pile = (last: object) => ({ ...board({}, { discard: ['orc', last] }) }) as unknown as Board;
  plays({ Board: () => <><Small /><b className="pile"><Stat of="foe.discard" /></b></> });
  server.match = page([step(0, board({}, { discard: ['orc'] }))]);
  for (const [last, reads] of [[{ unsure: true, maybe: true }, '?'], [{ unsure: true }, '2']] as const) {
    server.preview = { ok: true, sure: false, board: pile(last) };
    const { unmount } = await sit();
    pull(el('bolt'), el('imp'));
    await waitFor(() => expect(document.querySelector('.pile .t-then')).toHaveTextContent(reads));
    unmount();
  }
});

// 22, Nine Fires: an answer was given with the big button;'''))
