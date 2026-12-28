"""The guard against a finger's late click forgot what the finger had touched as soon as the press had let go of something held: its memory lay in an effect that is set up anew then. In the frame, so for every game."""
import sys
from pathlib import Path

TOP = Path("~/wt/h-pokemon/frontend/src/table")


def swap(file: str, old: str, new: str, times: int = 1) -> None:
    path = TOP / file
    text = path.read_text()
    assert text.count(old) == times, (file, text.count(old), old[:60])
    path.write_text(text.replace(old, new))


if sys.argv[1] == "test":
    swap("games/pokemon/promises.test.tsx", "// --- What nobody knows yet, and what has to be seen ---", """// On a phone an Energy taken up and pressed on to the lower half of a small Pokémon came straight back, and nothing said so: the minus comes up under the
// finger, whose click arrives after it has gone. The frame keeps such a click off, but had forgotten what was touched once something had been held (2026-12-28).
it('what a finger has laid on a Pokémon is not taken back by the click that comes after it', async () => {
  const energy = { name: 'Lightning Energy', kind: 'Energy' };
  const { mine } = await sit('fight', {
    board: { cards: { ...cards, e1: energy, e2: energy }, ask: { ...ASK, words: 'Electric Generator: attach up to 2 Lightning Energy', where: 'play', options: [me, benched], source: 'Electric Generator', may_stop: 'No more', lay: { many: 2, energy: 'Lightning', cards: ['e1', 'e2'] } } },
    moves: [pick(me, 'Attach it'), pick(benched, 'Attach it'), { ...END, id: 'stop', kind: 'stop', label: 'No more', targets: [] }],
  });
  press(thing('e1', '.pk-spread'), 'touch');
  await waitFor(() => expect(thing('e1', '.pk-spread').hasAttribute('data-held')).toBe(true));
  press(mine, 'touch');
  await waitFor(() => expect(big().textContent).toBe('Attach 1'));
  fireEvent.click(document.querySelector('.pk-less')!, { detail: 1 });
  expect(big().textContent).toBe('Attach 1');
});

// --- What nobody knows yet, and what has to be seen ---""")
else:
    swap("play.tsx", "    let touchedOn: Element | null = null;\n", "")
    swap("play.tsx", "touchedOn = e.pointerType", "touchedOn.current = e.pointerType")
    swap("play.tsx", "const button = touchedOn && e.detail > 0", "const button = touchedOn.current && e.detail > 0")
    swap("play.tsx", "button.contains(touchedOn)", "button.contains(touchedOn.current)")
    swap("play.tsx", "    /** What a finger touched last, if it was a thing. The browser gives the click to what lies there by then: a card that had gone back into the hand\n     * left a pile under the finger, and that opened (kindling, 2026-12-24). */\n", "")
    swap("play.tsx", "  const pressedAt = useRef<{", """  /** What a finger touched last, if it was a thing. The browser gives the click to what lies there by then: a card that had gone back into the hand
   * left a pile under the finger, and that opened (kindling, 2026-12-24). It outlasts the listeners, which are set up anew when a hold ends (2026-12-28). */
  const touchedOn = useRef<Element | null>(null);
  const pressedAt = useRef<{""")
    swap("games/pokemon/pokemon.css", ".pk-spread-card:is([data-aimed], [data-chosen], [data-held])::after { ", ".pk-spread-card:is([data-aimed], [data-chosen], [data-held])::after { opacity: 1; ")
print("done")
