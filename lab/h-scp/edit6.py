from pathlib import Path

G = Path('~/wt/h-scp/frontend/src/table/games/scp')


def put(name, *pairs):
    at = G / name
    text = at.read_text()
    for old, new in pairs:
        assert text.count(old) == 1, (name, text.count(old), old[:80])
        text = text.replace(old, new)
    at.write_text(text)



# P9: a finger that has rested on the lamps, and read what they say, can still pull one.
put('useCarry.tsx', (
    "  const held = useRef<{ pointer: number; x: number; y: number; far: boolean; move: Move | null } | null>(null);",
    "  const held = useRef<{ pointer: number; x: number; y: number; far: boolean; read: boolean; move: Move | null } | null>(null);"), (
    "      if (!h.far) live.current.play.drop(); // only now:",
    "      if (!h.far && h.read) live.current.play.look(null);\n      if (!h.far) live.current.play.drop(); // only now:"), (
    "      if (!h || h.pointer !== e.pointerId) return;\n      held.current = null;",
    "      if (!h || h.pointer !== e.pointerId) return;\n"
    "      if (e.type === 'pointercancel' && !e.isTrusted) { // it has rested so long that it was told what this is (`reading.ts`): the finger lies there yet, and may pull (2026-12-27)\n"
    "        h.read = true;\n        return;\n      }\n      held.current = null;"), (
    "      if (!h.far && e.type === 'pointerup') live.current.tapped?.();", "      if (!h.far && !h.read && e.type === 'pointerup') live.current.tapped?.();"), (
    "far: false, move: null };", "far: false, read: false, move: null };"))

# P8: where a door would come to lie: in the cell it is a lie, in the way to it a door.
put('House.tsx', (
    "        {trade && <Trade by={trade}",
    "        {/* A door goes into a cell too, and only when it lay there did one see as what (2026-12-27). */}\n"
    "        {hold && aimed?.kind === 'lay' && aimed.placement === cell.place && lies(aimed) && <span className=\"scp-meant scp-tape\" data-ready={play.by === 'tap' ? '' : undefined}><Sign is=\"lie\" />A lie</span>}\n"
    "        {trade && <Trade by={trade}"), (
    "        {guards && breaksIn({ ...table, board }) === cell.place && <Struck />}",
    "        {comes && <span className=\"scp-door scp-door-comes\" style={box(relative(slotOf(s, place, 0), c))}><Sign is={comes.door!} />{comes.strength}</span>}\n"
    "        {guards && breaksIn({ ...table, board }) === cell.place && <Struck />}"), (
    "  const why = !hold ? refusedAt(",
    "  const lies = (m: Move) => { const it = board.cards[m.source ?? '']; return known(it) && it.kind !== 'monster'; };\n"
    "  const held = hold && aimed?.kind === 'door' && aimed.placement === cell.corridor ? board.cards[aimed.source ?? ''] : undefined, comes = known(held) ? held : undefined;\n"
    "  const why = !hold ? refusedAt("))
put('scp.css', (
    "/* In the door itself: beside it,",
    ".scp .scp-door-comes { position: absolute; z-index: 5; justify-content: center; border-radius: 3px; background: var(--tape); color: #26241c; text-shadow: none; pointer-events: none; animation: scp-in .14s; }\n"
    "/* In the door itself: beside it,"))

# D9: the thieves take one by chance: what they have seen of the hand is among them, and all are mixed before their eyes.
put('Stretch.tsx', (
    "function OfficeTable({ cards, count, take }: { cards: string[]; count: number; take: Move | undefined }) {\n"
    "  const { board, make, rest } = usePlay<Scp>(), [picked, setPicked] = useState<number | null>(null);\n",
    "function OfficeTable({ cards, count, take, blind }: { cards: string[]; count: number; take: Move | undefined; blind: boolean }) {\n"
    "  const { board, table, make, rest } = usePlay<Scp>(), [picked, setPicked] = useState<number | null>(null), knows = blind && cards.length > 0;\n"
    "  // By chance, whatever they know of the hand: a card they had seen lay there with the same back as the others, and nobody could tell whether it could be chosen (2026-12-27).\n"
    "  const [mixed, setMixed] = useState(() => !blind || still() || table.lookingBack);\n"
    "  useEffect(() => {\n"
    "    if (mixed) return;\n"
    "    const timer = setTimeout(() => setMixed(true), (knows ? SEEN_MS : 0) + MIX_MS);\n"
    "    return () => clearTimeout(timer);\n"
    "    // Once.\n"
    "    // eslint-disable-next-line react-hooks/exhaustive-deps\n"
    "  }, []);\n"), (
    "      <span>\n        {Array.from({ length: count }, (_, i) => {\n          const id = cards[i], style = {",
    "      <span data-mixes={mixed ? undefined : ''} style={{ '--seen': `${knows ? SEEN_MS : 0}ms`, '--mix': `${MIX_MS}ms` } as CSSProperties}>\n        {Array.from({ length: count }, (_, i) => {\n          const id = blind && mixed ? undefined : cards[i], style = {"), (
    "              {id ? <Face id={id} card={board.cards[id]} size=\"unit\" /> : <Back side=\"guards\" />}\n              {picked === i",
    "              <Back side=\"guards\" />\n              {id && <span className=\"scp-table-known\"><Face id={id} card={board.cards[id]} size=\"unit\" /></span>}\n              {picked === i"), (
    "<OfficeTable cards={guards === 'you' ? board.you.hand : []} count={board[guards].hand_size}", "<OfficeTable cards={board[guards].hand} blind={guards !== 'you'} count={board[guards].hand_size}"), (
    "/** The guards' cards on the office's table: face down",
    "/** What the thieves know of the hand is seen so long, and then all of it is mixed. */\nconst SEEN_MS = 900, MIX_MS = 620;\n/** The guards' cards on the office's table: face down"))
put('scp.css', (
    ".scp-table button { cursor: pointer; }",
    """.scp-table button { cursor: pointer; }
.scp-table > span[data-mixes] > * { animation: scp-mixes var(--mix) var(--seen) cubic-bezier(.5, 0, .3, 1); }
.scp-table > span[data-mixes] > :nth-child(2n) { animation-name: scp-mixes-under; }
.scp-table-known { position: absolute; inset: 0; animation: scp-turned-down .2s var(--seen) both; }
@keyframes scp-mixes { 45% { translate: calc(((var(--n) - 1) / 2 - var(--i)) * 100%) calc(-6 * var(--u)); rotate: 3deg; } 60% { translate: calc(((var(--n) - 1) / 2 - var(--i)) * 80%) 0; rotate: -2deg; } }
@keyframes scp-mixes-under { 45% { translate: calc(((var(--n) - 1) / 2 - var(--i)) * 100%) calc(8 * var(--u)); rotate: -4deg; } 60% { translate: calc(((var(--n) - 1) / 2 - var(--i)) * 80%) 0; rotate: 2deg; } }
@keyframes scp-turned-down { from { transform: none; } to { transform: rotateY(90deg); opacity: 0; } }"""))

# W7: what burned the last card, on the last page; W8: a head comes with what stands under it; P6: on a phone held sideways it can be read.
put('Story.tsx', (
    "export function Story({ steps, onRound }",
    """/** What took the last cards of the thieves where that was no curtain: a card the guards played, a monster as they locked it up, a door (2026-12-27: "a card had to
 *  burn", and one had to look back for whose doing that was). */
export function burnedBy(raws: readonly Raw[]): { card: string; n: number } | null {
  const end = raws.findIndex((b) => b.what === 'over'), at = end - 1;
  if (raws[end]?.cause !== 'burned out' || raws[at]?.what !== 'burn') return null;
  const by = raws.slice(0, at).reverse().find((b) => b.card);
  return by && ['play', 'use', 'lock', 'take'].includes(by.what) ? { card: by.card!, n: raws[at].n ?? 1 } : null;
}

export function Story({ steps, onRound }"""), (
    "type Raw = { what: string; winner?: string;", "type Raw = { what: string; cause?: string; n?: number; winner?: string;"), (
    "  if (!final.length && !never.length) { // every",
    "  const by = burnedBy(raws), burner = by ? last.cards[by.card] : undefined;\n"
    "  const doing = by && known(burner) && <section><p>Burned by</p><div><Opened card={burner} late={0}><b data-lie=\"\"><Sign is=\"burn\" />{by.n}</b></Opened></div></section>;\n"
    "  if (doing && !never.length) return <div className=\"scp-story\">{doing}</div>;\n"
    "  if (!final.length && !never.length) { // every"), (
    "  return <div className=\"scp-story\">{row('The last curtain', final)}", "  return <div className=\"scp-story\">{doing}{row('The last curtain', final)}"), (
    "`${1.3 + late * 0.28}s`", "`${1.1 + late * 0.28}s`"))
put('ending.css', (
    "@media (prefers-reduced-motion: no-preference) {\n  .t-ending:not([data-again]) .scp-end-room",
    """/* A phone on its side: all the height there is, and nothing smaller than one can read (2026-12-27). */
@media (min-width: 701px) and (max-height: 480px) {
  .scp-end-room, .scp-end[data-loot] .scp-end-room { left: 50%; top: 48px; bottom: 8px; width: min(660px, 92%); height: auto; }
  .scp-end-wall { padding: 6px 84px; gap: 7px; }
  .scp-end h2, .scp-end[data-loot] h2 { font-size: calc(54px * min(1, 8.200 / var(--n))); }
  .scp-end-cause { font-size: 17px; }
  .scp-end .scp-story p { margin-bottom: 5px; font-size: 13px; }
  .scp-end .scp-story-one { width: 124px; gap: 3px; }
  .scp-end .scp-story-one .t-painting { height: 56px; }
  .scp-end .scp-story-one em, .scp-end .scp-story button { font-size: 13px; }
  .scp-end .scp-story-one > b { font-size: 14px; }
  .scp-end-loot b { font-size: 15px; }
  .scp-end-ways { gap: 0 22px; font-size: 15px; }
  .scp-end-ways > .t-end-again { min-width: 180px; min-height: 44px; font-size: 19px; }
  .scp-end .t-record { font-size: 13px; }
}

@media (prefers-reduced-motion: no-preference) {
  .t-ending:not([data-again]) .scp-end-room"""))
