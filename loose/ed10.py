import pathlib, re
root = pathlib.Path(".")
def edit(name, *subs):
    p = root / name; s = p.read_text()
    for a, b in subs:
        assert s.count(a) == 1, (name, a[:90], s.count(a)); s = s.replace(a, b)
    p.write_text(s)
def cut(name, a, b, new=""):
    p = root / name; s = p.read_text()
    assert s.count(a) == 1 and s.count(b) >= 1, (name, a[:60], s.count(a), s.count(b))
    i = s.index(a); j = s.index(b, i); p.write_text(s[:i] + new + s[j:])

# ---- the glare: nothing stands there to be read any more
edit("fight.ts",
 ("/** Before that they glare: hardly at one you know, and longer at one of theirs whose words stand beside it for the first time. */\nexport const GLARES = { known: 90, fresh: 400 };", "/** Before that they glare, hardly. */\nconst GLARE = 90, WHOLE = GLARE + PLAN;"),
 ("export const lastsOf = (glare: number, theirs: boolean): number => ((glare + PLAN) / 1000) * (theirs ? 2.28 : 1.7);", "export const lastsOf = (theirs: boolean): number => (WHOLE / 1000) * (theirs ? 2.28 : 1.7);"),
 ("wide = 142 * px, grow = 1, glare = GLARES.known): Bout {\n  const WHOLE = glare + PLAN, d =", "wide = 142 * px, grow = 1): Bout {\n  const d ="),
 (", ...(glare > 200 ? [up(0.3, 0), up(0.42, 1), up(0.54, -1), up(0.66, 1), up(0.78, -1), up(0.88, 0.6)] : [up(0.6, 0)])]", ", { offset: (0.6 * GLARE) / WHOLE, transform: 'scale(1.04, 1.09)' }]"),
 ("  const z = beatMs / WHOLE, up = (n: number, turn: number): Keyframe => ({ offset: (n * glare) / WHOLE, transform: `scale(1.04, 1.09) rotate(${(turn * d).toFixed(1)}deg)` });\n", "  const z = beatMs / WHOLE;\n"),
 ("Down on its paws, then up, as large as it can make itself, and it shivers with it.", "Down on its paws, then up, as large as it can make itself."),
)
p = root / "fight.ts"; s = p.read_text(); s = re.sub(r"\bglare\b(?!s)", "GLARE", s.replace("they glare", "they GLAREX").replace("Before that they GLAREX", "Before that they GLAREX")).replace("GLAREX", "glare"); p.write_text(s)
edit("beats.ts",
 ("import { wasRead } from '../../memory';\n", ""), ("import { GLARES, lastsOf } from './fight';", "import { lastsOf } from './fight';"),
 (" glare?: number;", ""),
 ("  // A cat of theirs is no card that is held up: it comes over the hedge itself (`acts`), and says what it does beside it while one reads that.\n  const theirs = step.by === 'foe', shown = theirs ? step.source : board.trick?.by === 'foe' && board.trick.blanket ? board.trick.lead : null; // the one of theirs that is seen only now\n  const comes = step.board.cards[shown ?? ''], glare = comes && !wasRead('cats', comes.name, comes.text) ? GLARES.fresh : GLARES.known;\n",
  "  const theirs = step.by === 'foe'; // a cat of theirs is no card that is held up: it comes over the hedge itself (`acts`)\n"),
 ("home, glare, down: true, lasts: lastsOf(glare, theirs)", "home, down: true, lasts: lastsOf(theirs)"),
 ("/** Why the winner won, in the words the sill says too. */", "/** Why the winner won, for the log. */"),
 ("  return best ? board.cards[best]?.short ?? '' : '';", "  return best ? board.cards[best]?.text ?? '' : '';"),
)
cut("wait.ts", "/** The cat of theirs on the sill, if nobody has met it before", "/** How long from one growl to the next")
edit("wait.ts", ("import type { Step } from '../../types';\n", ""), ("import type { CatCard, CatsBoard, Who } from './types';", "import type { CatsBoard, Who } from './types';"))

# ---- the board
edit("Board.tsx",
 ("import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';", "import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';"),
 ("import { markRead } from '../../memory';\n", ""),
 ("import { landsMs, whyWon, type CatBeat } from './beats';", "import { landsMs, type CatBeat } from './beats';"),
 ("import { GLARES, boutOf, hardOf, type Bout } from './fight';", "import { boutOf, hardOf, type Bout } from './fight';"),
 ("import { PlainRoom } from './Plain';", "import { Mark, Marks, comesTrue } from './Marks';\nimport { PlainRoom } from './Plain';"),
 ("import { Paper, Patch, PlaceSign, Rivals, Score, Token } from './Signs';", "import { PlaceSign, Rivals, Score, Token } from './Signs';"),
 ("import { Stander, Z, isLong, useSpots } from './Stage';\nimport { firstMet, stageOf } from './wait';\nimport { PLACES, type CatCard, type CatsBoard, type Mark, type Part, type House, type PlaceName, type Trick, type Who } from './types';",
  "import { Stander, Z, hushes, useSpots } from './Stage';\nimport { stageOf } from './wait';\nimport { PLACES, type CatCard, type CatsBoard, type House, type PlaceName, type Trick, type Who } from './types';"),
 (", 100 * at.standU * at.s, grow, beat.glare ?? GLARES.known);", ", 100 * at.standU * at.s, grow);"),
 ("      {at.phone && <Ribbon at={at} board={board} />}\n", ""),
 ("      <span className=\"cats-rule\" data-look={`${who}_head`} data-who={who} style={{ ...areaOf(house.rule), zIndex: mine ? Z.you : Z.foe }}>\n        <span>{house.rule.w / s < 200 ? board.cards[`${who}_head`]?.short : head.text}</span>\n      </span>",
  "      <span className=\"cats-rule\" style={{ ...areaOf(house.rule), zIndex: mine ? Z.you : Z.foe }}>\n        <span className=\"cats-frame\" data-look={`${who}_head`} data-who={who}><Marks says={board.cards[`${who}_head`]?.says} high={house.rule.h * 0.8} wide={house.rule.w * 0.9} /></span>\n      </span>"),
 ("<span className=\"cats-next\" data-who={who} style={{ left: house.score.x, top: house.score.y + house.score.h * (above ? -0.5 : 0.5), translate: `-50% ${above ? '-118%' : '12%'}`, zIndex: mine ? Z.signs : Z.foe + 3 }}>next cat +{next}</span>",
  "<span className=\"cats-next\" data-look={`${who}_next`} data-who={who} style={{ left: house.score.x, top: house.score.y + house.score.h * (above ? -0.5 : 0.5), translate: `-50% ${above ? '-102%' : '2%'}`, zIndex: mine ? Z.signs : Z.foe + 3 }}><Mark of={`gift:+${next}`} size={house.score.h * (at_phone ? 0.86 : 0.56)} /></span>"),
)
s = (root / "Board.tsx").read_text().replace("at_phone", "phone"); (root / "Board.tsx").write_text(s)
cut("Board.tsx", "/** What the trick is about, between the two cats: the place, and which number wins it. */", "/** The cat that won. */", '''/** What the trick is about, between the two cats: the place, and which number wins it; before that, whose move it is. All of it in signs, that say themselves to who points at them (`stake` of the board). */
function Sill({ at, board, over, fight, struck, stands }: { at: Layout; board: CatsBoard; over: PlaceName | null; fight: Fight | null; struck: boolean; stands: Set<string> }) {
  const { hold, table } = usePlay<CatsBoard>(), stage = stageOf(board, table), { trick } = board, phase = board.phase === 'lead' && trick ? 'answer' : board.phase, // they lead just now
    under = !hold && covered(board), bet = betOf(board, hold, over), rivals = trick?.by === 'foe' && !trick.covered ? null : bet?.rivals ?? under;
  const held = hold?.source ? board.cards[hold.source] : undefined;
  const mine = table.yours, place = trick?.place ?? null; // while one is carried its place says what it is worth, and nothing else does
  const size = (at.phone ? 58 : 92) * at.s, best = trick && bestOf(trick, board), ring = still() ? { ...ringOf(at), half: (at.stand.you.x - at.stand.foe.x) / 2, grow: 1 } : ringOf(at), big = at.standU * at.s * ring.grow; // where nothing moves they stay where they sit
  const about = trick && phase === 'answer', gives = at.phone; // two that go for the middle leave it no room there
  const [marks, high]: [string[], number] = struck && about ? [{ tie: ['brass:=', 'arrow'], smaller: ['low'], bigger: ['high'], power: [] }[trick.why ?? 'power'], 0.5]
    : about ? [trick.smaller_wins === null ? [] : [trick.smaller_wins ? 'low' : 'high'], 0.5]
      : phase === 'lead' && hold ? [mine && over && held?.breed === 'scrappy' ? ['low'] : [], 0.6]
        : phase === 'lead' && !table.over ? [[board.leader === 'you' ? 'arrow' : 'arrow:theirs'], 0.8]
          : phase === 'place' && mine ? [['signpost'], 1] : [[], 0];
  const chooses = phase === 'choose' && trick ? best : null;
  return (
    <>
      <span className="cats-stake" data-aside={fight?.bout ? (gives ? 'gave' : '') : undefined} data-gives={stage === 'meets' && gives ? '' : undefined} style={{ ...areaOf(at.stake), zIndex: Z.sill, ...(fight?.bout ? { '--ms': `${fight.bout.ms}ms` } : {}) } as CSSProperties}>
        {(place || about) && <span className="cats-stake-place" data-look="stake"><Token key={place ?? '?'} place={place} size={size} /></span>}
        {marks.length > 0 && <span className="cats-stake-marks" data-look="stake" key={marks.join()}>{marks.map((of) => <Mark key={of} of={of} size={size * high} />)}</span>}
        {chooses && <span className="cats-stake-marks" data-look={(trick!.winner === trick!.by ? trick!.lead : trick!.answer) ?? undefined}><Marks says={chooses.says} high={size * 0.6} wide={at.stake.w} told /></span>}
      </span>
      {rivals && !trick?.answer && <Rivals rivals={rivals} box={at.rivals[trick?.covered ? 'covered' : 'open']} blanket={!!trick?.covered} held={hold !== null} />}
      {fight?.bout && fight.best.breed === 'scrappy' && !still() && <Cloud bout={fight.bout} u={big * 0.62} style={{ left: ring.mid, top: ring.y - 62 * big, zIndex: Z.stand + 4 }} />}
      {fight?.bout && trick?.winner && (struck || !still()) && (
        <Blow of={fight.best.key} bout={fight.bout} hard={hardOf(trick, board)} u={big * 0.72} over={fight.best.breed === 'scrappy' ? Z.stand + 5 : Z.curtain} style={{ left: fight.best.breed === 'scrappy' ? ring.mid : ring.mid + (trick.winner === 'you' ? -ring.half : ring.half), top: ring.y - 66 * big }} />
      )}
      {trick?.covered && !trick.lead && <span className="cats-under" style={{ '--from-x': `${at.ears.x - at.ears.w * 0.3 - at.stand.foe.x}px`, '--from-y': `${at.hedge.y - at.stand.foe.y}px` } as CSSProperties}><Drawing name="blanket" u={at.standU * at.s} style={{ left: at.stand[trick.by].x, top: at.stand[trick.by].y, zIndex: Z.stand }} /></span>}
      {trick && phase === 'answer' && [trick.lead, trick.answer].map((id, i) => id && stands.has(id) && <Does key={id} id={id} leads={i === 0} at={at} board={board} trick={trick} struck={struck} walks={fight?.home === id} quiet={!struck && (stage === 'meets' || stage === 'bout')} />)}
    </>
  );
}

/** What a cat on the sill does, in its signs, under it. `quiet`: they go at each other. When that is decided, what came true is lit, and the rest fades. `walks`: it lost, and goes home. */
function Does({ id, leads, at, board, trick, struck, walks, quiet }: { id: string; leads: boolean; at: Layout; board: CatsBoard; trick: Trick; struck: boolean; walks: boolean; quiet: boolean }) {
  const card = board.cards[id], who: Who = leads === (trick.by === 'you') ? 'you' : 'foe', { x, y } = at.marks[who], other = board.cards[(leads ? trick.answer : trick.lead) ?? ''];
  const told = comesTrue(card?.says, {
    won: struck ? trick.winner === who : null, leads, place: trick.place, counts: ((leads ? trick.parts : trick.answer_parts) ?? []).some(([what]) => what === 'power'), by: trick.why === 'power', hushed: hushes(other),
  });
  if (!card) return null;
  return (
    <span className="cats-does" data-look={id} data-quiet={quiet ? '' : undefined} style={{ left: x, top: y, zIndex: Z.words }}>
      <Marks key={struck ? 'told' : ''} says={walks ? '{home}' : card.says} high={at.marks.high} wide={at.marks.wide} told={walks || (told && !struck ? null : told)} />
    </span>
  );
}

''')
cut("Board.tsx", "const PARTS: Record<string, string> =", "function Tools({ at, board }")
cut("Board.tsx", "/** On a phone: what the cat you have taken up does, in full", "\x00") if False else None
s = (root / "Board.tsx").read_text(); i = s.index("/** On a phone: what the cat you have taken up does, in full"); (root / "Board.tsx").write_text(s[:i].rstrip() + "\n")

# ---- the layout
edit("layout.ts",
 ("  /** What the two cats say of themselves; `mid`: what theirs does as it comes to meet yours, between the two or under them. */\n  words: Record<Who | 'mid', Area>;\n",
  "  /** Where the signs of the two stand, under each on the sill (their middle), how high and how wide they may be; `hand`: how high under a cat of the hand. */\n  marks: Record<Who, { x: number; y: number }> & { high: number; wide: number; hand: number };\n"),
 ("    words: { foe: { x: X(346), y: 312 + more * 0.45, w: 196, h: 104 }, you: { x: X(724), y: 312 + more * 0.45, w: 196, h: 104 }, mid: { x: X(539), y: 312 + more * 0.45, w: 188, h: 104 } },\n",
  "    marks: { foe: { x: X(262), y: 466 + more * 0.45 }, you: { x: X(1004), y: 466 + more * 0.45 }, high: 46, wide: 190, hand: 46 },\n"),
 ("    words: { foe: { x: 4, y: sill + 14, w: 188, h: 48 }, you: { x: 198, y: sill + 16, w: 188, h: 48 }, mid: { x: 101, y: sill + 14, w: 188, h: 48 } },\n",
  "    marks: { foe: { x: 60, y: sill + 27 }, you: { x: 330, y: sill + 27 }, high: 32, wide: 112, hand: 30 },\n"),
)
