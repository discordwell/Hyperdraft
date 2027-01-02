// The landing on a foe (docs/yard/only-skating/frame.md, "What a turn costs her"; the owner's sheet, 2026-12-24): a strip of paper under
// his health with one word and one price, there only while she has a line to land. What it does to him is scraped off his
// bar over it (`Scrape`), and all of his column takes the press (fight.tsx). What it costs her adds up from what stands on
// the page: the blows of those it leaves standing, the price in the place's sign, less her Block.

import type { CSSProperties, ReactNode } from "react";
import { useEffect } from "react";
import type { Point } from "../../../packages/shell/src/game.ts";
import { ATTR } from "../../../packages/shell/src/page.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { growths } from "../../../packages/shell/src/ui/largest.ts";
import { arrivedStyle, useAlong } from "../../../packages/shell/src/ui/presence.ts";
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import type { TipExtra } from "../../../packages/shell/src/ui/Tip.tsx";
import { TAP_WHOLE, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { part } from "../content/keys.ts";
import type { SpotMark } from "../mechanics/types.ts";
import type { NoLand } from "./board-sign.tsx";
import { BOLT, PART_TITLE, STRIP_GAP, Strip, WOULD_LINE, energyWide, figureOf, u } from "./cost.tsx";
import { landLine, partLine } from "./bill-words.ts";
import type { Costs, Left, Priced, SeenPart } from "./costs.ts";
import { byWeight, isAll } from "./costs.ts";
import { Claim, ENDS_THROUGH, LAND, SKATE_WITH_HER, claimsOf } from "./line.tsx";
import { whole } from "./sum.tsx";
import type { N } from "./num.tsx";
import { UNSURE } from "./num.tsx";
import { markGlyph, thingGlyph } from "./place-marks.ts";
import { pointing } from "./pointed.ts";
import type { End, FightLayout } from "./shape.tsx";
import { ART, FIG } from "./shape.tsx";
import { COSTS } from "./skin/palette.ts";
import { PartTold, PriceTold } from "./told.tsx";
import type { EndNumbers, Would } from "./would.ts";
import { endThen } from "./would.ts";

/** The strip at the sizes it was drawn in: on a desk, in a crowd's narrow column, and on a phone. `lead`: the ink at the flag's sides, and how far from the word that stands, or what else is before it. */
const LOOKS = {
  wide: { h: 46, f: 35, pad: [15, 58], price: 50, priceF: 35, over: 56, out: 26, part: 30, lead: [9, 11] },
  tight: { h: 40, f: 28, pad: [10, 54], price: 50, priceF: 35, over: 53, out: 26, part: 26, lead: [6, 11] },
  phone: { h: 26, f: 21, pad: [7.5, 34], price: 29, priceF: 21, over: 33, out: 14, part: 17, lead: [2.8, 3.6] },
  /** Four of them on a phone: the same drawn narrower, so that each price ends before the next man's strip. */
  phoneTight: { h: 26, f: 20, pad: [4.5, 28.5], price: 28, priceF: 20, over: 29, out: 13, part: 16, lead: [1.8, 1.5] },
  /** Where he has no room for the word: its sign. */
  crowd: { h: 36, f: 30, pad: [6, 38], price: 42, priceF: 29, over: 36, out: 18, part: 20, lead: [3.6, 11] },
  crowdPhone: { h: 26, f: 19, pad: [4, 20], price: 28, priceF: 19, over: 20, out: 10, part: 16, lead: [2.4, 2] },
} as const;
/** How wide LAND is written, of its size. */
const WORD = 1.89;
/**
 * One of these sizes, and how many things have their place beside the price: where there is no room for one the pointer says it.
 * `energy`: it has room for what her next turn begins with, after the word, and `bare`: for that the price goes without its plaster.
 * `bolt`: that stands there without the clock it has on RIDE ON. `wins`, `does`: one of the strips here has the flag before its word, or another sign (`LandFace`).
 * `k`: how many times as large as drawn all of it is, for whoever wants larger words (Settings, TEXT).
 * `tells`: the figures of the number the whole fight is about, which stands before the price (`SpotMark.most`), and `stacked`:
 * that has its sign over it, in the plaster's place. `ends`: she goes down with one of them, and lies there.
 */
export type LandLook = { readonly size: keyof typeof LOOKS; readonly parts: number; readonly tells?: number; readonly stacked?: boolean; readonly ends?: boolean; readonly energy?: boolean; readonly bare?: boolean; readonly bolt?: boolean; readonly wins?: boolean; readonly does?: boolean; readonly k?: number };
/** The sizes of a strip that looks so. */
const sizes = ({ size, k = 1 }: LandLook) => {
  const z = LOOKS[size], t = (n: number): number => n * k, pair = ([a, b]: readonly [number, number]): readonly [number, number] => [t(a), t(b)];
  return { h: t(z.h), f: t(z.f), pad: pair(z.pad), price: t(z.price), priceF: t(z.priceF), over: t(z.over), out: t(z.out), part: t(z.part), lead: pair(z.lead) };
};
/** How high one can stand between a foe's health and her cards. */
const HIGH = { desk: 58, phone: 32 } as const;
/** How many times as large as drawn a strip is whose word follows TEXT as every other word does, as far as that. */
export const grownBy = (size: LandLook["size"], text: number): number => Math.max(1, Math.min(1 + Math.min(1, 16 / LOOKS[size].f) * (text - 1), (small({ size }) ? HIGH.phone : HIGH.desk) / LOOKS[size].h));
/** So much higher than the drawn one it begins on a phone, where her cards are as near under it as they can be. */
export const landUp = (look: LandLook): number => (small(look) ? Math.max(0, sizes(look).h - LOOKS.phone.h) : 0);
const signed = ({ size }: LandLook): boolean => size === "crowd" || size === "crowdPhone";
/** How wide a strip is with the longest price a fight writes on it, three figures and whoever goes down with them, in the drawn page's px; the splash's points reach `landOut` beyond that at its right. */
export const landWide = (look: LandLook): number => {
  const z = sizes(look), word = (signed(look) ? 1 : WORD) * z.f, [ink, gap] = z.lead, rest = z.pad[1] - z.over - z.out + look.parts * (2.05 * z.part + 21), tells = tellsWide(look);
  const energy = look.energy === true ? energyWide(z.part, 1, look.bolt) + NEXT_TO + (look.bolt === true ? 0 : THIN * z.part) : 0;
  // With the flag nobody goes down in the plaster's place, no turn of hers begins after it, and nobody hits back.
  const won = look.wins !== true ? 0 : z.f + 2 * ink + (signed(look) ? FLAG_ALONE : gap + word) + (look.bare === true ? 1.3 : 1.74) * z.price + rest;
  const plain = z.pad[0] + (look.does === true ? DOES * z.f + gap : 0) + word + rest;
  // Whoever goes down lies in the plaster's place though the plaster gave way, with no turn after it (`LandFace`).
  const down = look.ends === true ? plain + 2.12 * z.price + tellsWide({ ...look, stacked: look.stacked === true || look.bare === true }) : 0;
  return Math.max(won, down, plain + (look.bare === true ? 1.3 : 2) * z.price + tells + energy);
};
/** How wide what a strip tells before its price is: its sign and its figures beside each other or over each other, with the ink around them. */
const tellsWide = (look: LandLook): number => {
  const z = sizes(look), { sign, f } = tellsOf(look), figures = (look.tells ?? 0) * FIGURE * f;
  return look.tells === undefined ? 0 : INKED.before + INKED.after + (look.stacked === true ? Math.max(sign, figures) + 2 * INKED.side : sign + figures + INKED.gap + 2 * INKED.wide);
};
/** How large the sign and the figures of that are. */
const tellsOf = (look: LandLook): { readonly sign: number; readonly f: number } => (({ h, part }) => (look.stacked === true ? { sign: h * 0.47, f: h * 0.52 } : { sign: part * 0.946, f: part * 0.86 }))(sizes(look));
/** How wide a figure is, of its size; and the ink beside the sign and the figures of one that lies and of one that stands, what is between the two, and what is before all of it and after. */
const FIGURE = 0.5, INKED = { wide: 5, side: 1.5, gap: 3, before: 3, after: 2 } as const;
/** How wide a sign before the word is, of the word's size; and how far the flag stands from what comes after it where it is there for the word. */
const DOES = 0.9, FLAG_ALONE = 2;
/** How near the word the energy stands. */
const NEXT_TO = 3;
/** So far, of how large the energy's sign is, its figure stands off the points of the splash; the bolt that is alone gives it that room, nearer the word and nearer its figure (`BOLT`). */
const THIN = 0.25;
export const landOut = (look: LandLook): number => sizes(look).out;
/** How high it is, with its price's splash. */
export const landHigh = (look: LandLook): number => (sizes(look).h + sizes(look).price) / 2 + 1;
/** How near each other the middles of two who stand beside each other are, at the nearest, in drawn px. */
export const nearest = (l: Pick<FightLayout, "foes" | "u">): number => {
  const mids = middles(l);
  return Math.min(Infinity, ...mids.slice(1).map((x, i) => x - mids[i]!)) / l.u;
};
const middles = (l: Pick<FightLayout, "foes">): readonly number[] => l.foes.map((f) => f.plate.x + f.plate.w / 2).sort((a, b) => a - b);
/** What the strips of a fight have to hold: how many things a price has beside it at the most, whether falls have taken of the energy her next turn begins with, and what stands before the word on any of them. */
type LandHolds = { readonly parts?: number; readonly energy?: boolean } & Pick<LandLook, "wins" | "does" | "tells" | "ends">;
/** She does not outlive it. */
const endsHer = (price: Priced | undefined): boolean => typeof price?.comes === "object" && "fatal" in price.comes && price.comes.fatal;
/** The same of these landings, and of those a card looked at makes of them. */
export const holdsOf = (ends: readonly End[], costs: Pick<Costs, "strips" | "prices">, would: Would | null): LandHolds => {
  const comes = Object.values(would?.then.ends ?? {}).flatMap((t) => (t === UNSURE || t.foe === null ? [] : [t]));
  const tells = ends.flatMap((e) => ((m, hook) => (m?.most === true ? [(m.n ?? "").length] : m === undefined && hook !== undefined ? [figureOf(hook.n).length] : []))(markOf(e, endThen(would, e.key)?.then), hookIn(costs.strips.get(e.key))));
  return { ...(tells.length === 0 ? {} : { tells: Math.max(...tells) }), ...(ends.some((e) => endsHer(costs.prices.get(e.key))) ? { ends: true } : {}), parts: besides(ends, costs, would), energy: shortOf(ends, costs), wins: [...ends, ...comes].some((e) => e.wins === true), does: [...ends, ...comes].some((e) => e.goesOn === true) || ends.some((e) => e.brings) };
};
/**
 * Which of them the narrowest of the columns has room for: they are all alike. `to`: where the page `w` wide or the way on
 * begins; for what stands beside a price a strip may go out over its column so far. The word comes before those: only
 * where it has no room its sign stands for it.
 * Regression (2026-12-24, somebody new): a price with a debt in it turned LAND, which six steps of the first lesson had
 * taught her, into a picture she took for another button.
 * With its price it ends before the strip of the next one, and on the page. Regressions (2026-12-24, four on a phone): each of
 * the first three prices lay under the next man's LAND, and -39 read as -3; and where a landing on each of them won, the flag
 * was in no strip's width, so that it lay on the price before it and the last went off the page.
 * Regression (2026-12-24, two who had beaten the Prizefighter): RIDE ON showed the energy that falls had taken and LAND had no
 * room for it, so riding alone seemed to cost it. The plaster gives way to that and to the flag: a splash says health.
 * Regression (2026-12-24, somebody new, five fights with the Two Brothers): on a phone, and with two daemons beside them, no
 * LAND had the blow that would come back for it, and that is all there is to choose by. The plaster gives way to that too.
 * Regression (2026-12-25, the same page with less health): she lay there in the plaster's place, which had given way, and each
 * of the first three prices lay under the next man's LAND: -73 read as -7.
 */
export function landLook(l: Pick<FightLayout, "foes" | "kerb" | "u">, page: { readonly phone: boolean; readonly w: number; readonly to: number }, holds: LandHolds, text = 1): LandLook {
  const { phone } = page, { parts = 0, energy = false } = holds, wide = Math.min(...l.foes.map((f) => f.plate.w)) / l.u, room = Math.max(wide, landRoom(l, page.to)), apart = nearest(l), edge = (page.w - Math.max(...middles(l))) / l.u;
  const leads = { ...(holds.wins === true ? { wins: true } : {}), ...(holds.does === true ? { does: true } : {}), ...(holds.ends === true ? { ends: true } : {}) }, led = holds.wins === true || holds.does === true;
  const words = phone ? (["phone", "phoneTight"] as const) : wide < 208 ? (["tight"] as const) : (["wide", "tight"] as const), sign = phone ? "crowdPhone" : "crowd";
  const { tells } = holds, told: readonly Pick<LandLook, "tells" | "bare" | "stacked">[] = tells === undefined ? [{}] : [{ tells }, { tells, bare: true }, { tells, bare: true, stacked: true }];
  const most = Math.min(parts, BESIDE), beside = (sizes: readonly LandLook["size"][]): readonly LandLook[] => Array.from({ length: most + 1 }, (_, i) => told.flatMap((t) => sizes.map((size) => ({ size, parts: most - i, ...leads, ...t })))).flat();
  const all = (sizes: readonly LandLook["size"][]): readonly LandLook[] => [...(energy ? beside(sizes).flatMap((x) => [{ ...x, energy }, { ...x, energy, bare: true }, { ...x, energy, bolt: true }, { ...x, energy, bare: true, bolt: true }]) : []), ...beside(sizes).flatMap((x) => (led ? [x, { ...x, bare: true }] : [x]))];
  const alone = ({ tells: _, stacked: __, ...x }: LandLook): LandLook => ({ ...x, parts: 0, energy: false });
  const fits = (x: LandLook): boolean => landWide(alone(x)) <= wide && landWide(x) <= room + (phone && x.energy === true && x.tells !== undefined ? HAIR : 0) && landWide(x) + landOut(x) <= apart && landWide(x) / 2 + landOut(x) <= edge;
  // TEXT takes nothing off a strip: it is the one it would be, as large as that has room for.
  for (const x of [...all(words), ...all([sign])])
    for (const k of growths(grownBy(x.size, text))) {
      const y = k === 1 ? x : { ...x, k };
      if (fits(y)) return y;
    }
  return { size: sign, parts: 0, ...leads, ...(led ? { bare: true } : {}) };
}
/** So far over the joints of the stone at its two sides together, which nobody sees, a strip goes for her next energy: the Two Brothers' on a phone, with the blow that comes back in it too, was that much too wide for it. */
const HAIR = 3;
/** The most things that stand beside a price: his blow after it, and what is most of the price. */
const BESIDE = 2;
/** How far a strip in the middle of its column can go before it is over a joint of the stone, or past `to`, where the page or the way on begins: of the least of them, in drawn px. */
const landRoom = (l: Pick<FightLayout, "foes" | "kerb" | "u">, to: number): number => {
  const ends = [0, ...l.kerb.joints, to].sort((a, b) => a - b);
  return Math.min(...l.foes.map((f) => {
    const x = f.plate.x + f.plate.w / 2, right = Math.min(...ends.filter((e) => e > x));
    // Who stands past `to` himself has his own column and no more.
    return right === Infinity ? f.plate.w : 2 * Math.min(x - Math.max(...ends.filter((e) => e <= x)), right - x);
  })) / l.u;
};
const isEnergy = (p: SeenPart): boolean => p.part.why === "energy";
/** Whether falls have taken of the energy her next turn begins with after any of these. */
const shortOf = (ends: readonly End[], costs: Pick<Costs, "strips">): boolean => ends.some((e) => costs.strips.get(e.key)?.some(isEnergy) === true);
/** How many things any landing's price has beside it, at the most, her next energy aside. */
const besides = (ends: readonly End[], costs: Pick<Costs, "strips" | "prices">, would: Would | null): number => Math.max(0, ...ends.map((e) => (costs.strips.get(e.key) ?? []).filter((p) => !isEnergy(p) && (p.part.says === undefined || p.part.why === "mark" || markOf(e, null) !== undefined)).length + Number(((m) => m !== undefined && !m.most && !onlyAsks(m, costs.prices.get(e.key)))(markOf(e, null))) + Number(doorOf(e, endThen(would, e.key)?.then) !== null)));
const small = ({ size }: Pick<LandLook, "size">): boolean => size === "phone" || size === "phoneTight" || size === "crowdPhone";
/** How much over its top a finger's press on it reaches: his bar is over it, and her cards begin under it. */
const REACH = 15;

/** The coin a landing brings her, under LAND's words. */
const paysOf = ({ coin }: End): TipExtra | undefined =>
  coin === undefined ? undefined : { key: `coin:${coin}`, node: <span data-land-pays={coin} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Glyph name="gold" size={18} />+{coin}</span> };
/** What stands over LAND's words: a phone's slip has one line for it, and its finger is on LAND and on whom it lands on. */
const useOver = (on: string, comes: string): string => (useForm() === "phone" ? comes : `${LAND} on ${on}: ${comes}`);

/**
 * The strip on its foe, its middle at `x` and its top at `y`. `then`: with the card looked at, or null where that card
 * leaves no such landing. `points`: he is pointed at. `parts`: what it costs her that stands nowhere else on the page.
 * `taken`: a card that goes anywhere on the stage is up, and has the press here as on all of it (fight.tsx `StageTake`): the
 * price is what landing comes to after that card, so a press that landed the line without it did something else than it said.
 */
export function LandMark(props: { readonly end: End; readonly then?: EndNumbers | null | undefined; readonly at: { readonly x: number; readonly y: number }; readonly look: LandLook; readonly name: (uid: number) => string; /** His health now. */ readonly his: number; readonly hp: number | null; /** Her Block now. */ readonly block: number; readonly price: Priced; readonly points: boolean; readonly aimed: boolean; readonly taken: boolean; readonly parts: readonly SeenPart[]; readonly thing: string | null }) {
  const { end: e, then, look, hp, aimed } = props, uid = e.foe ?? 0;
  const tip = useTip({ title: useOver(props.name(uid), `${whole(e.deals ?? 0)} damage`), line: landLine(e, props.name, props.his, hp), extra: paysOf(e) }, { page: "t:land" });
  const arrived = useAlong(FIG.foe(uid));
  const gone = then === null;
  return (
    <ActionButton
      actionKey={e.key}
      tip={tip}
      // No tooltip lies over it, the line's own above all: it is what she reads the line for (shell `placeTip`).
      attrs={{ "data-tip-clear": "", "data-own-touch": "", [TAP_WHOLE]: "", ...ENDS_THROUGH, "data-land": FIG.foe(uid), [ATTR.goesWith]: FIG.foe(uid), ...(e.ultimates.length > 0 ? { "data-ultimate": e.ultimates.join(" ") } : {}), ...(props.points ? { "data-points": "" } : {}) }}
      style={{ ...BARE, position: "absolute", left: props.at.x, top: props.at.y, ...(small(look) ? { paddingTop: u(REACH), marginTop: u(-REACH) } : {}), zIndex: OVER_CARD, pointerEvents: aimed || props.taken ? "none" : "auto", ...arrivedStyle(arrived) }}
    >
      <LandFace end={e} block={props.block} look={look} cannot={aimed || gone} price={props.price} star={uid + 2} parts={aimed || gone ? [] : props.parts} mark={aimed || gone || then?.trick === false ? undefined : markOf(e, then)} thing={props.thing} door={aimed || gone ? null : doorOf(e, then)} brings={e.brings} goesOn={e.goesOn === true} wins={then == null || then.wins === UNSURE ? e.wins : then.wins} />
      {claimsOf(e).map((s, i) => (
        <Claim key={i} says={s} />
      ))}
    </ActionButton>
  );
}
/** Whether whoever is next in stays out of a room this clears, for a card of the line that may see to it (On the Nose), and how many lots of them where that is more than one; `would`: only with the card she looks at. */
type Door = { readonly fits: boolean; readonly lots: number; readonly would: boolean };
function doorOf(e: Pick<End, "door"> | null, then: EndNumbers | null | undefined): Door | null {
  const now = e?.door ?? null, will = then == null ? now : then.door === UNSURE ? null : then.door;
  if (will === null || will.shuts === UNSURE) return null;
  return { fits: will.shuts > 0, lots: will.shuts, would: then != null && will.shuts !== now?.shuts };
}
/**
 * What stands on the strip of what the landing does here: what it asks of her, the number the whole fight is about
 * (`SpotMark.most`), by the place's thing: his next blow, after this one, or how many come in his place; or that what it brings down comes when nobody is
 * left for it.
 */
type LandMarked = { readonly sign: string; readonly does: SpotMark["does"]; readonly n: string | undefined; readonly would: boolean; /** It is taken of her, as her health is. */ readonly asks: boolean; readonly most: boolean };
function markOf(e: End, then: EndNumbers | null | undefined): LandMarked | undefined {
  const own = e.trick?.mark, mark = asksOf(e) ?? (own !== undefined && (own.most === true || forNobody(own)) ? own : undefined), will = then?.mark ?? null;
  if (mark === undefined) return undefined;
  return { sign: mark.most === true ? thingGlyph(e.trick!.thing) : markGlyph(mark), does: mark.does, n: will === null ? mark.n : will === UNSURE ? "?" : will, would: will !== null && will !== mark.n, asks: ASKS.has(mark.does), most: mark.most === true };
}
/**
 * It would take them, and there are none. Regression (2026-12-24, somebody's whole evening): the ditch flooded with nobody left
 * to take, the next two stepped over dry, and LAND had shown only what the water would cost her: "it felt like a wasted trick".
 */
const forNobody = (m: SpotMark): boolean => m.does === "out" && m.n === "0";
/** What it costs her here that is none of her health, where the place takes it for this landing by itself: coin, or cards off her next hand. */
const asksOf = (e: End): SpotMark | undefined => (e.trick?.mark !== undefined && ASKS.has(e.trick.mark.does) ? e.trick.mark : undefined);
const ASKS: ReadonlySet<SpotMark["does"]> = new Set(["coin", "short", "takes"]);

/**
 * A blow that comes back for this landing by the place's own rule (the daemons' hook) stands there as the number of a whole
 * fight does, where the landing has none: over their heads is no hit, since they fall, and LAND alone knows of it
 * (2026-12-25, pictures read by somebody new: only the splash's own tip said what 10 of the 12 was).
 */
const hookIn = (parts: readonly SeenPart[] | undefined): SeenPart | undefined => parts?.find((p) => p.part.says !== undefined && p.part.why !== "mark");
const hookMark = (p: SeenPart | undefined): LandMarked | undefined => (p === undefined ? undefined : { sign: "hit", does: "harder", n: figureOf(p.n), would: p.would, asks: false, most: true });

/** What it asks is all it costs: none of her health. */
const onlyAsks = (mark: LandMarked | undefined, price: Priced | undefined): boolean => mark?.asks === true && typeof price?.comes === "object" && "n" in price.comes && price.comes.n === 0;

/** Over a card of a desk's hand that is up: it is looked at for what stands here. On a phone the strip goes onto that card's head (phone/fight.tsx). */
const OVER_CARD = "calc(var(--z-live) + 3)";
const BARE: CSSProperties = { transform: "translateX(-50%)", display: "inline-flex", alignItems: "center", minWidth: 0, minHeight: 0, padding: 0, border: "none", borderRadius: 0, background: "none", whiteSpace: "nowrap" };

/** The strip that only stands there while a card is looked at that would leave a line to land. It is pressed by nothing. */
export function LandComes(props: { readonly then: EndNumbers; readonly at: { readonly x: number; readonly y: number }; readonly look: LandLook; readonly uid: number; readonly price: Priced }) {
  return (
    <span aria-hidden="true" data-would-land="" data-tip-clear="" style={{ ...BARE, position: "absolute", left: props.at.x, top: props.at.y, zIndex: OVER_CARD, pointerEvents: "none" }}>
      <LandFace end={null} block={0} look={props.look} cannot={false} price={{ ...props.price, would: true }} star={props.uid + 2} parts={[]} thing={null} door={doorOf(null, props.then)} brings={false} goesOn={props.then.goesOn === true} wins={props.then.wins === true} />
    </span>
  );
}

/** What stands beside a price on its strip, each on a piece of ink of its own. */
const CHIP: CSSProperties = { display: "inline-flex", alignItems: "center", marginRight: u(2), padding: `${u(2)} ${u(5)}`, background: COSTS.ink, clipPath: "polygon(0 6%,97% 0,100% 93%,3% 100%)" };
function LandFace(props: { /** The landing it is, null for one that only comes with a card. */ readonly end: End | null; readonly block: number; readonly look: LandLook; readonly cannot: boolean; readonly price: Priced; readonly star: number; readonly parts: readonly SeenPart[]; readonly thing: string | null; readonly mark?: LandMarked | undefined; readonly door?: Door | null; readonly brings: boolean; readonly goesOn: boolean; /** The fight is won with it. */ readonly wins: boolean; /** What it is landed on, where that is no foe. */ readonly on?: ReactNode }) {
  const hook = props.mark === undefined ? hookIn(props.parts) : undefined, z = sizes(props.look), { look, end, door = null } = props, mark = props.mark ?? hookMark(hook), all = onlyAsks(mark, props.price);
  const asks = useTip(hook === undefined ? { title: end?.trick?.name ?? "", line: end?.trick?.says ?? "" } : { title: PART_TITLE.strikes, line: partLine(hook.part) }, { focusable: false });
  // A landing she does not outlive has no next turn, and whoever goes down lies in the plaster's place.
  const ends = endsHer(props.price);
  // His blow after this one first: nothing else on the page says it. Then what is most of the price.
  // What is left over stands there however little room there is: the card is played for it.
  const tells = mark?.most === true, shown = mark !== undefined && (tells ? look.tells !== undefined : look.parts > 0 || all), parts = all ? [] : byWeight(props.parts.filter((p) => !isEnergy(p) && p !== hook)).slice(0, Math.max(0, look.parts - Number(shown && !tells) - Number(door !== null))), stacked = tells && (look.stacked === true || (look.bare === true && ends)), told = tellsOf({ ...look, stacked });
  const energy = look.energy === true && !ends ? props.parts.find(isEnergy) : undefined, row = energy === undefined ? parts : [...parts, energy];
  const at = (p: SeenPart): number => props.parts.indexOf(p);
  // The number a whole fight is about, where it is what this takes of her too: it stands on the strip once. How many stay in her hand is another number, and so is how many come.
  const twice = mark?.most === true && mark.does !== "stays" && mark.does !== "comes" && typeof props.price.comes === "object" && "n" in props.price.comes && String(props.price.comes.n) === mark.n;
  // What it does that no number says: it wins the fight, or her turn goes on after it, or what is in him comes out.
  const [ink, gap] = z.lead, flag = props.wins && <span data-wins="" style={{ display: "inline-flex", alignItems: "center", alignSelf: "stretch", margin: `0 ${u(signed(look) ? FLAG_ALONE : gap - STRIP_GAP)} 0 ${u(-z.pad[0])}`, padding: `0 ${u(ink)}`, background: COSTS.ink, color: COSTS.bone }}><Glyph name="over" style={{ width: u(z.f), height: u(z.f) }} /></span>;
  const does = props.wins ? null : props.goesOn ? <span data-goes-on="" style={{ display: "inline-flex", margin: `0 ${u(gap - STRIP_GAP - 4)} 0 ${u(-4)}` }}><ThingHeld thing={{ picture: ART.part(part("double_set")), name: "", text: "" }} size={(small(look) ? 18 : 30) * (look.k ?? 1)} /></span> : props.brings ? <Glyph name={thingGlyph("receiver")} style={{ width: u(z.f * DOES), height: u(z.f * DOES), marginRight: u(gap - STRIP_GAP) }} /> : null;
  return (
    <>
      <Strip h={z.h} f={z.f} cannot={props.cannot} pad={`0 ${u(props.cannot || all ? z.pad[0] : z.pad[1] + (energy === undefined ? 0 : THIN * z.part))} 0 ${u(z.pad[0])}`}>
        {flag}
        {does}
        {signed(look) ? !props.wins && <Glyph name="land" style={{ width: "1em", height: "1em" }} /> : LAND}
        {props.on}
        {energy !== undefined && <span style={{ display: "inline-flex", marginLeft: u(NEXT_TO - (look.bolt === true ? (THIN - BOLT) * z.part : 0) - STRIP_GAP) }}><PartTold part={energy} h={z.part} thing={props.thing} all={false} paper bolt={look.bolt === true} /></span>}
        {door !== null && (
          <span data-door={door.lots} {...(door.fits ? { "data-fits": "" } : {})} style={{ ...CHIP, gap: u(4), fontSize: u(z.part * 0.86), color: door.fits ? COSTS.ink : COSTS.grey, ...(door.fits ? { background: COSTS.hers } : {}) }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: u(4), ...(door.would ? { ...WOULD_LINE, ...(door.fits ? { backgroundImage: `linear-gradient(${COSTS.ink},${COSTS.ink})` } : {}) } : {}) }}>
              <Glyph name="shut" style={{ width: "1.1em", height: "1.1em" }} />
              {door.lots > 1 && door.lots}
            </span>
          </span>
        )}
        {mark !== undefined && shown && (
          <span {...asks} data-land-asks={mark.does} style={{ ...CHIP, gap: u(INKED.gap), color: COSTS.bone, fontSize: u(told.f), ...(tells ? { marginLeft: u(INKED.before - STRIP_GAP) } : {}), ...(stacked ? { flexDirection: "column", justifyContent: "center", alignSelf: "stretch", gap: 0, padding: `0 ${u(INKED.side)}`, lineHeight: 0.84 } : {}) }}>
            <Glyph name={mark.sign} style={{ width: u(told.sign), height: u(told.sign) }} />
            {!twice && <span style={mark.would ? WOULD_LINE : undefined}>{mark.n}</span>}
          </span>
        )}
        {[...parts].sort((a, b) => at(a) - at(b)).map((p) => (
          <span key={p.key} style={CHIP}><PartTold part={p} h={z.part} thing={props.thing} all={isAll(p, props.price.comes, row)} /></span>
        ))}
      </Strip>
      {!props.cannot && !all && (
        // It hangs out of the strip, and of a strip half hidden it is the half she needs.
        <span data-tip-clear="" style={{ display: "inline-flex", margin: `0 ${u(-z.out)} 0 ${u(-z.over)}` }}>
          <PriceTold of={props.end} block={props.block} comes={props.price.comes} h={z.price} f={z.priceF} star={props.star} would={props.price.would} paper bare={look.bare === true && !ends} />
        </span>
      )}
    </>
  );
}

/** What a landing on a place's thing does there: how many of them it hits, and what it gives them. */
export type ThingLands = { readonly hit: number; readonly gives: End["gives"] };
export const landsOn = (e: End): ThingLands => ({ hit: e.took.filter((t) => t.hp > 0 || t.falls).length, gives: e.gives });
/** That, as it stands on the strip and by the ring: how many go, or are hit, and as much of the line as they take where some of it is lost. `lit`: what would be, by the card looked at or the ride. */
export function ThingFace(props: { readonly thing: string; readonly n: N; readonly gives: { readonly n: N; readonly of: N } | null; readonly lit?: { readonly n: boolean; readonly gives: boolean }; readonly px: number }) {
  const { gives, lit } = props;
  return (
    <>
      <Glyph name={thingGlyph(props.thing)} style={{ width: "1em", height: "1em" }} />
      <span style={lit?.n === true ? WOULD_LINE : undefined}>×{figureOf(props.n)}</span>
      {gives !== null && (
        <span data-gives={`${gives.n}/${gives.of}`} style={{ ...CHIP, margin: `0 ${u(2)} 0 ${u(6)}`, fontSize: u(props.px), color: COSTS.bone }}>
          <span style={lit?.gives === true ? WOULD_LINE : undefined}>{gives.n === gives.of ? "" : `${figureOf(gives.n)}/`}{figureOf(gives.of)}</span>
        </span>
      )}
    </>
  );
}
/** Whether something of the line is lost on the thing: it gives each of them less than she made, and nothing goes on into anybody. */
const loses = (g: { readonly n: unknown; readonly of: unknown; readonly rest?: unknown }): boolean => g.n !== g.of && g.rest === undefined;

/** The landing on the place's own thing, about that: the same strip, and after the word what it is landed on, and how many of those go over or, of one that stands alone, how many of them it goes over. Its price ends before the first of them, on whom his number stands. */
export function ThingMark(props: { readonly end: End; readonly then?: EndNumbers | null | undefined; readonly at: Point; readonly look: LandLook; readonly on: string; readonly foeName: (uid: number) => string; readonly hp: number | null; readonly block: number; readonly price: Priced; readonly parts: readonly SeenPart[]; readonly thing: string; readonly taken: boolean; readonly onAsk: (on: boolean) => void }) {
  const { end: e, then, look, hp, onAsk } = props, z = sizes(look), { hit } = landsOn(e);
  // With the card looked at, what that would make of it.
  const now = e.gives, will = then == null || then.gives === UNSURE ? now : (then.gives ?? undefined);
  const tip = useTip({ title: useOver(props.on, e.took.length === 0 ? "nobody in front" : `${whole(e.deals ?? 0)}${now !== undefined && loses(now) ? ` of ${whole(now.of)}` : ""} on each of them`), line: landLine(e, props.foeName, null, hp), extra: paysOf(e) }, { page: "t:land" });
  return (
    <Asked onAsk={onAsk}>
      <ActionButton actionKey={e.key} tip={tip} attrs={{ "data-tip-clear": "", "data-own-touch": "", [TAP_WHOLE]: "", ...ENDS_THROUGH, "data-land": "thing" }} style={{ ...BARE, transform: `translateX(calc(-1 * max(60%, 100% - ${u(112)})))`, position: "absolute", left: props.at.x, top: `calc(${props.at.y}px - ${u(z.price / 2)})`, zIndex: OVER_CARD, pointerEvents: props.taken ? "none" : "auto" }}>
        <LandFace end={e} block={props.block} look={look} cannot={then === null} price={props.price} star={2} parts={props.parts} thing={props.thing} brings={false} goesOn={e.goesOn === true} wins={then == null || then.wins === UNSURE ? e.wins : then.wins} on={
          <span data-lands-on={props.thing} style={{ display: "inline-flex", alignItems: "center" }}>
            <ThingFace thing={props.thing} n={will?.pours ?? hit} gives={will !== undefined && loses(will) ? will : null} lit={{ n: will?.pours !== now?.pours, gives: will?.n !== now?.n || will?.of !== now?.of }} px={z.part * 0.86} />
          </span>
        } />
        {claimsOf(e).map((s, i) => (
          <Claim key={i} says={s} />
        ))}
      </ActionButton>
    </Asked>
  );
}

/** What ends the turn, told of when it is pointed at, held or gone to by the keys: all the numbers of the page are that end's then. */
export function Asked(props: { readonly onAsk: (on: boolean) => void; readonly children: ReactNode }) {
  const { onAsk } = props;
  // The button gone from under the pointer asks nothing.
  useEffect(() => () => onAsk(false), [onAsk]);
  return (
    <span {...pointing(() => onAsk(true), () => onAsk(false))} style={{ display: "contents" }}>
      {props.children}
    </span>
  );
}

/** How high "Skate with her" is on a desk. */
export const SKATE_H = 50;
/**
 * Skate with her (LN621, LN622): under Velvet's board at the Last Park while it is listed (she stands at 1, and the run has
 * earned it); it takes the place of the last hit and ends the run. A strip of ink with a violet end, in what the gods are
 * written in: no landing, and nothing of her health.
 */
export function SkateMark(props: { readonly end: End; readonly h?: number; readonly style?: CSSProperties }) {
  const h = props.h ?? SKATE_H, tip = useTip({ title: SKATE_WITH_HER, line: "Instead of the last hit. It ends the fight." });
  return (
    <ActionButton actionKey={props.end.key} tip={tip} control="skate" attrs={{ "data-skate": FIG.foe(props.end.foe ?? 0), "data-own-touch": "" }} style={{ display: "inline-flex", alignItems: "stretch", minWidth: 0, minHeight: 0, height: u(h), padding: 0, border: "none", borderRadius: 0, background: COSTS.ink, color: COSTS.gods, clipPath: "polygon(0 5%,99% 0,100% 95%,1% 100%)", fontFamily: "var(--font-display)", fontSize: u(h * 0.66), lineHeight: 1, letterSpacing: "0.02em", textTransform: "uppercase", whiteSpace: "nowrap", ...props.style }}>
      <span style={{ display: "flex", alignItems: "center", padding: `0 ${u(h * 0.26)}` }}>{SKATE_WITH_HER}</span>
      <span style={{ display: "flex", alignItems: "center", padding: `0 ${u(h * 0.16)}`, background: COSTS.gods, color: COSTS.ink }}><Glyph name="skate" style={{ width: "1.05em", height: "1.05em" }} /></span>
    </ActionButton>
  );
}

/** Where no landing reaches him yet, or none does (board-sign.tsx `noLanding`): the strip as faint as what takes no press, with why on it, and the words under the pointer. */
export function NoLanding(props: { readonly why: NoLand; readonly at: Point; readonly look: LandLook; /** As `LandMark`'s. */ readonly taken: boolean }) {
  const { signs, title, line } = props.why, z = sizes(props.look), tip = useTip({ title, line }, { focusable: false });
  return (
    <span {...tip} data-no-landing={signs[0]!.glyph} role="img" aria-label={`${title}. ${line}`.trim()} style={{ ...BARE, position: "absolute", left: props.at.x, top: props.at.y, zIndex: OVER_CARD, ...(props.taken ? { pointerEvents: "none" } : {}) }}>
      <Strip h={z.h} f={z.f} cannot pad={`0 ${u(z.pad[0])}`}>
        {signs.map((s) => (
          <span key={s.glyph} style={{ display: "inline-flex", alignItems: "center", gap: u(2) }}>
            <Glyph name={s.glyph} style={{ width: "1em", height: "1em" }} />
            {s.n}
          </span>
        ))}
      </Strip>
    </span>
  );
}

const lostWide = (says: string, f: number): number => says.length * 0.44 * f;
/** What his landing throws away, on his bar: as large as the numbers there, or a little smaller, and where it has no room the pointer says it. */
function LostOn(props: { readonly says: string; readonly f: number; readonly room: number }) {
  const f = Math.min(props.f, (props.f * props.room) / lostWide(props.says, props.f));
  return f < props.f * 0.68 ? null : <span data-lost="" style={{ fontSize: f, whiteSpace: "nowrap", textTransform: "uppercase", color: COSTS.times, textShadow: `0 1px 0 ${COSTS.under}, 0 0 3px ${COSTS.under}` }}>{props.says}</span>;
}
/**
 * That on his bar (costs.ts `Left`), in one language at rest and while an end is pointed at: what it takes is scraped off, and
 * who falls by it has his scraped to its end, with the sign of what takes him on it. (Decided 2026-12-24: at rest the one who
 * would fall had the reddest bar on the page.) `clear`: how much of its left end his Block's shield lies over: no number stands there.
 * Regression (a stranger's last fight, 2027-01-01): of 735 the shield had the 7, and it read as 35.
 */
export function Scrape(props: { readonly of: Left; readonly wide: number; readonly high: number; readonly f: number; readonly clear?: number }) {
  const { hp, max, leaves, falls, signs, up, would, lost } = props.of, { wide, high, clear = 0 } = props;
  if (leaves >= hp && !falls && up === null) return null;
  const share = (n: number): string => `${(100 * Math.max(0, Math.min(max, n))) / max}%`, out = leaves <= 0 || falls;
  const px = high * 0.92, line = would ? { borderBottom: `2px solid ${COSTS.bone}` } : {};
  // One beside another, and over it where the bar is too short for all of them.
  const step = Math.min(px * 1.1, (wide - px - 4) / Math.max(1, signs.length - 1)), drawn = signs.map((g, i) => <Glyph key={i} name={g} style={{ width: px, height: px, flex: "none", marginLeft: i === 0 ? 0 : step - px, filter: `drop-shadow(0 1px 0 ${COSTS.under}) drop-shadow(0 0 2px ${COSTS.under})` }} />);
  // The number stands in the red, unless what is left of that is too short for it.
  const signed = signs.length === 0 ? 0 : px + 3, says = String(leaves).length * props.f * 0.52 + signed, fits = (wide * leaves) / max - clear > says + 8;
  // After it then, and no further on than the bar's end: past that the next one's health begins.
  const after = Math.max(clear, Math.min((wide * leaves) / max + 3, wide - says - 6));
  // That he falls is the whole bar struck: where not both have room, what is lost stands there without the signs.
  const beside = wide - clear - px - (signs.length - 1) * step - 12, alone = lost !== undefined && up === null && lostWide(lost, props.f) > beside;
  return (
    <span aria-hidden="true" data-scrape={leaves} {...(falls ? { "data-falls": "" } : {})} data-signs={signs.join(" ")} style={{ position: "relative", width: wide, height: high, pointerEvents: "none", fontFamily: "var(--font-display)", fontSize: props.f, lineHeight: 1, color: COSTS.bone, whiteSpace: "nowrap", textShadow: `0 1px 0 ${COSTS.under}, 0 0 4px ${COSTS.under}` }}>
      <span style={{ position: "absolute", top: 0, bottom: 0, left: out ? 0 : share(leaves), width: out ? "100%" : `calc(${share(hp)} - ${share(leaves)})`, background: out ? `repeating-linear-gradient(112deg, ${COSTS.theirsDeep} 0 2px, transparent 2px 6px), ${COSTS.ink}` : `repeating-linear-gradient(112deg, ${COSTS.bone} 0 2px, transparent 2px 6px), ${COSTS.theirsDeep}` }} />
      {out ? (
        <span style={{ position: "absolute", inset: `0 0 0 ${clear}px`, display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}>
          {!alone && (
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4, ...line }}>
              <span style={{ display: "inline-flex" }}>{drawn}</span>
              {up}
            </span>
          )}
          {lost !== undefined && <LostOn says={lost} f={props.f} room={alone ? wide - clear - 8 : beside} />}
        </span>
      ) : (
        <span style={{ position: "absolute", top: 0, bottom: 0, display: "flex", alignItems: "center", gap: 3, ...(fits ? { right: `calc(100% - ${share(leaves)} + 4px)` } : { left: after, background: COSTS.theirsDeep, padding: "0 3px" }) }}>
          {drawn}
          <span style={line}>{leaves}</span>
        </span>
      )}
      {/* He stands it: his number is at the end of the red, and this at its beginning. */}
      {!out && lost !== undefined && fits && <span style={{ position: "absolute", top: 0, bottom: 0, left: clear + 5, display: "flex", alignItems: "center" }}><LostOn says={lost} f={props.f} room={(wide * leaves) / max - clear - says - 16} /></span>}
    </span>
  );
}
