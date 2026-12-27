import pathlib
R = pathlib.Path('~/wt/mend2-cats/frontend/src/table/games/cats')
def edit(name, *subs):
    p = R / name; s = p.read_text(encoding='utf-8')
    for old, new in subs:
        assert s.count(old) == 1, (name, s.count(old), old[:90])
        s = s.replace(old, new)
    p.write_text(s, encoding='utf-8')

edit('types.ts',
 ("""  library: number;
""", """  library: number;
  /** How many cats of its basket still come to its hand. */
  comes: number;
"""),
 ("""  /** `cat` has a number and a breed; `head` is the head of a house; `place` is one of its three places, its points or the hedge; `sign` is one of the table. */""",
  """  /** `cat` has a number and a breed; `head` is the head of a house; `place` is one of its three places, its points or the hedge, its number in its name; `sign` is one of the table.
   *  What a sign says stands here once, for whoever points at it or at its number (`Said`, Signs.tsx). */"""),
 ("""  /** Of a cat and a head: `text` with a sign before the words it stands for, "{plate:+4}4 points" (Marks.tsx). */""",
  """  /** Of a cat and a head: `text` with a sign before the words it stands for, "{plate:+4}4 points" (Marks.tsx). "You" is who reads: of a cat that works for the other house it is told the other way round. */"""),
)
edit('Marks.tsx',
 ("""/** What is known of a cat in a trick. `won` null: nobody can say yet. `counts`: its own power is a part of its number. `by`: its power won, whatever the numbers. */
export interface Fared { won: boolean | null; leads: boolean; place: PlaceName | null; counts: boolean; by: boolean; hushed: boolean }
""", """/** What is known of a cat in a trick. `won` null: nobody can say yet. `counts`: its own power is a part of its number. `by`: its power won, whatever the numbers. `theirs`: they play it, and its signs are told the other way round. */
export interface Fared { won: boolean | null; leads: boolean; place: PlaceName | null; counts: boolean; by: boolean; hushed: boolean; theirs?: boolean }
"""),
 ("""const PLACE: Readonly<Record<string, PlaceName>> = { sofa: 'couch', sun: 'sunbeam', dish: 'bowl', room: 'bowl' };
""", """const PLACE: Readonly<Record<string, PlaceName>> = { sun: 'sunbeam', dish: 'bowl', room: 'bowl' };
"""),
 ("counts, by, hushed }: Fared): boolean | null {", "counts, by, hushed, theirs = false }: Fared): boolean | null {"),
 ("""    case 'sofa': case 'sun': case 'dish': case 'room': return ['theirs', 'to', 'also'].some((w) => first.also.has(w)) ? true : place && PLACE[first.name] === place;
""", """    case 'sofa': return first.also.has('to') || first.also.has('also') || first.also.has('theirs') !== theirs ? true : place && place === 'couch'; // the couch of the other house it minds from wherever it lies
    case 'sun': case 'dish': case 'room': return place && PLACE[first.name] === place;
"""),
)
edit('paint/marks.ts',
 (""" *       knows the place. both: in both houses. hushed: the other's power is nothing. home: stays with its owner.
 * TABLE high, low: which number wins. blanket: nobody sees who. paw: somebody chooses.
 * `theirs` puts the hedge before it: the house beyond.
""", """ *       knows the place. both: in both houses. hushed: the other's power is nothing. home: stays with its owner.
 * TABLE high, low: which number wins. `head:?`: you still choose something.
 * `theirs` puts the hedge before it: the house beyond, whoever of the two reads it.
 * The wiki tells every one of them (`signs` in `src/wiki/cats.py`), and those of `AsOnTable.tsx`.
"""),
 ("import { PATCH, basket, blanket, bowl, patch, rosette, sun, tag } from './signs';", "import { PATCH, basket, bowl, patch, rosette, sun, tag } from './signs';"),
 ("""  behind: (g) => {
    for (const [x, y, w, h, n] of [[16, -14, 56, 62, 9], [-25, 23, 42, 42, 3]] as const) {""",
  """  behind: (g, { also }) => { // the plate beyond the hedge is theirs
    const far = also.has('theirs') ? 3 : 9, near = 12 - far;
    for (const [x, y, w, h, n] of [[16, -14, 56, 62, far], [-25, 23, 42, 42, near]] as const) {"""),
 ("gouache(g, rr(x - w / 2, y - h / 2, w, h, 7), n === 3 ? PAL.enamel : '#5b75ba', { tex: 0.25 });\n      if (n === 9) {", "gouache(g, rr(x - w / 2, y - h / 2, w, h, 7), n === near ? PAL.enamel : '#5b75ba', { tex: 0.25 });\n      if (n === far) {"),
 ("num(g, n, x, n === 9 ? y - 7 : y, h * 0.76, '#ffffff');", "num(g, n, x, n === far ? y - 7 : y, h * 0.76, '#ffffff');"),
 ("""  steal: (g) => {
    face(g, 13, 4, 27, '#7d86a8');
    hedge(g, 96);
    hop(g, [26, -36], [-16, -40], [-33, 6]);
  },""", """  steal: (g, { also }) => {
    if (also.has('theirs')) { // one of yours, over the hedge and away
      hedge(g, 96);
      face(g, -16, 14, 27);
      hop(g, [-20, -24], [12, -46], [31, 0]);
      return;
    }
    face(g, 13, 4, 27, '#7d86a8');
    hedge(g, 96);
    hop(g, [26, -36], [-16, -40], [-33, 6]);
  },"""),
 ("""  blanket: (g) => at(g, -4, 41, 0.8, () => blanket(g, 0, 0, 1)),
  paw: (g) => {
    fill(g, curve([[0, -6], [20, 6], [28, 26], [14, 38], [0, 34], [-14, 38], [-28, 26], [-20, 6]]), '#7a3a22');
    for (const [x, y, t] of [[-32, -4, -0.35], [-13, -25, -0.1], [13, -25, 0.1], [32, -4, 0.35]] as const) fill(g, ell(x, y, 10, 14, t), '#7a3a22');
  },
""", ""),
 ("""  if (also.has('theirs')) hedge(g, w);
""", """  if (also.has('theirs') && name !== 'behind' && name !== 'steal') hedge(g, w); // those two have it among them
"""),
 ("""  head: (g, { n }) => {
    face(g, n ? -8 : 0, n ? -8 : 0, n ? 35 : 43);
    if (!n) return;
    fill(g, ell(23, 22, 26, 26), CREAM);
    fill(g, ell(23, 22, 22, 22), '#7a3a22');
    num(g, n, 23, 22, 38, CREAM);
  },""", """  head: (g, { n, also }) => {
    const up = also.has('theirs') ? 14 : 0;
    face(g, n ? -8 : 0, (n ? -8 : 0) - up / 2, n ? 35 : up ? 38 : 43, up ? '#7d86a8' : GINGER);
    if (!n) return;
    fill(g, ell(23, 22 - up, 26, 26), CREAM);
    fill(g, ell(23, 22 - up, 22, 22), '#7a3a22');
    num(g, n, 23, 22 - up, 38, CREAM);
  },"""),
)
