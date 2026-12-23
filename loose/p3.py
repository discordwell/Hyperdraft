import re
R='~/wt/mend2-draft/frontend/src/table/games/draft/run/'
def edit(p,rs):
    s=open(R+p).read()
    for a,b in rs:
        assert s.count(a)==1,(p,a[:80],s.count(a)); s=s.replace(a,b)
    open(R+p,'w').write(s)
edit('touch.tsx',[("""/** A window for a finger: a phone, upright or on its side (the same question as in run.css). */
export const usePhone = (): boolean => {
  const [is, setIs] = useState(() => innerWidth <= 700);
  useEffect(() => {
    const look = () => setIs(innerWidth <= 700);""","""const LOW = 500; // px: a window as low as that, and wider than high, is a phone on its side
/** A window for a finger: a phone upright, or on its `side` (the same questions as in run.css). */
export const usePhone = (): false | 'up' | 'side' => {
  const now = () => (innerHeight <= LOW && innerWidth > innerHeight ? 'side' : innerWidth <= 700 ? 'up' : false);
  const [is, setIs] = useState(now);
  useEffect(() => {
    const look = () => setIs(now());""")])
edit('Pick.tsx',[
("phone: boolean; sealed: boolean })","phone: boolean; sealed: boolean })") if False else ("function Pack({ run, taken, phone }: { run: Picking; taken: string[]; phone: boolean }) {","function Pack({ run, taken, phone }: { run: Picking; taken: string[]; phone: boolean }) {"),
("const phone = usePhone();","const phone = !!usePhone();"),
("const size = phone ? { width: Math.min(room.w * 0.78, (room.h - 62) / 1.3934), across: 1 }","const size = phone ? { width: Math.min(room.w * 0.78, (room.h - THUMBS) / 1.3934), across: 1 }"),
("function Pack({ run","const THUMBS = 58; // px: the row of small ones under the cards, and what is between\nfunction Pack({ run") if False else ("const PULL = 230;","const THUMBS = 58; // px: on a phone, the row of small ones under the pack and what lies between them\nconst PULL = 230;"),
])
edit('Spoils.tsx',[("const size = phone ? { width: (room.w - 32) / 3, across: 3 }","const across = phone === 'side' ? 4 : 3;\n  const size = phone ? { width: (room.w - 16 - 8 * (across - 1)) / across, across }"),
("name={phone ? null : name}","name={phone ? null : name}"),
("<Yours run={run} held={held} phone={phone}>","<Yours run={run} held={held} phone={!!phone}>")])
edit('Window.tsx',[("const phone = usePhone();","const phone = !!usePhone();")])
edit('Build.tsx',[
("coming={coming} phone={phone} change","coming={coming} phone={!!phone} change"),
("<Two deck={deck.spells} rest={rest} cards={run.cards} />","<Two deck={deck.spells} rest={rest} cards={run.cards} side={phone === 'side'} />"),
("""/** On a phone: the deck and under it what stays out, a line for each card, two beside each other. All of it is in sight where that leaves a finger room. */
function Two({ deck, rest, cards }: { deck: readonly string[]; rest: readonly string[]; cards: Record<string, PackCard> }) {""","""const NAME = 165; // px: a line less wide than that leaves no room for its name
/** On a phone: the deck and under it (on its side: beside it) what stays out, a line for each card. All of it is in sight where that leaves a finger room; else it is pushed up. */
function Two({ deck, rest, cards, side }: { deck: readonly string[]; rest: readonly string[]; cards: Record<string, PackCard>; side: boolean }) {"""),
("""  const rows = Math.max(1, Math.ceil(ours.length / 2)) + Math.max(1, Math.ceil(others.length / 2));
  const high = Math.max(LINE.least, Math.min(LINE.most, Math.floor(((room.h - HEADS.deck - HEADS.rest) / rows - LINE.gap) * 10) / 10));""","""  const columns = side && room.w < 4 * NAME ? 1 : 2, tall = (all: string[]) => Math.max(1, Math.ceil(all.length / columns));
  const [rows, heads] = side ? [Math.max(tall(ours), tall(others)), Math.max(HEADS.deck, HEADS.rest)] : [tall(ours) + tall(others), HEADS.deck + HEADS.rest];
  const high = Math.max(side ? LINE.side : LINE.least, Math.min(LINE.most, Math.floor(((room.h - heads) / rows - LINE.gap) * 10) / 10));"""),
("const LINE = { least: 21.5, most: 34, gap: 2 }","const LINE = { least: 21.5, side: 26, most: 34, gap: 2 }"),
("<Lines names={ours} cards={cards} columns={2} ghost={over} />","<Lines names={ours} cards={cards} columns={columns} ghost={over} />"),
("<Lines names={others} cards={cards} columns={2} />","<Lines names={others} cards={cards} columns={columns} />"),
])
edit('piles.tsx',[
("""interface Lay { rows: number; w: number; h: number; step: number }
/** `across`: the costs side by side, each in as many rows as let its paintings be largest. Otherwise a row for each cost. */""","""interface Lay { rows: number; w: number; h: number; step: number; down?: boolean }
const FLAT = 210; // px: in a room as low as that six rows would leave nothing to be seen
/** `across`: the costs side by side, each in as many rows as let its paintings be largest. Otherwise a row for each cost, or, in a flat
 * room, a column for each (`down`), where each lies over the foot of the one above it. */"""),
("""  if (!across) {
""","""  if (!across && room.h < FLAT) {
    const w = Math.min(38, (room.w - 5 * 4) / 6), h = Math.min(w * 1.45, room.h - 24);
    return { rows: 1, w, h, step: Math.min(h * 0.62, (room.h - 24 - h) / Math.max(1, most - 1)), down: true };
  }
  if (!across) {
"""),
("  const { rows, w, h, step } = lay(","  const { rows, w, h, step, down } = lay("),
("""data-across={across ? '' : undefined} style""","""data-across={across ? '' : undefined} data-down={down ? '' : undefined} style"""),
])
s=open(R+'run.css').read()
a="@media (max-width: 700px) {\n  .t-strip[data-said]"
assert s.count(a)==1
s=s.replace(a,"/* A phone, upright or on its side (`usePhone`). */\n@media (max-width: 700px), (max-height: 500px) and (orientation: landscape) {\n  .t-strip[data-said]")
s=s.replace(""".dr-slices:not([data-across]) .dr-slice { flex: none;""",""".dr-slices[data-down] { flex-direction: row; justify-content: space-between; gap: 4px; } .dr-slices[data-down] .dr-cost { flex-direction: column; justify-content: flex-start; width: var(--sw); height: auto; gap: 3px; } .dr-slices[data-down] .dr-cost > div { flex-direction: column; }
.dr-slices:not([data-across], [data-down]) .dr-slice { flex: none;""")
assert '[data-down]) .dr-slice' in s
s=s.replace(""".dr-slice > .t-painting {""",""".dr-slices[data-down] .dr-slice { flex: none; margin-bottom: calc(var(--step) - var(--sh)); border-width: 2px; border-radius: 4px; }
.dr-slice > .t-painting {""",1)
tail="@media (prefers-reduced-motion: reduce) { .dr-wrap,"
assert s.count(tail)==1
new='''/* Upright, but with the bars of a browser about it: the card of the pack keeps its size, and the friends stand beside the piles. */
@media (max-width: 700px) and (max-height: 800px) and (orientation: portrait) {
  .dr-pick-in, .dr-pick-in[data-few] { grid-template-rows: 44px minmax(0, 1fr) 138px; }
  .dr-pick-in .dr-tally { bottom: 0; display: flex; width: auto; padding: 1px 4px; }
  .dr-pick-in .dr-mine { grid-template: 'slices heads go' minmax(0, 1fr) 'slices tag go' auto / minmax(0, 1fr) 112px 84px; gap: 2px 6px; padding: 2px 6px max(4px, env(safe-area-inset-bottom)); align-items: center; }
  .dr-pick-in .dr-mine::before { inset: 0 206px 2px 2px; } .dr-pick-in .dr-mine > .dr-go { width: 84px; font-size: 15px; }
  .dr-pick-in .dr-heads { width: 112px; align-self: start; height: 100px; } .dr-heads .dr-who { width: 37px; } .dr-heads .dr-bust { width: 36px; height: 52px; } .dr-heads .dr-who-is b { font-size: 12px; }
  .dr-heads .dr-who .dr-packet, .dr-heads .dr-who[data-seat='2'] .dr-packet { left: 7px; bottom: 30px; width: 23px; height: 32px; } .dr-heads .dr-packet b { min-width: 18px; height: 16px; font-size: 12px; }
  .dr-pick-in .dr-plan .dr-tag { min-height: 26px; padding: 2px 6px 2px 20px; gap: 3px; font-size: 13px; } .dr-pick-in .dr-plan .dr-tag::before { left: 7px; width: 6px; height: 6px; margin-top: -3px; box-shadow: 0 0 0 2.5px #d9453a; }
  .dr-wrap { width: 200px; }
}
/* On its side: what is to be read has the height, everything else stands beside it. */
@media (max-height: 500px) and (orientation: landscape) {
  .dr-window { --sill: 6px; gap: 4px; padding-inline: 8px; } .dr-pane { border-radius: 8px 8px 4px 4px; padding: 2px; } .dr-glass { inset: 2px; border-radius: 6px 6px 3px 3px; }
  .dr-go { width: 92px; font-size: 17px; } .dr-tag { min-height: 34px; font-size: 16px; padding-left: 32px; } .dr-coin { width: 22px; height: 22px; font-size: 13px; }
  .dr-pick-in > .dr-window, .dr-spoils-in > .dr-window, .dr-over-in > .dr-window { display: none; }
  .dr-pick-in, .dr-pick-in[data-few] { grid-template: minmax(0, 1fr) / minmax(0, 1fr) 296px; } .dr-wrap { width: min(200px, 50vh); }
  .dr-pack .dr-pack-cards { padding-inline: 12px; } .dr-pack .dr-pack-card { scroll-snap-align: start; scroll-margin-left: 12px; }
  .dr-mine { grid-template: 'heads heads' 104px 'slices tag' auto 'slices go' minmax(88px, 1fr) / minmax(0, 1fr) auto; align-items: center; padding: 4px 10px 8px 4px; } .dr-mine::before { inset: 108px 108px 4px 0; }
  .dr-heads { width: 100%; justify-content: space-around; } .dr-heads .dr-who { width: 60px; } .dr-heads .dr-bust { width: 52px; height: 72px; }
  .dr-slices { align-self: stretch; }
  .dr-build-in { grid-template: 'window window' 60px 'count go' 36px 'two go' minmax(0, 1fr) / minmax(0, 1fr) 112px; }
  .dr-build-in > .dr-window { padding: 0 10px var(--sill); } .dr-lands { gap: 8px; padding: 5px 0 4px; } .dr-land-is { inset: 0; } .dr-land-is .mx-pip { left: calc(50% - 32px); top: 50%; translate: 0 -50%; font-size: 15px; } .dr-land-is b { top: 50%; translate: 0 -50%; font-size: 26px; height: 26px; }
  .dr-land button { position: absolute; top: 50%; translate: 0 -50%; left: 4px; width: 40px; height: 36px; } .dr-land button:last-child { left: auto; right: 4px; } .dr-more { left: calc(50% + 19px); top: 0; }
  .dr-two { display: grid; grid-template-columns: 1fr 1fr; gap: 0 14px; align-content: start; }
  .dr-foe { align-self: end; padding: 0 0 8px; justify-content: center; } .dr-build-in > .dr-four { align-self: start; flex-direction: column; align-items: stretch; gap: 3px; padding: 4px 8px 0 0; } .dr-build-in > .dr-four li { grid-template-columns: 1fr auto auto; gap: 4px; align-items: center; justify-items: start; } .dr-build-in > .dr-four .dr-bust { display: none; }
  .dr-prize { place-self: end; margin: 0 26px 106px 0; }
  .dr-spoils-in { grid-template: 'says says' 34px 'spread mine' minmax(0, 1fr) / minmax(0, 1fr) 230px; } .dr-spoils h1 { grid-area: says; } .dr-spread { grid-area: spread; } .dr-spoils .dr-mine { grid-area: mine; }
  .dr-over-in { grid-template: auto minmax(0, 1fr) / minmax(0, 1fr); overflow: clip auto; }
}
'''
s=s.replace(tail,new+tail)
open(R+'run.css','w').write(s)
