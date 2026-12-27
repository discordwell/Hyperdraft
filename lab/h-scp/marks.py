"""Fill the landed commits into SHARED.md and scp.checked."""
from pathlib import Path
H = Path('~/hands'); S = H / 'SHARED.md'; t = S.read_text()
for head in ('| Wiki, a deck: "+ Hold" lies', '| The strip of a card held open on a phone', '| First page of a game: the decks one has chosen'):
    row = next(l for l in t.splitlines() if l.startswith(head)); cells = row.rstrip(' |').split(' | ')
    new = row[:row.index('| h-scp |') + len('| h-scp |')] + ' 0b54aec756 |'
    t = t.replace(row, new)
S.write_text(t)
c = H / 'scp.checked'; had = c.read_text()
for old in ('D1 = W3 | the button goes: nobody knew what it does\n', 'D2 = W4 | the button goes\n'): had = had.replace(old, '')
c.write_text(had.rstrip('\n') + '''
W2 | mended in 1ebe2809b1, for every game
W3 | mended in 1ebe2809b1: the button is gone, nobody knew what it was for
D1 = W3 | the same
W4 = W3 | the same
D2 = W3 | the same
P1 | mended in 2d4ce37d9a, for every game
W10 | mended in 30d046e734, for every game
D5 | mended in a52a7e4baf and 8d6afa4230
W5 | mended in 8d6afa4230
D3 | mended in 8d6afa4230
W6 | mended in 8d6afa4230
P2 | mended in 8d6afa4230: "Break in" stands on the cell and beats until the second touch
P5 | mended in 8d6afa4230
D6 | mended in 8d6afa4230: the money says "One action takes 2 more" and lies clear of the matches
P7 | h-clankers mends it for all (the mark of won and lost on a first page)
W9 = P7 | the same; a mouse sees nothing either, told to h-clankers
''')
