import pathlib, re
root = pathlib.Path(".")
def edit(name, *subs):
    p = root / name; s = p.read_text()
    for a, b in subs:
        assert s.count(a) == 1, (name, a[:90], s.count(a)); s = s.replace(a, b)
    p.write_text(s)

edit("types.ts",
  ("  /** `cat` has a number and a breed; `head` is the head of a house; `place` is one of its three places, its points or the hedge. */\n  kind: 'cat' | 'head' | 'place';",
   "  /** `cat` has a number and a breed; `head` is the head of a house; `place` is one of its three places, its points or the hedge; `sign` is one of the table. */\n  kind: 'cat' | 'head' | 'place' | 'sign';"),
  ("  short: string;\n", "  /** Of a cat and a head: `text` with a sign before the words it stands for, \"{plate:+4}4 points\" (Marks.tsx). */\n  says?: string;\n"),
  ("  /** The same in a few words, for the label of a cat that fights. */\n", ""))

# ---- the cats
edit("Stage.tsx",
  ("import { Patch, Tag } from './Signs';", "import { Marks, comesTrue } from './Marks';\nimport { Patch, Tag } from './Signs';"),
  ("""/** A name that needs smaller letters for its line. */
export const isLong = (name = '') => (name.length > 22 ? '' : undefined);

""", ""),
  ("""{!air && card?.breed && where !== 'hand' && <Patch of={card.breed} size={where === 'sill' ? r * 1.5 : Math.max(13, 23 * u)} idle={spot.idle} plain={where === 'house' || where === 'gone'} style={{ position: 'absolute', left: tx, top: ty, translate: where === 'sill' ? '35% 20%' : '-50% -50%' }} />}""",
   """{!air && card?.breed && <Patch of={card.breed} size={tagged ? r * 1.5 : Math.max(13, 23 * u)} idle={spot.idle} plain={!tagged} style={{ position: 'absolute', left: tx, top: ty, translate: tagged ? '35% 20%' : '-50% -50%' }} />}"""),
  ("const [tx, ty] = key ?", "const tagged = where === 'sill' || where === 'hand', [tx, ty] = key ?"),
  ("""          <span className="cats-label">{card?.breed && <Patch of={card.breed} size={at.tag * 1.3} />}<b data-long={isLong(card?.name)}>{card?.name}</b><span>{card?.short}</span></span>
          {spot.mark?.wins != null && spot.mark.against != null && spot.mark.number != null && (
            <span className="cats-by" data-wins={spot.mark.wins ? '' : undefined}>{spot.mark.why === 'tie' ? 'loses the tie' : `${spot.mark.wins ? 'wins' : 'loses'}${spot.mark.why === 'power' ? '' : ` by ${Math.abs(spot.mark.number - spot.mark.against)}`}`}</span>
          )}
""", """          <Marks className="cats-label" says={card?.says} high={at.marks.hand * s} wide={box.w - 2} told={spot.true} />
"""),
  ("""  /** Its kind changes nothing in this trick: it answers, and is not Fluffy. */
  idle?: boolean;
""", """  /** Its kind changes nothing in this trick: it answers, and is not Fluffy. */
  idle?: boolean;
  /** In the hand: whether what its signs say would come true, as far as one can know (`comesTrue`). */
  true?: boolean | null;
"""),
  ("mark,\n      box: { x: x - step / 2, y: at.hand.y,", "mark, idle: answers && card?.breed !== 'fluffy', true: answers && mark?.number !== undefined ? faresAs(card, mark, trick!.place, rivalHushes) : undefined,\n      box: { x: x - step / 2, y: at.hand.y,"),
  ("  const goes = play.hold ?", "  const answers = board.phase === 'answer' && trick?.by === 'foe' && !trick.answer, rivalHushes = hushes(answers && trick.lead ? find(trick.lead) : undefined);\n  const goes = play.hold ?"),
  ("/** The number of a cat in the hand:", """/** Whether it makes the power of the other cat nothing. */
export const hushes = (card: CatCard | undefined): boolean => !!card?.says?.includes('{hushed}');
const faresAs = (card: CatCard | undefined, { wins = null, why, parts = [] }: Mark, place: PlaceName | null, hushed: boolean) =>
  comesTrue(card?.says, { won: wins, leads: false, place, counts: parts.some(([what]) => what === 'power'), by: why === 'power', hushed });

/** The number of a cat in the hand:"""),
)
