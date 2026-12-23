// The run bar on every page of a run (packages/shell/src/ui/RunBar.tsx; T6's composed header, skin/ui.ts `header`):
// Maren's health, the catch, each keepsake held as itself, then the depth she is at, the Gang page and the map. Each
// item is a mark and at most a number or a name, its words a tooltip (a tap's on a phone, LN4012), with its wiki page
// on its own anchor where the game has a term for it (LN2064a, LN2094). The catch is drawn on every page of a run, marked
// `data-value-of="gold"` (`screen.money-always-shown`, LN294). Keepsakes are shown as the things held, never as a count
// out of a set (LN2016). The fight page draws this bar too (fight.tsx), so the bar is the same on every page.

import type { CSSProperties, ReactNode } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { DesignBox, Send, ViewProps } from "../../../packages/shell/src/game.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Point } from "../../../packages/shell/src/page.ts";
import { BarItem, PROGRESS_H, RunBar as ShellBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { game } from "../content/index.ts";
import { TERM } from "../content/term-ids.ts";
import type { Dress } from "./dress.tsx";
import { WentNote } from "./deck.tsx";
import { DRESS } from "./dress.tsx";
import { GANG_DRAWER } from "./gang.tsx";
import { useCarriedBack } from "./carried.ts";
import { useHoming } from "./homing.tsx";
import { lostOf } from "../skin/arms.ts";
import { Line } from "./line.tsx";
import type { PlateSize } from "./plate.tsx";
import { HerPlate, healthSaid } from "./plate.tsx";
import type { GlyphName, Model, Shape } from "./shape.tsx";
import { Stays } from "./stays.tsx";
import { ART, THING, VALUE, keptZone, mechOf, pageObs } from "./shape.tsx";

/** The map's drawer, by name (views.tsx `drawers`); the Gang page's is gang.tsx's `GANG_DRAWER`. */
export const MAP_DRAWER = "map";
/** The keepsakes' drawer, by name (views.tsx `drawers`): every keepsake held, where a phone's bar has no room for them all. */
export const KEEPSAKE_DRAWER = "keepsakes";

/**
 * The room a phone's bar keeps for everything but the keepsakes, in px: health and the catch with their numbers, the
 * depth's mark, the Gang page, the map, the settings, a variant's mark, and the bar's gaps and edges; and the kit's mark
 * where the run carries one. An estimate from the parts' least sizes (a tap's side) and their widest numbers; it is not
 * measured in a browser.
 */
const BAR_REST = { all: 500, kit: PHONE.tap + 14 } as const;
/** A keepsake's room on it: a tap's room round its picture, and the gap after it. */
const KEEPSAKE_ROOM = PHONE.tap + 4;

/** How wide MATH is in a phone's bar. */
export const PHONE_MATH = 56;

/**
 * The room a phone's fight gives its piles and the hand's limit in the bar's middle (fight.tsx; the slice's fixer,
 * 2026-12-20: in the rail each was under a tap): four marks of a tap each, MATH, their gaps, and the middle's own gaps.
 */
export const PILES_ROOM = 4 * (PHONE.tap + 4) + 28 + PHONE_MATH + 4;

/** One deed of the fight, as its bar says it (the fall's `deeds`). */
type DeedSaid = { readonly says: string; readonly pays: number; readonly now: boolean };
/** How wide the deeds' catch is in a phone's bar. */
const DEEDS_ROOM = PHONE.tap;

/** The floor's own mark beside them (fight.tsx `floorMarks`): the kit's pieces that wait. */
const floorRoom = (o: Observation): number => {
  const fall = mechOf(o)?.fall;
  return fall === undefined ? 0 : fall.kitWaiting.length > 0 ? PHONE.tap + 4 : 0;
};

/** How many keepsakes a phone's bar draws as themselves beside the rest of it; the rest are in their drawer. The line on a desk has them all (line.tsx). */
export function keepsakesFit(box: DesignBox, o: Observation | null = null): number {
  const piles = o !== null && o.screen.view === "encounter" ? PILES_ROOM + floorRoom(o) + ((mechOf(o)?.fall.deeds.length ?? 0) > 0 ? DEEDS_ROOM + 4 : 0) : 0;
  const rest = BAR_REST.all + piles + (o !== null && kitLine(o) !== null ? BAR_REST.kit : 0);
  return Math.max(1, Math.floor((box.size.w - rest) / KEEPSAKE_ROOM));
}

/** What the bar takes off the top of a page of this box, with the dress's progress line under it where the dress has one: nothing on a desk, where the water goes to the top edge and the line hangs in it (line.tsx). */
export function barHeight(box: DesignBox, o: Observation | null, dress: Dress | null = DRESS): number {
  if (box.form !== "phone") return 0;
  return PHONE.bar + (dress !== null && o !== null && dress.bar(o).progress !== undefined ? PROGRESS_H : 0);
}

/**
 * The words the bar and the run's pages say (WORDS.md: what a person would say then), in one place here; the words
 * unit's table may take them over. A word the screen already shows is not said again at rest (L60).
 */
export const SAY = {
  health: healthSaid,
  // A bar item's page is the term its tip's title names (the shell's BarItem takes no page; Tip.tsx `pageOfOpen`), so
  // each title is its term's name: "Catch 60" is the catch's page, "Gang page" the gang's (T7 r2's lookers: neither had
  // a way to the wiki).
  catch: (n: number) => ({ label: `Catch ${n}`, tip: { title: `Catch ${n}`, line: "Fights pay it, and the cleaners take it." } }),
  // The fight's deeds: what they pay as things stand, and each with whether it holds (the player of 2026-12-22: the catch
  // came at the end with no cause given).
  deeds: (deeds: readonly DeedSaid[]) => {
    const now = deeds.reduce((n, d) => n + (d.now ? d.pays : 0), 0);
    const each = deeds.map((d) => `${d.says} (${d.now ? "so now" : "not now"})`).join("; ");
    return { now, label: `Deeds: ${now} catch more`, tip: { title: "Deeds", line: `Win with things as they stand and you get ${now} catch more. As you win, ${deeds.length === 1 ? "this pays" : "each of these pays"} ${deeds[0]?.pays ?? 0}: ${each}.` } };
  },
  depth: (name: string, act: number, acts: number) => ({ label: name, tip: { title: name, line: `Depth ${act} of ${acts} on the way down.` } }),
  gang: { label: "The Gang", tip: { title: "Gang page", line: "Who goes down with you and who stays home; in a fight, who is still to come." } },
  map: { label: "Map", tip: { title: "The map", line: "Every stop down this slope, and the ways between them." } },
  keepsakes: { label: "Every keepsake", tip: { title: "Keepsakes", line: "Every keepsake you hold, and what each does." } },
  kit: { word: "Kit", title: "The kit" },
} as const;

/**
 * The marks the bar draws (shape.tsx GLYPHS), one a thing. An item that is no value passes `valueOf={undefined}`: the
 * shell's BarItem names a prop `valueOf`, which TypeScript otherwise reads from Object's own.
 */
const MARK = { health: "health", catch: "catch", depth: "depth", gang: "gang", map: "map", keepsake: "keepsake" } as const satisfies Readonly<Record<string, GlyphName>>;

/** The act's depth as the story names it ("The Blue"), from the content's acts. */
export function depthName(act: number): string {
  return game.content.acts.find((a) => a.act === act)?.name ?? `Act ${act}`;
}

/** The keepsakes that do nothing more this turn; none between fights. */
export const spentOf = (o: Observation): ReadonlySet<string> => new Set((o.screen.view === "encounter" ? (mechOf(o)?.fall.keepsakes ?? []) : []).flatMap((k) => (k.spent ? [k.relic] : [])));
/** A keepsake in the bar or its drawer, faint while it is spent: what it does in a hunt comes out of here. Those a phone's bar has no room for are the drawer's button. */
const Held = (props: { readonly kept: string; readonly spent: boolean; readonly children: ReactNode }) => (
  <span data-kept={props.kept} data-zone={keptZone(props.kept)} {...(props.spent ? { "data-spent": "" } : {})} style={{ display: "inline-flex", flex: "none", ...(props.spent ? { opacity: 0.35, filter: "grayscale(1)" } : {}) }}>{props.children}</span>
);

/**
 * Each keepsake the run holds, as itself: its picture, saying its name and what it does when pointed at or tapped. The
 * first `upTo` of them where room is short (the rest are in the keepsakes' drawer). One that does nothing more this turn
 * is faint. Regression (one of four players at a whole run, 2026-12-23): she planned a strike on a Bill Chip already used.
 */
export function Keepsakes(props: { readonly o: Observation; readonly size?: number; readonly upTo?: number }) {
  // On a phone each is tapped in a tap's room round its picture, so the gap keeps those rooms apart (at 4 px a finger
  // found 28 px of each, LN4011; the slice's fixer, 2026-12-20).
  const phone = useForm() === "phone";
  if (props.o.run.relics.length === 0) return null;
  const spent = spentOf(props.o);
  return (
    <span data-region="relics" className="row" style={{ gap: phone ? Math.max(4, PHONE.tap - (props.size ?? 24)) : 4, alignItems: "center", flexWrap: "nowrap" }}>
      {props.o.run.relics.slice(0, props.upTo).map((r) => (
        <Held key={r.relic} kept={r.relic} spent={spent.has(r.relic)}>
          <ThingHeld thing={{ picture: ART.relic(r.relic), name: r.name, text: r.text }} {...(props.size === undefined ? {} : { size: props.size })} />
        </Held>
      ))}
    </span>
  );
}

/**
 * Who comes to the whale, each by name (core `RunView.carried`, the fall's `fallCarried`: the things held, never a count
 * out of the set, LN2016), or null with no kit.
 */
export function kitLine(o: Observation): string | null {
  const line = (o.run.carried ?? []).join(" ");
  return line === "" ? null : line;
}

/** Which of the things on the line the kit is. */
export const KIT_MARK = "kit";
/**
 * The kit the run carries: its word, whose tooltip names every piece, opening the kit's wiki page. A word and not a
 * mark: GLYPHS has none of its own, and another thing's mark would be one mark for two things (LN2088).
 */
export function Kit(props: { readonly line: string }) {
  const tip = useTip({ title: SAY.kit.title, line: props.line }, { page: THING.term("kit") });
  const phone = useForm() === "phone";
  const look: CSSProperties = { display: "inline-flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap", ...(phone ? { minHeight: PHONE.tap, minWidth: PHONE.tap } : {}) };
  return (
    <span {...tip} role="img" aria-label={props.line} style={look}>
      {SAY.kit.word}
    </span>
  );
}

/** Maren's health as the page presents it: the folded view's while a step plays, else the observation's. */
export const healthOf = (m: Pick<Model, "view">, o: Observation): number => m.view?.hp ?? o.run.hp;
/** How much of her eight arms that leaves without strength, in tenths of one: she is drawn so on every page of a run. `heals`: what she is about to have back. */
export function lostNow(m: Pick<Model, "obs" | "shown" | "view">, heals = 0): number {
  const o = pageObs(m);
  return o === null ? 0 : Math.round(10 * lostOf(healthOf(m, o) + heals, o.run.maxHp)) / 10;
}

/** What she holds and her health, as the frame of a page says them. Between two hunts what she holds is there at once, and is seen to get there (homing.tsx); a hunt's own step is told as it goes. */
export function held({ obs, view }: Pick<Model, "obs" | "view">, o: Observation): { readonly now: Observation; readonly hp: number } {
  return obs !== null && o.screen.view !== "encounter" && obs.screen.view !== "encounter" ? { now: obs, hp: obs.run.hp } : { now: o, hp: healthOf({ view }, o) };
}

export function Health(props: { readonly hp: number; readonly max: number }) {
  const say = SAY.health(props.hp, props.max);
  // A life total is an arm's curl and one number (2026-12-23): only a creature is written 2/3. The most is in its words.
  return <BarItem glyph={MARK.health} n={props.hp} valueOf={VALUE.hp} label={say.label} tip={say.tip} />;
}

export function Catch(props: { readonly n: number }) {
  const say = SAY.catch(props.n);
  return (
    <BarItem glyph={MARK.catch} n={props.n} valueOf={VALUE.gold} label={say.label} tip={say.tip} />
  );
}

/** What the fight's deeds would pay as things stand, beside the catch it joins. */
export function Deeds(props: { readonly deeds: readonly DeedSaid[] }) {
  const say = SAY.deeds(props.deeds);
  const tip = useTip(say.tip, { page: THING.term(TERM.deeds) });
  const phone = useForm() === "phone";
  return (
    <span {...tip} role="img" aria-label={say.label} data-region="deeds" style={{ display: "inline-flex", alignItems: "center", color: say.now > 0 ? "var(--game-glow)" : undefined, opacity: say.now > 0 ? 1 : 0.7, ...(phone ? { minHeight: PHONE.tap, minWidth: DEEDS_ROOM, justifyContent: "center" } : {}) }}>
      +{say.now}
    </span>
  );
}

/** The depth the run is at, by its name, or by its mark alone (`named` false: a phone's bar), its name in its tooltip. */
export function DepthItem(props: { readonly act: number; readonly named?: boolean }) {
  const say = SAY.depth(depthName(props.act), props.act, game.content.acts.length);
  return <BarItem glyph={MARK.depth} n={props.named === false ? undefined : say.label} valueOf={undefined} label={say.label} tip={say.tip} />;
}

/** The way to the Gang page by its mark: on a phone's bar, and among her piles in a hunt on a desk. */
export function GangItem(props: { readonly send: Send<Shape> }) {
  return (
    <span data-zone="deck" style={{ display: "inline-flex", alignSelf: useForm() === "phone" ? "stretch" : undefined }}>
      <BarItem glyph={MARK.gang} valueOf={undefined} label={SAY.gang.label} control="gang" onClick={() => props.send({ kind: "drawer", open: GANG_DRAWER })} tip={SAY.gang.tip} />
    </span>
  );
}

/** Every keepsake held, as itself, with its name and what it does: the keepsakes' drawer. */
export function KeepsakesDrawer(props: ViewProps<Shape>) {
  const o = pageObs(props.model);
  if (o === null) return null;
  const spent = spentOf(o);
  return (
    // Its edge keeps a phone's tap room round each picture inside the drawer, which cuts what passes it (38 of 44 px).
    <div data-region="keepsakes" className="col" style={{ gap: 12, padding: 6 }}>
      {o.run.relics.map((r) => (
        <div key={r.relic} className="row" style={{ gap: 10, alignItems: "flex-start", flexWrap: "nowrap" }}>
          <Held kept={r.relic} spent={spent.has(r.relic)}>
            <ThingHeld thing={{ picture: ART.relic(r.relic), name: r.name, text: r.text }} size={32} />
          </Held>
          <div className="col" style={{ gap: 2, minWidth: 0 }}>
            <span className="display">{r.name}</span>
            <span data-words="rules" className="small">
              {r.text}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * The run bar: health, the catch and the keepsakes at its left; the depth, the Gang page and the map at its right; the
 * shell's settings last. Dressed as `dress` says (dress.tsx), the game's own dress by default.
 */
export function RunBar(props: { readonly m: Model; readonly box: DesignBox; readonly send: Send<Shape>; readonly dress?: Dress | null; readonly middle?: ReactNode; /** Where the water ends on a page that has something under it. */ readonly foot?: number; /** Where her plate stands, under her as the page has her; null, on a page that has it on her itself. Else by her cards. */ readonly her?: (Point & { readonly size?: PlateSize }) | null | undefined }) {
  useHoming();
  useCarriedBack();
  const o = pageObs(props.m);
  if (o === null) return null;
  const dress = props.dress === undefined ? DRESS : props.dress;
  const { now, hp } = held(props.m, o);
  if (props.box.form !== "phone")
    return (
      <>
        <WentNote m={props.m} box={props.box} />
        <Stays m={props.m} box={props.box} />
        <Line o={o} now={now} box={props.box} send={props.send} foot={props.foot} />
        {o.screen.view !== "encounter" && props.her !== null && <HerPlate hp={hp} max={now.run.maxHp} at={props.her ?? props.box} size={props.her?.size} />}
      </>
    );
  const fit = keepsakesFit(props.box, now);
  const all = now.run.relics.length <= fit;
  const kit = kitLine(o);
  const deeds = o.screen.view === "encounter" ? (mechOf(o)?.fall.deeds ?? []) : [];
  const h = barHeight(props.box, o, dress);
  return (
    <>
    <WentNote m={props.m} box={props.box} />
    <Stays m={props.m} box={props.box} />
    <ShellBar
      style={{ position: "absolute", left: 0, top: 0, right: 0, height: h }}
      {...(dress === null ? {} : { dress: dress.bar(o), middle: dress.middle?.(o) })}
      {...(props.middle === undefined ? {} : { middle: props.middle })}
      left={
        <>
          <Health hp={hp} max={now.run.maxHp} />
          <Catch n={now.run.gold} />
          {deeds.length > 0 && <Deeds deeds={deeds} />}
          <Keepsakes o={now} upTo={all ? now.run.relics.length : fit - 1} />
          {!all && now.run.relics.slice(fit - 1).reduce<ReactNode>((it, r) => <Held kept={r.relic} spent={false}>{it}</Held>, <BarItem glyph={MARK.keepsake} valueOf={undefined} label={SAY.keepsakes.label} control="keepsakes" onClick={() => props.send({ kind: "drawer", open: KEEPSAKE_DRAWER })} tip={SAY.keepsakes.tip} />)}
          {kit !== null && <Kit line={kit} />}
        </>
      }
      right={
        <>
          <DepthItem act={o.run.act} named={props.box.form !== "phone"} />
          <GangItem send={props.send} />
          {o.run.map !== undefined && <BarItem glyph={MARK.map} valueOf={undefined} label={SAY.map.label} control="map" onClick={() => props.send({ kind: "drawer", open: MAP_DRAWER })} tip={SAY.map.tip} />}
        </>
      }
      variant={o.run.tuning?.name ?? null}
    />
    </>
  );
}
