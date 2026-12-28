"""The test for "Once more" at the button, written before the mending."""
from pathlib import Path

at = Path('~/wt/h-pokemon/frontend/src/table/spends.test.tsx')
s = at.read_text()
old_head = """  // 24, Magic: one press on "Pay 3 life" at 3 life was the end of the match, and nothing takes that back.
  it.each(['a button', 'a card let go on its target'])('what loses the match takes a second press: %s', async (how) => {
    const pays = move('pay', { kind: 'pick', label: 'Pay 3 life', targets: ['imp'] });
    if (how === 'a button') server.match"""
new_head = """  // 24, Magic: one press on "Pay 3 life" at 3 life was the end of the match, and nothing takes that back. 28, Yu-Gi-Oh!: the board drew its question anew
  // when the answer came, and the word stood in the middle of the table instead of at the button to press.
  it.each(['a button', 'a button that goes meanwhile', 'a card let go on its target'])('what loses the match takes a second press: %s', async (how) => {
    const pays = move('pay', { kind: 'pick', label: 'Pay 3 life', targets: ['imp'] }), pressed = how.startsWith('a button');
    if (how === 'a button that goes meanwhile') plays({ Board: () => <Small key={`${usePlay().table.yours}`} /> });
    if (pressed) server.match"""
assert s.count(old_head) == 1
s = s.replace(old_head, new_head)
for old, new in [
    ("    await sit(how === 'a button' ? 'imp' : 'bolt');\n", "    await sit(pressed ? 'imp' : 'bolt');\n"),
    ("    const act = () => (how === 'a button' ? press(", "    const act = () => (pressed ? press("),
    ("    await screen.findByText('Once more');\n", "    expect(!!(await screen.findByText('Once more')).closest('button')).toBe(pressed);\n"),
    ("import { Hand, MoveButton, Place, Thing } from './kit';", "import { Hand, MoveButton, Place, Thing, usePlay } from './kit';"),
]:
    assert s.count(old) == 1, old
    s = s.replace(old, new)
at.write_text(s)
