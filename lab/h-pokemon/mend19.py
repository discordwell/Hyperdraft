"""On a phone what was laid on the lower half of a small Pokémon came back by itself: the finger's late click fell on the minus that had come up under it. And an Energy that waits for its Pokémon has a rim."""
import sys
from pathlib import Path

TOP = Path("~/wt/h-pokemon/frontend/src/table/games/pokemon")


def swap(file: str, old: str, new: str) -> None:
    path = TOP / file
    text = path.read_text()
    assert text.count(old) == 1, (file, text.count(old), old[:60])
    path.write_text(text.replace(old, new))


if sys.argv[1] == "test":
    swap("promises.test.tsx", "// --- What nobody knows yet, and what has to be seen ---", """// On a phone an Energy pressed on to the lower half of a benched Pokémon came straight back, and nothing said so: the minus comes up under the finger, and
// a finger's click arrives after it has gone (2026-12-28).
it('what a finger has laid on a Pokémon is not taken back by the click that comes after it', async () => {
  const energy = { name: 'Lightning Energy', kind: 'Energy' };
  const { mine } = await sit('fight', {
    board: { cards: { ...cards, e1: energy, e2: energy }, ask: { ...ASK, words: 'Electric Generator: attach up to 2 Lightning Energy', where: 'play', options: [me], source: 'Electric Generator', may_stop: 'No more', lay: { many: 2, energy: 'Lightning', cards: ['e1', 'e2'] } } },
    moves: [pick(me, 'Attach it'), { ...END, id: 'stop', kind: 'stop', label: 'No more', targets: [] }],
  });
  press(mine, 'touch');
  await waitFor(() => expect(big().textContent).toBe('Attach 1'));
  const minus = document.querySelector('.pk-less')!;
  fireEvent.click(minus, { detail: 1 });
  expect(big().textContent).toBe('Attach 1');
  fireEvent.pointerDown(minus, { pointerType: 'touch' });
  fireEvent.click(minus, { detail: 1 });
  await waitFor(() => expect(big().textContent).toBe('Attach none'));
});

// --- What nobody knows yet, and what has to be seen ---""")
else:
    swap("lay.tsx", "/** What lies on a Pokémon so far, and the small minus", """/** A small button at a Pokémon's corner. It comes up under the finger that has just pressed there, and a finger's click arrives after that: only a press that began on it counts. */
export function Small({ onPress, sign, ...rest }: { onPress: () => void; sign: string; className: string; 'aria-label': string }) {
  const began = useRef(false);
  return (
    <button type="button" {...rest} onPointerDown={() => { began.current = true; }} onClick={(e) => {
      if (began.current || e.detail === 0) onPress(); // 0: a key
      began.current = false;
    }}><i aria-hidden>{sign}</i></button>
  );
}

/** What lies on a Pokémon so far, and the small minus""")
    swap("lay.tsx", "<button type=\"button\" className=\"pk-less\" aria-label={`Take one back from ${name}`} onClick={() => lay(id, true)}><i aria-hidden>−</i></button>",
         "<Small className=\"pk-less\" aria-label={`Take one back from ${name}`} sign=\"−\" onPress={() => lay(id, true)} />")
    swap("lay.tsx", "import { usePlay } from '../../kit';\n", "import { useRef } from 'react';\nimport { usePlay } from '../../kit';\n")
    swap("gives.tsx", "<button type=\"button\" className=\"pk-less\" aria-label={`Leave one damage counter on ${name}`} onClick={() => takeFewer(id, less + 1)}><i aria-hidden>−</i></button>",
         "<Small className=\"pk-less\" aria-label={`Leave one damage counter on ${name}`} sign=\"−\" onPress={() => takeFewer(id, less + 1)} />")
    swap("gives.tsx", "<button type=\"button\" className=\"pk-less pk-more\" aria-label={`Take one damage counter more from ${name}`} onClick={() => takeFewer(id, less - 1)}><i aria-hidden>+</i></button>",
         "<Small className=\"pk-less pk-more\" aria-label={`Take one damage counter more from ${name}`} sign=\"+\" onPress={() => takeFewer(id, less - 1)} />")
    swap("pokemon.css", ".pk-spread-card:is([data-aimed], [data-chosen], [data-held])::after { ", ".pk-spread-card:is([data-aimed], [data-chosen], [data-held])::after { opacity: 1; ")
print("done")
