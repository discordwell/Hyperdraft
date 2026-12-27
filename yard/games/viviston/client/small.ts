// The pictures of which there is a small copy, which stands softly in the place of one that is still on its way when its page goes up (`look/softly.ts`): she herself and all that a chart and a fight are seen by. The build packs them into a few sheets
// (the shell's `node/small.ts`), so that all of a fight comes in the time of two or three of its pictures (asked for so, 2026-12-24). It reads this file by itself: nothing may be imported here. What is small enough to come by itself has none (the
// seats of her parts), nor has what a page shows that no page is held up for. `client/test/needs.test.tsx` says what is wanting.

/** On which sheet, how tall at most, in dots, and how many times wider that may be. */
type Size = readonly [sheet: number, tall: number, wide: number];
const SIZES: readonly (readonly [RegExp, Size])[] = [
  // The ink dress. She lies on every page, and what the first chart shows is on her sheet; then her bare hands; the fights of the first act; and those of the others.
  [/^ship-(her|holds|doors-\d)$/, [0, 96, 4.4]], /* the city, before what ends in the same way as a ship */ [/^city-ink$/, [0, 88, 2]], [/^(raider|catcher|boarder|fuse|ambush|flayer|forty|muster)-ink(-great)?$|^((grinder|snatcher|lurker|scavenger|mocker|winch|infernal|absolute|appeal)-ink|sentence)-page(\.ink)?$/, [0, 42, 5]],
  [/^grip-ink-plain-/, [1, 64, 2]],
  [/^(raider|grinder|snatcher|lurker|catcher|scavenger|boarder|fuse|ambush|mocker|flayer|forty|winch|muster|runner|links)-ink/, [6, 46, 5]], [/^(fire|burst|torn|splinters|harrow-plates)\.ink$/, [6, 40, 6]],
  /* the two old ships of the signals */ [/^(exchange|dead)$/, [7, 42, 5]],
  [/^(?!grip-).*-ink(-|$)/, [7, 42, 5]], [/^(fire-blue|pieces-glass|planter|planter-broken|fruit-.*|sentence-.*|eider-blade|(burst|torn|pieces)-bitaxi)\.ink$/, [7, 40, 6]],
  // She lies on every page, and what the first chart shows is on her sheet.
  [/^bays-sperm(-bare|-closed)?$/, [0, 96, 4.4]], [/^bays-sperm-doors$/, [0, 60, 6.6]], [/^box-\d(\.ink)?$/, [0, 30, 3]], [/^jib-\d$/, [0, 160, 1]], [/^jib-hand-/, [0, 56, 1]],
  [/^corrigan$/, [0, 200, 1]], [/^corrigan-rings$/, [0, 230, 1]], [/^moon-/, [0, 32, 1]], [/^city-far$/, [0, 88, 2]], [/^((absolute|appeal|sentence)-page|absolute-far|course)$/, [0, 40, 4.6]], [/^stop-/, [0, 40, 3]],
  [/^(harrow|muster-whole|capstan-(over|jaw|beak|body))$/, [0, 60, 4]], [/^((ship|jaw|beak)-\d|(snatcher|scavenger)-page|slick|lurker|catcher|fuse)$/, [0, 42, 5]],
  // The fights of the first act, her bare hands, and the parts of whoever begins.
  [/^(bare|hold-thumb$|hand-(hold|rest|lies|hang|tired)$)/, [1, 70, 2]], [/^(arm|fight|hang)-(great-arm|sling|suture)$/, [1, 76, 2]],
  [/^(fire|links|hook|missile|harrow-(tine|plates))$/, [1, 24, 8]], [/^(ambush|flayer|precedent|capstan|muster-great|harrow-rake)/, [1, 58, 4]], [/^(boarder|catcher|fuse|lump|lurker|muster|scavenger|snatcher)/, [1, 40, 5]],
  // Every other hand she can grow, and the ships of the other acts.
  [/^(arm|fight|grip|hang)-/, [2, 64, 2]],
  [/^city-(middle|near)$/, [3, 88, 2]],
  [/^(absolute|adjutant|albatross|appeal|auditor|barrier|champion|clearance|conclave|court-over|curfew|eclipse|edict|eider|first|fourth|fruit|garden|glass|lapwing|lyrebird|magpie|orchard|oxpecker|peregrine|planter|pod$|rank|rook|runner|searchlight|second|sentence|sentry|shrike|successor|tether|third|usher|winter)/, [3, 42, 4]], [/^(fire-blue|pieces-glass)$/, [3, 24, 6]],
  // What she took from others: the hands that hold with it, and what three of them make of her bays.
  [/^part-/, [4, 64, 2]], [/^machine-/, [4, 44, 3]],
  // Who is aboard, as they stand in the bar.
  [/^face-/, [5, 40, 1]],
];
/** Which hand the page is drawn in: "a" takes the sister NAME.a of every picture that has one (`look/dress.ts` says it for the page, and this for the build, which reads this file by itself). */
const HAND = (globalThis as { readonly process?: { readonly env?: Readonly<Record<string, string | undefined>> } }).process?.env?.["VITE_HOLDFAST_HAND"] ?? "a";
/** `all`: every picture there is. Of two sisters only the one that is shown has a copy, by the row of NAME. */
export const copy = (name: string, all: ReadonlySet<string> = new Set()): Size | null => { const plain = name.replace(/\.a$/, ""), shown = HAND === "a" && all.has(`${plain}.a`) ? `${plain}.a` : plain; return name !== shown ? null : (SIZES.find(([is]) => is.test(plain))?.[1] ?? null); };
export default { from: "../look/art", copy };
