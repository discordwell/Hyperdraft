import re
D='~/wt/mend2-hearthstone/frontend/src/table/games/hearthstone/'
def ed(f, *pairs):
    s=open(D+f).read()
    for a,b in pairs:
        assert s.count(a)>=1,(f,a)
        s=s.replace(a,b)
    open(D+f,'w').write(s)

ed('Gem.tsx',
("""/** Numbers. Four shapes, always the same: a diamond is mana, an amber point Attack, a red round Health, a shield Armor.
""","""/** Numbers. Five shapes, always the same: a diamond is mana, an amber point Attack, a red round Health, a shield Armor, a notched blade what a weapon has left.
"""),
("export type GemKind = 'mana' | 'attack' | 'health' | 'armor';","export type GemKind = 'mana' | 'attack' | 'health' | 'armor' | 'uses';"),
("""  /** What it was printed as: more shines, less is dull. */
  printed?: number;
""","""  /** What it was printed as: a small point says above or below that, and it is gold where that is good and red where it is not. */
  printed?: number;
  /** What is held against the printed number, where that is not the number itself: all of a hurt one's Health. */
  whole?: number;
"""),
("quiet, printed, falls }: GemProps","quiet, printed, whole, falls }: GemProps"),
("""  const text = now === null || now === undefined ? '' : String(now), then = will ? String(will.to) : '';
""","""  const text = String(now ?? change?.to ?? ''), then = will ? String(will.to) : ''; // of one that is still to come, its number is the one it will have
  const than = printed === undefined || Number.isNaN(size) || (whole ?? size) === printed ? undefined : (whole ?? size) > printed ? 'more' : 'less';
"""),
("""      data-more={printed !== undefined && size !== printed ? (size > printed ? 'more' : 'less') : undefined}
""","""      data-than={than} data-worth={than && ((than === 'more') === (kind !== 'mana') ? 'good' : 'bad')}
"""),
("""      <Numeral text={text} />
      {change && <span""","""      <Numeral text={text} />
      {than && <i className="hs-than" />}
      {change && (now ?? null) !== null && <span"""),
)

ed('signs.tsx',
("  up: 'M12 2L21 12H15.6V22H8.4V12H3Z',\n","""  up: 'M12 2L21 12H15.6V22H8.4V12H3Z',
  broken: 'M11 1.4C6 2 2.4 5.8 2.4 10.6V22.4H8.6L11 16.8L6.8 12.8L11.2 7.6ZM14.8 1.9C19 3.2 21.6 6.6 21.6 10.8V22.4H12.6L15.4 16L11 12.2L15.2 7.2Z',
  splinters: 'M8.6 2.4C4.4 2.4 1.4 5.2 1.4 9C1.4 11.2 2.4 12.8 4 13.8V16.4A1.1 1.1 0 0 0 5.1 17.5H6V15.8H7.4V17.5H9.8V15.8H11.2V17.5H12.1A1.1 1.1 0 0 0 13.2 16.4V13.8C14.8 12.8 15.8 11.2 15.8 9C15.8 5.2 12.8 2.4 8.6 2.4ZM5.8 7.6A1.9 1.9 0 1 1 5.8 11.4A1.9 1.9 0 1 1 5.8 7.6ZM11.4 7.6A1.9 1.9 0 1 1 11.4 11.4A1.9 1.9 0 1 1 11.4 7.6ZM18 1L20.4 4.2L23.6 2.6L22 6L18.6 6.4ZM18.6 9.8L23.4 11.4L19.4 14.4ZM16.4 16.6L22.6 18L19 19.4L19.6 23.4L16.4 20.4ZM8 19.6L13 19.4L11 23.2Z',
  charge: 'M4 3.4L14.4 12L4 20.6L7.4 12ZM11.6 3.4L22 12L11.6 20.6L15 12Z',
"""),
("  rush: 'M4 3.4L14.4 12L4 20.6L7.4 12ZM11.6 3.4L22 12L11.6 20.6L15 12Z',\n","  rush: 'M2.4 3.4L14.4 12L2.4 20.6L6.2 12ZM17 2.6H21.4V21.4H17Z',\n"),
("  [/[Dd]eal (\\d+) damage/, (m) => ({ sign: 'spark', n: m[1] })],\n  [/[Dd]estroy /, () => ({ sign: 'skull' })],\n  [/\\bSummon (a|two|three|all four)\\b/,",
 "  [/[Dd]eal (\\d+) damage/, (m) => ({ sign: 'spark', n: m[1] })],\n  [/[Dd]eal (?:damage equal|as much damage)/, () => ({ sign: 'spark' })],\n  [/[Dd]estroy all the others/, () => ({ sign: 'splinters' })],\n  [/[Dd]estroy (?!all the others)/, () => ({ sign: 'skull' })],\n  [/\\b[Ss]ummon (a|one|two|three|all four)\\b/,"),
("""/** `counted`: how often it does the first of them, for a card that does it "for each" of something. */
export function Effects({ text, most, count: counted }: { text: string; most?: number; count?: number }): ReactNode {
  return effects(text, most).map((e, i) => {
    const n = i || counted === undefined ? e.n : String(counted);""","""/** `now`: what the rules make of the number it counts, or of the one that depends on something. It is the first that has a number, or would have one if it were known. */
export function Effects({ text, most, now }: { text: string; most?: number; now?: number | string }): ReactNode {
  const all = effects(text, most), counts = all.findIndex((e) => e.n !== undefined || e.sign === 'spark');
  return all.map((e, i) => {
    const n = i !== counts || now === undefined ? e.n : String(now);"""),
("Windfury: 'wind', Charge: 'rush', Rush: 'rush' }","Windfury: 'wind', Charge: 'charge', Rush: 'rush' }"),
)

ed('types.ts',
("""  /** What a card that counts something of the whole match has counted by now. */
  count?: number;
""","""  /** What a card that counts something, or asks whether something is so, comes to if it is played now. */
  now?: number | string;
  /** Why its cost, Attack or Health is not what is printed on it. */
  why?: string;
"""),
)

ed('Face.tsx',
("""/** Its words, and what it has counted by now where it counts what the table does not show. */
export const wordsOf = (card: Card): string => (card.count === undefined ? card.text : `${card.text} (This match: ${card.count})`);
""","""/** Its words, and what they come to now where they count something. */
export const wordsOf = (card: Card): string => (card.now === undefined ? card.text : `${card.text} (Now: ${card.now})`);

/** What of its signs its words do not say: why a number is not the printed one, how long a weapon lasts, what a stone costs taken back. */
export function signsOf(card: Card, id: string, board?: Hearthstone): string | undefined {
  const sides = board ? [board.you, board.foe] : [], out = [card.why], n = card.health;
  if (card.kind === 'weapon' && n !== undefined) out.push(`Breaks after ${n} ${sides.some((s) => s.weapon === id) ? 'more ' : ''}blow${n === 1 ? '' : 's'}.`);
  if (sides.some((s) => s.hearth?.includes?.(id))) out.push(card.trap === null ? `Taken back it costs ${card.cost}.` : sides.some((s) => s.face_down?.includes?.(id)) ? 'It lies face down still.' : 'It has sprung.');
  return out.filter(Boolean).join('\\n') || undefined;
}
"""),
("<Effects text={card.in_play} count={card.count} />","<Effects text={card.in_play} now={card.now} />"),
("""{...at('attack', card.attack)} floats={false} className="hs-attack" label="Attack" />}""","""{...at('attack', card.attack)} floats={false} className="hs-attack" label="Attack" printed={card.printed_attack} />}"""),
("""<Gem kind="health" {...at('health', card.health)} floats={false} className="hs-health" label={card.kind === 'weapon' ? 'Uses' : 'Health'} />}""",
 """<Gem kind={card.kind === 'weapon' ? 'uses' : 'health'} {...at('health', card.health)} floats={false} className="hs-health" label={card.kind === 'weapon' ? 'Uses' : 'Health'} printed={card.printed_health} />}"""),
("""        {card.trap === null && !hero && <Gem kind="mana" n={card.kind === 'power' ? card.power_cost : card.cost} className="hs-cost" />}
        {card.attack !== undefined && <Gem kind="attack" n={card.attack} className="hs-attack" quiet={hero} />}
""","""        {card.trap === null && !hero && <Gem kind="mana" n={card.kind === 'power' ? card.power_cost : card.cost} className="hs-cost" printed={card.printed_cost} />}
        {card.attack !== undefined && <Gem kind="attack" n={card.attack} className="hs-attack" quiet={hero} printed={card.printed_attack} />}
"""),
("""        {card.health !== undefined && <Gem kind="health" n={card.health} most={card.max_health} className="hs-health" />}
        <Tabs""","""        {card.health !== undefined && <Gem kind={card.kind === 'weapon' ? 'uses' : 'health'} n={card.health} most={card.max_health} className="hs-health" printed={card.printed_health} whole={card.max_health} />}
        <Tabs"""),
("""        {card.trap === null && <Gem kind="mana" n={card.kind === 'power' ? card.power_cost : card.cost} className="hs-cost" />}
        {card.attack !== undefined && <Gem kind="attack" n={card.attack} className="hs-attack" />}
        {card.health !== undefined && <Gem kind="health" n={card.health} className="hs-health" />}
""","""        {card.trap === null && <Gem kind="mana" n={card.kind === 'power' ? card.power_cost : card.cost} className="hs-cost" printed={card.printed_cost} />}
        {card.attack !== undefined && <Gem kind="attack" n={card.attack} className="hs-attack" printed={card.printed_attack} />}
        {card.health !== undefined && <Gem kind={card.kind === 'weapon' ? 'uses' : 'health'} n={card.health} className="hs-health" printed={card.printed_health} />}
"""),
)

ed('Units.tsx',
("""{life && <i data-jewel={life}><Mark sign={life === 'dies' ? 'skull' : 'bell'} /></i>}""","""{life && <i data-jewel={life}><Mark sign={life === 'dies' ? 'broken' : 'bell'} /></i>}"""),
("""falls={fate === 'dies'} printed={card.max_health === card.printed_health ? undefined : card.printed_health} />""","""falls={fate === 'dies'} printed={card.printed_health} whole={card.max_health} />"""),
("""            <Gem kind="attack" of={`${side.weapon}.attack`} className="hs-attack" label="Attack" floats={false} />
            <Gem kind="health" of={`${side.weapon}.health`} className="hs-health" label="Uses" good="up" floats={false} />""","""            <Gem kind="attack" of={`${side.weapon}.attack`} className="hs-attack" label="Attack" floats={false} printed={weapon.printed_attack} />
            <Gem kind="uses" of={`${side.weapon}.health`} className="hs-health" label="Uses" good="up" floats={false} />"""),
("""  const grave = <Pile of={`${who}.graveyard`} label={`${name} graveyard`} className="hs-grave">{side.graveyard.length ? undefined : <Back edge={edge} />}</Pile>;
""","""  const grave = (
    <span className="hs-gone" data-say="Dead minions, played spells and melted stones lie here.">
      <Pile of={`${who}.graveyard`} label={`${name} graveyard`} className="hs-grave">{side.graveyard.length ? undefined : <Back edge={edge} />}</Pile>
    </span>
  );
"""),
)

ed('Hearth.tsx',
("  const { zone, card: find, preview, board, hold, note, table: { coming } } = usePlay<Hearthstone>();","  const { zone, card: find, preview, board, table: { coming } } = usePlay<Hearthstone>();"),
("""  const maybe = (id: string) => !hold && note(['A trap, face down. It may be:', ...side.traps_unseen.map((t) => `${t.name}${t.left > 1 ? ` (${t.left} left)` : ''}: ${t.text}`)].join('\\n'), `thing:${id}`);
""","""  const maybe = ['It may be:', ...side.traps_unseen.map((t) => `${t.name}${t.left > 1 ? ` (${t.left} left)` : ''}: ${t.text}`)].join('\\n');
"""),
("""label={card?.name ?? 'A trap, face down'}
            {...(card ? {} : { onClick: () => maybe(s.id), onPointerEnter: (e) => e.pointerType === 'mouse' && maybe(s.id), onPointerLeave: (e) => e.pointerType === 'mouse' && !hold && note(null) })}
""","""label={card?.name ?? 'A trap, face down'} data-say={card ? undefined : maybe}
"""),
("const { board, hold, aim, note, open, preview } = usePlay<Hearthstone>();","const { board, hold, aim, open, preview } = usePlay<Hearthstone>();"),
("""  const tell = () => !hold && note([takes ? TERMS.Burn : mine && side.tended ? 'One card a turn goes in or out. This turn it has.' : null, TERMS.Stone].filter(Boolean).join('\\n'), 'place:hearth');
  const finger = useRef(0), TOLD = -1; // held, it says it too, and not again when let go
""","""  const tells = takes ? `Drag a card here to burn it: it becomes a stone. This turn you can burn ${left === 1 ? 'one more' : left}.` : mine && side.tended ? 'One card a turn goes in or out, and this turn it has.' : 'On your turn you drag a card here to burn it: it becomes a stone.';
"""),
("""className="hs-kiln" style={at(layout.kiln)} label="The kiln: burn a card here"
""","""className="hs-kiln" style={at(layout.kiln)} label="The kiln" data-say={tells}
"""),
("""
      onClick={() => (finger.current === TOLD ? undefined : tell())} onPointerEnter={(e) => e.pointerType === 'mouse' && tell()}
      onPointerDown={(e) => { finger.current = e.pointerType === 'mouse' ? 0 : window.setTimeout(() => { finger.current = TOLD; tell(); }, 380); }}
      onPointerLeave={(e) => (e.pointerType === 'mouse' ? !hold && note(null) : finger.current !== TOLD && clearTimeout(finger.current))}
""","\n"),
("import TERMS from './terms.json';\n",""),
("""<span className="hs-pips" aria-label={`${left} to burn`}>""","""<span className="hs-pips">"""),
)

ed('Board.tsx',
("""          {does === null && !hero && <em data-else=""><Effects text={text.replace(/\\bsummon /, 'Summon ')} most={1} /></em>}""","""          {does === null && !hero && <em data-else=""><Effects text={text} most={1} /></em>}"""),
("""    <span className="hs-disc" data-sun={board.active}>""","""    <span className="hs-disc" data-sun={board.active} aria-label={board.active === 'you' ? 'Your turn' : 'Their turn'} data-say="With the sun up it is your turn, with the moon up it is theirs.">"""),
("""className="hs-window" style={at(w)} label="The window">""","""className="hs-window" style={at(w)} label="The table: play a card here">"""),
("""style={inner('foe')} label="Their side">""","""style={inner('foe')} label={`Their side: ${rows.foe} of ${ROOM} minions`} data-say="Point one of your minions at one of these, or at their hero, and it attacks.">"""),
("""        <div className="hs-half" data-who="you" style={inner('you')}>""","""        <div className="hs-half" data-who="you" style={inner('you')} aria-label={`Your side: ${rows.you} of ${ROOM} minions`} data-say="Drag a card here to play it.">"""),
("""        <span key={who} className="hs-mana" data-who={who} style={at(l.mana[who])} title={board.active === who ? 'Mana left' : 'Mana next turn'}>
          <Gem kind="mana" of={mana(who)} floats={false} label={board.active === who ? 'Mana left' : 'Mana next turn'} />
        </span>""","""        <span key={who} className="hs-mana" data-who={who} style={at(l.mana[who])} data-next={board.active === who ? undefined : ''} data-say={manaSays(board[who], who, board.active === who)}>
          <Gem kind="mana" of={mana(who)} floats={false} label={`${who === 'you' ? 'Your' : 'Their'} mana ${board.active === who ? 'left' : 'next turn'}:`} />
        </span>"""),
("""const isOpen = (v: unknown)""","""/** What the large diamond of a side means: what is left of this turn's mana, or what its next turn will bring. */
export function manaSays(side: Side, who: 'you' | 'foe', now: boolean): string {
  const their = who === 'you' ? 'your' : 'their';
  if (now) return 'It pays for cards and the hero power. What is left when the turn ends is lost.';
  const but = side.dim_next > 0 ? ' Dimmed stones give none.' : side.next_turn_draw_takes > 0 ? ` The draw takes ${side.next_turn_draw_takes === 1 ? 'one stone' : `${side.next_turn_draw_takes} stones`} back first.` : '';
  return `1 for each stone in ${their} hearth, and 1 for its own fire.${but}`;
}

const isOpen = (v: unknown)"""),
("import { known, type Answer, type Hearthstone } from './types';","import { known, type Answer, type Hearthstone, type Side } from './types';"),
("""  const inner = (whose""","""  const rows = { you: board.you.minions.length, foe: board.foe.minions.length };
  const inner = (whose"""),
("""/** Dust in the light""","""/** So many minions stand on a side at most (`minions_max` of the board). */
const ROOM = 6;

/** Dust in the light"""),
)

ed('index.tsx',
("import { Face, wordsOf } from './Face';","import { Face, signsOf, wordsOf } from './Face';"),
("""    text: wordsOf(card),
""","""    text: wordsOf(card),
    now: signsOf(card, id, board),
"""),
)

ed('hearthstone.css',
(""".hs-gem[data-more=more] { --fill: radial-gradient(circle at 45% 30%, #fff6c8, #ffc02e 60%, #e08a00); }
.hs-gem[data-gem=health][data-more=more] .hs-numeral path { stroke: #7a3a00; }
.hs-gem[data-gem=mana][data-more=less] { --fill: linear-gradient(155deg, #f2fff2 18%, #b6efb9 50%, #58c07b 90%); }
""",""".hs-gem[data-gem=uses] { --cut: var(--blade); --fill: linear-gradient(120deg, #7d8898 12%, #4c5666 52%, #2e3542); }
.hs-gem[data-gem=uses] .hs-numeral path { fill: #fdf3dc; stroke: none; }
/* Not what is printed on the card: gold is good and red is dear, whatever the number is of, and the point at its corner says above or below. */
.hs-gem[data-worth=good] { --fill: radial-gradient(circle at 45% 30%, #fff6c8, #ffc02e 60%, #e08a00); --worth: #ffd75e; }
.hs-gem[data-worth=bad] { --fill: linear-gradient(155deg, #ffe3dc 8%, #ff9d8c 46%, #d23a2c 92%); --worth: #ff6a55; }
.hs-gem[data-gem=health][data-worth=good] .hs-numeral path { stroke: #7a3a00; }
.hs-than { position: absolute; right: -9%; top: -3%; width: 40%; height: 36%; background: #241d26; clip-path: polygon(50% 0, 100% 100%, 0 100%); }
.hs-than::after { content: ''; position: absolute; inset: 27% 21% 13%; background: var(--worth); clip-path: inherit; }
.hs-gem[data-than=less] > .hs-than { rotate: 180deg; }
"""),
(".hs-mana { display: grid; }",""".hs-mana { display: grid; }
/* What the next turn will bring is not lit yet. */
.hs-mana[data-next] .hs-gem { --fill: linear-gradient(155deg, #56617a, #333d56 55%, #1f2639); }
.hs-mana[data-next] .hs-gem .hs-numeral path { fill: #c3cfe8; }
.hs-mana[data-next] .hs-gem-body::after { opacity: .3; }"""),
)
