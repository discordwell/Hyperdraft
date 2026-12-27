import pathlib
R = pathlib.Path('~/wt/mend2-cats/frontend/src/table/games/cats')
def edit(name, *subs):
    p = R / name; s = p.read_text(encoding='utf-8')
    for old, new in subs:
        assert s.count(old) == 1, (name, s.count(old), old[:90])
        s = s.replace(old, new)
    p.write_text(s, encoding='utf-8')
p = R / 'Marks.tsx'; s = p.read_text(encoding='utf-8')
a = s.index('/** A sentence with its signs in it (`GameModule.signs`)'); b = s.index('/** What is known of a cat in a trick.')
s = s[:a] + s[b:]
s = s.replace("const SIGN = /", "export const SIGN = /").replace("import { Fragment, type CSSProperties, type ReactNode } from 'react';", "import type { CSSProperties } from 'react';")
s = s.replace("/** The signs of the rules on the page (`paint/marks.ts` paints them): one by itself, a row of them, or in the middle of a sentence. */", "/** The signs of the rules on the page (`paint/marks.ts` paints them): one by itself, or a row of them; in the middle of a sentence they stand in `AsOnTable.tsx`. */")
p.write_text(s, encoding='utf-8')
edit('Marks.test.tsx',
 ("import { comesTrue, marksIn, rowOf, rowsUnder, withSigns, type Fared } from './Marks';", "import { withSigns } from './AsOnTable';\nimport { comesTrue, marksIn, rowOf, rowsUnder, type Fared } from './Marks';"),
 ("""  expect(comesTrue(wins, { ...met, hushed: true })).toBe(false); // the Brigadier stops it
""", """  expect(comesTrue(wins, { ...met, hushed: true })).toBe(false); // the Brigadier stops it
  // Of a cat of theirs the couches are told the other way round: the one it lies on is theirs, the one it minds from anywhere is yours.
  const at = (says: string, theirs: boolean, place: 'couch' | 'bowl') => comesTrue(says, { ...met, theirs, place });
  expect([at('{sofa:theirs}On their couch', true, 'couch'), at('{sofa:theirs}On their couch', true, 'bowl'), at('{sofa}For each cat on your couch', true, 'bowl'), at('{sofa:none}your couch', true, 'bowl'), at('{sofa:to theirs}she sits', true, 'bowl')]).toEqual([true, false, true, true, true]);
  expect([at('{sofa:theirs}For each cat on their couch', false, 'bowl'), at('{sofa:also}as well', false, 'bowl')]).toEqual([true, true]);
"""),
)
edit('index.tsx',
 ("import { withSigns } from './Marks';", "import { withSigns } from './AsOnTable';"),
)
edit('Signs.tsx',
 ("function Mouths({ eat, then, holds }: { eat: number; then: number | null; holds: number }) {\n  const n = Math.max(holds, eat, then ?? 0);\n  return (\n    <span className=\"cats-mouths\" aria-label={`${eat} of ${holds}`}>",
  "export function Mouths({ eat, then, holds, says }: { eat: number; then: number | null; holds: number; says?: ReturnType<typeof useSaid> }) {\n  const n = Math.max(holds, eat, then ?? 0);\n  return (\n    <span className=\"cats-mouths\" {...says}>"),
 ("""        <Paw /><Num size="calc(var(--h) * .26)">{signed(more)}</Num>
      </span>""", """        <Paw /><Num size="calc(var(--h) * .26)">{signed(more)}</Num>
      </span>"""),
)
