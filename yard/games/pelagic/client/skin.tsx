import type { CSSProperties } from "react";
import type { CardFace, Skin, SkinSet, SlotAt } from "../../../packages/shell/src/game.ts";
import { eitherOf, marks, pearlCount, type Mark } from "../skin/marks.ts";
import { p, water } from "../skin/palette.ts";
import { FACE, PAPER } from "../skin/type.ts";
import { BodyNumbers } from "./body.tsx";
import { cardOfFace, coloursOf, headOfFace, pipsOf } from "./cards.tsx";
import type { CardHead } from "./shape.tsx";
import { loadType } from "./faces.ts";
import "./letters.ts";
import { RULES_SHEET } from "./rules.ts";

export const DRAW = {
  ...p, ground: p.deep, wall: p.ink, line: p.glow, hero: p.pink, enemy: p.hunt,
};

// A mark's key is given only where it stands in a list: two marks set side by side in the markup (a follower's strike
// and toughness) each keyed 0 drew React's duplicate-key error on every page with a follower's face (the slice's
// integrator, 2026-12-20, pnpm gfx's frames).
export function mark(name: Mark, size: number, key?: number) {
  return <svg key={key} data-glyph={name} width={size} height={size} viewBox="0 0 24 24"
    aria-hidden="true" dangerouslySetInnerHTML={{ __html: marks[name] }} />;
}

const title = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * The cost's marks: the pearl with its amount beside it over a row of the colours' marks (the packet's section 6). Its
 * width is about the shell's own disc's, so a face's name keeps its room: at 14 px marks the block was 27 px wide and
 * "Rockfish" was cut beside it on a narrow face (the slice's fixer, 2026-12-20).
 */
const COST_MARK = 12;
/** A colour's pearl, larger than the one beside a number: small, nobody could say what it was (three first looks, 2026-12-23). `APART`: the water between two, so that each is seen to be one. */
const COLOUR_MARK = 18, APART = 2;
/**
 * A desk's card from `from` px on has its price in one row wherever that holds it: its pearls are as large as the row leaves them beside a
 * follower's numbers, from `most` down to `least`. In two rows it pushed the name down and the picture was a slit on the dearest
 * cards (a third measuring, 2026-12-24). `digit`, `or`: how wide its number's digits and the word before its other price stand.
 */
const ROW = { from: 136, most: 21, least: 14, digit: 10, or: 20, gap: 3 } as const;
/** The size of the pearls of a price in one row on a card `w` px wide; null where the card has no room for such a row. */
function rowMark(w: number, head: CardHead, colours: number): number | null {
  if (w < ROW.from) return null;
  const number = (n: number): number => COST_MARK + 1 + ROW.digit * String(n).length;
  const taken = (head.cost!.generic > 0 || head.free ? number(head.cost!.generic) + ROW.gap : 0) + (head.young === undefined ? 0 : 4 + ROW.or + number(head.young));
  const room = w - 7 - 6 - taken - 3 - (head.body ? bodyRoom(digitsOf(head.body)) + 3 : PEARL_ROOM);
  if (colours === 0) return room < 0 ? null : ROW.most;
  const each = Math.min(ROW.most, Math.floor(room / colours) - 1);
  return each < ROW.least ? null : each;
}

export function costMarks(face: CardFace, at?: SlotAt) {
  const head = headOfFace(face), phone = onPhone(at);
  if (!head?.cost || head.kind === "source") return null;
  const { generic, pips } = head.cost;
  const colours = pipsOf(head.cost);
  const words = generic ? [`${generic} mana`] : [];
  for (const c of new Set(colours)) words.push(`${pips[c]} ${title(c)}`);
  if (head.free) words.push("nothing now");
  if (!words.length) return null;
  const young = head.young === undefined ? "" : `, or ${head.young} mana as a small one`;
  const number = generic > 0 || head.free === true, w = phone ? 0 : at?.w ?? 0;
  // A card with no room beside its price for the other one has that under it.
  const whole = rowMark(w, head, colours.length), { young: _, ...first } = head, wide = whole ?? rowMark(w, first, colours.length);
  // Of one row, it is as tall as a follower's numbers across from it: a name on a row of its own under it came up under them.
  const beside = head.body !== undefined && head.body !== null && !phone && (colours.length === 0 || !number);
  // Three rows of a phone's (Giant Squid's 10 or 3) are drawn closer: they came 3 px down over the name.
  const three = phone && head.young !== undefined && generic > 0 && colours.length > 0;
  const [size, gap] = wide !== null ? [wide, ROW.gap] : three ? [14, 0] : [COLOUR_MARK, 1];
  // Regression (a stranger's play, 2026-12-23): 3 over two green was read as 3 until the ninth fight. The colours are paid as well. The sign is by them: after the number it stood before a follower's power on a phone, as "5+ 7/6". In one row they are one price without it.
  const and = wide === null && generic > 0 && colours.length > 0;
  const pearls = (n: number) => <span style={{ display: "flex", alignItems: "center", gap: 1 }}>{mark("generic", COST_MARK)}{n}</span>;
  return <span data-cost="" data-rows={wide !== null ? (whole === null ? 2 : 1) : (number ? 1 : 0) + (colours.length > 0 ? 1 : 0) + (head.young === undefined ? 0 : 1)} aria-label={`costs ${words.join(" and ")}${head.less ? ", less than its card says" : ""}${young}`} style={{
    display: "inline-flex", alignItems: "flex-start", flex: "none", ...(phone ? { flexDirection: "column", gap } : { gap: 4 }),
    background: p.ink, color: p.paper, borderRadius: 5, fontSize: phone ? 13 : 16, fontWeight: 800,
    lineHeight: 1, padding: beside ? "3px 1px" : 1, ...(wide !== null ? { alignItems: "center", minHeight: 23, padding: "0 3px", ...(whole === null ? { flexDirection: "column", gap: 1 } : {}) } : {}), ...(head.less ? { boxShadow: `0 0 0 1.5px ${p.ink}, 0 0 0 4px var(--game-grown)`, margin: "0 4px 0 3px" } : {}),
  }}>
    <span style={{ display: "inline-flex", flexDirection: wide === null ? "column" : "row", alignItems: "center", gap }}>
      {number && pearls(generic)}
      {!!colours.length && <span style={{ display: "flex", alignItems: "center" }}>
        {and && <span data-cost-and="" style={{ fontSize: "0.86em", lineHeight: 0.8 }}>+</span>}
        <span data-pips={colours.length} style={{ display: "flex", ...(wide === null ? { flexWrap: "wrap", maxWidth: 2 * size + APART } : {}), justifyContent: "center", gap: phone || size < COLOUR_MARK ? 1 : APART }}>{colours.map((c, i) => mark(c, size, i))}</span>
      </span>}
    </span>
    {/* Its other price. A Wreckfish of 4, bright with 1 to spend, was read as a fault by four who saw it first; one over the other they were read as a sum and as a fraction (2026-12-23). */}
    {head.young !== undefined && <span data-cost-young={head.young} style={{ display: "flex", alignItems: "center", ...(wide === null ? { gap: 4, paddingRight: 2 } : { gap: 2 }) }}><span style={{ fontWeight: 600 }}>or</span>{pearls(head.young)}</span>}
  </span>;
}

const digitsOf = (b: { readonly power: number; readonly toughness: number }): number => String(b.power).length + String(b.toughness).length;
/** A follower's power and toughness on its card, as dark as its cost and at the card's other end: a phone's cards and a desk's have them alike. */
export function bodyTag(body: Exclude<NonNullable<ReturnType<typeof headOfFace>>["body"], undefined | null>, style: CSSProperties) {
  const { power, toughness, powerIs = "printed", toughnessIs = "printed" } = body;
  const tone = (is: typeof powerIs): CSSProperties => ({ color: is === "more" ? p.leaf : is === "less" ? p.pink : p.paper });
  return <span data-body={`${power}/${toughness}`} className="display" aria-label={`${power} power, ${toughness} toughness`} style={{ background: p.ink, color: p.paper, fontWeight: 800, lineHeight: 1, letterSpacing: 0, fontVariantNumeric: "tabular-nums", ...style }}>
    <span data-against={powerIs} style={tone(powerIs)}>{power}</span>/<span data-against={toughnessIs} style={tone(toughnessIs)}>{toughness}</span>
  </span>;
}
/**
 * Whether the page is a phone's: the shell says it to a slot, but not to `rarityRoom`. A phone's faces are too narrow for a name
 * with numbers at both its ends: Hoff Crab went from 13 px to 11 (2026-12-23), so there the numbers keep the strip at the foot.
 */
const onPhone = (at?: SlotAt): boolean => (at === undefined ? typeof document !== "undefined" && document.querySelector('[data-form="phone"]') !== null : at.form === "phone");
/** What a title keeps free at its right end on a desk's card, in design px: the pearls, and a follower's numbers beside them, by how many digits both have together. */
const PEARL_ROOM = 8;
const bodyRoom = (digits: number): number => PEARL_ROOM + 16 + 11 * digits;

function rarity(face: CardFace, at?: SlotAt) {
  const count = pearlCount(face.rarity);
  const body = onPhone(at) ? null : headOfFace(face)?.body;
  return <>
    <span data-pearls="" aria-label={face.rarity} style={{
      position: "absolute", right: 3, top: 2, background: p.ink, color: p.paper,
      borderRadius: 8, display: "flex", flexDirection: "column", padding: 1,
    }}>
      {Array.from({ length: count }, (_, i) => mark("rarity", 7, i))}
    </span>
    {/* In a strip of its own at the foot it took 33 px of the card, two lines of words or a seventh of the picture (2026-12-23). */}
    {body && bodyTag(body, { position: "absolute", right: 13, top: 5, borderRadius: 5, padding: "3px 5px", fontSize: 16 })}
  </>;
}

/** The places a face's strip was asked for already: a brief face asks once more for the place its card asked for as a whole one, and nothing else tells the two apart (the shell says `small` false of both since 2026-12-23). */
const asked = new WeakSet<SlotAt>();
/** The top corner of a whole face has the numbers already on a desk (`rarity`); a brief one, low (`small`) or tall, draws no corner. */
function band(face: CardFace, small?: boolean, at?: SlotAt) {
  const head = headOfFace(face);
  const brief = at !== undefined && asked.has(at);
  if (at !== undefined) asked.add(at);
  if (head?.body && !small && (brief || onPhone(at))) return <BodyNumbers n={{ power: head.body.power, toughness: head.body.toughness, powerIs: head.body.powerIs ?? "printed", toughnessIs: head.body.toughnessIs ?? "printed" }} size={18} />;
  if (head?.body) return small ? bodyTag(head.body, { borderRadius: "0 0 0 5px", padding: "2px 3px 2px 4px", fontSize: 12 }) : null;
  // A source's picture is its colour already.
  if (head?.kind !== "source" || small) return null;
  const colours = coloursOf(cardOfFace(face) ?? "");
  return <span aria-label={colours.map(title).join(" or ")} style={{ display: "flex" }}>{mark(eitherOf(colours), 24)}</span>;
}

/**
 * A desk's card large enough to be read has its price, its name and its picture where every other has them, and its picture as
 * tall as any of its row: what six lines of words of 16 px leave (the lead, 2026-12-24, of the dearest cards: "a price in two rows
 * pushes the name down and squeezes the picture to a slit"). A longer text is drawn smaller; one with nothing to pay keeps the
 * price's row free. The shell fits the words to the picture it finds (ui/card/Card.tsx `fitText`), and tries a name at steps it
 * numbers, of which only the largest two were for a card's whole width: these are drawn in their places, on one line down to 14 px, then on two.
 */
const LEVEL = `
[data-form="desk"] [data-card]:has(> div > .card-bar) { container: pg-card / size; }
@container pg-card (min-width: ${ROW.from}px) and (min-height: 200px) {
  div:has(> .card-bar) { gap: 1px !important; }
  .card-bar { flex-wrap: wrap; align-content: flex-end; gap: 0 !important; min-height: 47px !important; padding-right: 4px !important; }
  .card-bar > .display:last-child { flex: 1 1 100% !important; margin: -1px 0 -2px; }
  .card-window { height: clamp(44px, 100cqh - 178px - max(0px, 154px - 100cqw), 50cqw - 7px) !important; margin-bottom: 4px !important; }
  [data-fit-name='1'] { font-size: 16px; }
  :is([data-fit-name='2'], [data-fit-name='3'], [data-fit-name='4']) { font-size: 16px; letter-spacing: 0 !important; white-space: nowrap !important; }
  [data-fit-name='3'] { font-size: 15px; }
  [data-fit-name='4'] { font-size: 14px; }
  [data-fit-name='5'] { font-size: 14px; letter-spacing: -0.05em !important; white-space: nowrap !important; }
  :is([data-fit-name='6'], [data-fit-name='7']) { font-size: 16px; letter-spacing: 0 !important; white-space: normal !important; }
  [data-fit-name='8'] { font-size: 14px; letter-spacing: -0.08em !important; white-space: normal !important; }
}
`;

/**
 * No line ends on one word by itself where the browser can help it ("A foe that hits it takes / 1.", the lead, 2026-12-23).
 * What a tooltip says of itself stands at 16 px too on a desk, where the shell keeps it a step under its words. And one long
 * word on a row of its own in a hand of eleven ("Siphonophore+"), too wide at the shell's last step (ui/card/name.ts `own`),
 * stands whole, a step smaller and its letters closer.
 */
const SHEET = `
[data-form] { text-wrap-style: pretty; }
[data-form] :is(.card-text, [data-words="rules"]) { text-wrap-style: balance; }
[data-form] :is(input, select, textarea) { font-family: inherit; }
[data-form="desk"] :is([data-tip-hold-key], [data-tip-hold-mouse], [data-upgrades] > .small) { font-size: var(--fs-sm) !important; }
[data-form="desk"] [data-hand-card] [data-fit-name='9'] { font-size: 13px; letter-spacing: -0.07em !important; }
${LEVEL}`;

const panel = { fill: p.ink, text: p.paper, frame: p.glow };
const mat: Skin = {
  id: "lime-mat",
  title: "The lime mat",
  tokens: {
    ink: p.ink, paper: p.paper, onPaper: p.ink, ground: p.deep, line: p.glow,
    shadow: p.ink, focus: p.light,
    hot: { fill: p.leaf, text: p.ink },
    button: panel, tip: panel, chip: panel,
    plate: {
      ...panel, trough: p.deep, back: p.ink,
      health: { hero: DRAW.hero, enemy: DRAW.enemy, boss: DRAW.boss },
    },
    card: {
      fill: p.paper, text: p.ink, frame: p.ink, back: panel,
      rarity: { starter: p.ink, common: p.ink, uncommon: p.plum, rare: p.cloak, special: p.wine },
    },
    stage: { keyline: null, flash: p.foam, pool: p.light, dark: p.ink, rim: p.core, shade: p.ink },
    frame: { page: p.deep, line: p.glow, mark: p.light, trough: p.ink, caption: panel },
  },
  fonts: {
    faces: { display: FACE, body: FACE, card: PAPER, mono: FACE },
    load: loadType,
  },
  game: {
    wall: p.scale, floor: water.blue.ground, sky: water.blue.high, block: p.lilac,
    deep: p.deep, hollow: p.ink, lit: p.light, glow: p.leaf, drift: p.drift, heat: p.heat,
    // A creature's number that is more than the printed one, and one that is less (body.tsx).
    grown: p.leaf, "on-grown": p.ink, hurt: p.red, "on-hurt": p.foam,
    // Maren's life and the hunter's.
    hers: DRAW.hero, hunt: DRAW.enemy,
  },
  // The rarity's pearls stand in the top right corner, 9 px wide, a follower's numbers beside them: the name keeps clear of them by that and no more.
  card: { cost: costMarks, rarity, rarityRoom: (face) => { const body = onPhone() ? null : headOfFace(face)?.body; return body ? bodyRoom(digitsOf(body)) : PEARL_ROOM; }, band, frame: "game" },
  sheet: SHEET + RULES_SHEET,
};

export const skins: SkinSet = { skins: [mat], pick: () => mat };
