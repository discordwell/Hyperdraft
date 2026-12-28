"""One case is enough: the frame's own choice goes while the answer is on its way, just as Yu-Gi-Oh!'s question does, and was red before."""
from pathlib import Path

at = Path('~/wt/h-pokemon/frontend/src/table/spends.test.tsx')
s = at.read_text()
for old, new in [
    ("28, Yu-Gi-Oh!: the board drew its question anew\n  // when the answer came, and the word stood in the middle of the table instead of at the button to press.\n",
     "28, Yu-Gi-Oh!: the question\n  // goes while the answer is on its way, and the word stood in the middle of the table instead of at the button to press.\n"),
    ("it.each(['a button', 'a button that goes meanwhile', 'a card let go on its target'])", "it.each(['a button', 'a card let go on its target'])"),
    ("targets: ['imp'] }), pressed = how.startsWith('a button');\n", "targets: ['imp'] }), pressed = how === 'a button';\n"),
    ("    if (how === 'a button that goes meanwhile') plays({ Board: () => <Small key={`${usePlay().table.yours}`} /> });\n", ""),
    ("import { Hand, MoveButton, Place, Thing, usePlay } from './kit';", "import { Hand, MoveButton, Place, Thing } from './kit';"),
]:
    assert s.count(old) == 1, old
    s = s.replace(old, new)
at.write_text(s)
