// What stands round every page of a run (`RunBar`): her line down the left side (line.tsx, and phone-line.tsx on a phone), her
// health on her (plate.tsx) and what is said of her cards at the page's foot (deck.tsx, stays.tsx); and the words and the
// parts of it that more than one of those has. Each thing is a picture and at most a number, its words a tooltip (a tap's on
// a phone, LN4012), with its wiki page on its own anchor where the game has a term for it (LN2064a, LN2094). The catch is
// drawn on every page of a run, marked `data-value-of="gold"` (`screen.money-always-shown`, LN294). Keepsakes are shown as
// the things held, never as a count out of a set (LN2016).

import type { CSSProperties, ReactNode } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { DesignBox, Send, ViewProps } from "../../../packages/shell/src/game.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Point } from "../../../packages/shell/src/page.ts";
import { BarItem } from "../../../packages/shell/src/ui/RunBar.tsx";
import { TERM } from "../content/term-ids.ts";
import { WentNote } from "./deck.tsx";
import { DRAWERS, GANG_DRAWER } from "./drawers.ts";
import { useCarriedBack } from "./carried.ts";
import { useHoming } from "./homing.tsx";
import { lostOf } from "../skin/arms.ts";
import { friendsArt } from "../skin/line.ts";
import { Line } from "./line.tsx";
import { PhoneLine } from "./phone-line.tsx";
import type { PlateSize } from "./plate.tsx";
import { HerPlate, healthSaid } from "./plate.tsx";
import type { Model, Shape } from "./shape.tsx";
import { Stays } from "./stays.tsx";
import { ART, THING, keptZone, mechOf, pageObs } from "./shape.tsx";

/** One deed of the fight, as its bar says it (the fall's `deeds`). */
type DeedSaid = { readonly says: string; readonly pays: number; readonly now: boolean };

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
  gang: { label: DRAWERS.gang, tip: { title: "Gang page", line: "Who goes down with you and who stays home; in a fight, who is still to come." } },
  map: { label: DRAWERS.map, tip: { title: "The map", line: "Every stop down this slope, and the ways between them." } },
  keepsakes: { label: "Every keepsake", tip: { title: DRAWERS.keepsakes, line: "Every keepsake you hold, and what each does." } },
  kit: { title: "The kit" },
} as const;

/** The keepsakes that do nothing more this turn; none between fights. */
export const spentOf = (o: Observation): ReadonlySet<string> => new Set((o.screen.view === "encounter" ? (mechOf(o)?.fall.keepsakes ?? []) : []).flatMap((k) => (k.spent ? [k.relic] : [])));
/** A keepsake in the bar or its drawer, faint while it is spent: what it does in a hunt comes out of here. Those a phone's line has no room for are the drawer's button. */
export const Held = (props: { readonly kept: string; readonly spent: boolean; readonly children: ReactNode }) => (
  <span data-kept={props.kept} data-zone={keptZone(props.kept)} {...(props.spent ? { "data-spent": "" } : {})} style={{ display: "inline-flex", flex: "none", ...(props.spent ? { opacity: 0.35, filter: "grayscale(1)" } : {}) }}>{props.children}</span>
);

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
/** The kit the run carries: those who come with her, on their way down the line. Its tooltip names each, and it opens the kit's wiki page. */
export function Kit(props: { readonly line: string }) {
  const tip = useTip({ title: SAY.kit.title, line: props.line }, { page: THING.term("kit") });
  const phone = useForm() === "phone";
  const look: CSSProperties = { display: "inline-flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap", ...(phone ? { minHeight: PHONE.tap, minWidth: PHONE.tap } : {}) };
  return (
    <span {...tip} role="img" aria-label={props.line} data-kit="" style={look}>
      <span data-hangs="" aria-hidden="true"><span data-sways="" style={{ display: "block", ["--far" as string]: "3deg" }} dangerouslySetInnerHTML={{ __html: friendsArt }} /></span>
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

/** What the fight's deeds would pay as things stand, beside the catch it joins. */
export function Deeds(props: { readonly deeds: readonly DeedSaid[] }) {
  const say = SAY.deeds(props.deeds);
  const tip = useTip(say.tip, { page: THING.term(TERM.deeds) });
  return (
    <span {...tip} role="img" aria-label={say.label} data-region="deeds" style={{ display: "inline-flex", alignItems: "center", color: say.now > 0 ? "var(--game-glow)" : undefined, opacity: say.now > 0 ? 1 : 0.7 }}>
      +{say.now}
    </span>
  );
}

/** The way to the Gang page by its mark, among her piles in a hunt on a desk. */
export function GangItem(props: { readonly send: Send<Shape> }) {
  return (
    <span data-zone="deck" style={{ display: "inline-flex" }}>
      <BarItem glyph="gang" valueOf={undefined} label={SAY.gang.label} control="gang" onClick={() => props.send({ kind: "drawer", open: GANG_DRAWER })} tip={SAY.gang.tip} />
    </span>
  );
}

/** Every keepsake held, as itself, with its name and what it does: the keepsakes' drawer. */
export function KeepsakesDrawer(props: ViewProps<Shape>) {
  const o = pageObs(props.model);
  if (o === null) return null;
  const spent = spentOf(o);
  const kit = kitLine(o);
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
      {kit !== null && (
        <div className="row" style={{ gap: 10, alignItems: "center", flexWrap: "nowrap" }}>
          <Kit line={kit} />
          <span data-words="rules" className="small">{kit}</span>
        </div>
      )}
    </div>
  );
}

/**
 * What stands round a page of a run: her line down its left side, her health on her, and at its foot what is said of her
 * cards. On a phone her health hangs on the line, but in a hunt, where the water has it on her as on a desk.
 */
export function RunBar(props: { readonly m: Model; readonly box: DesignBox; readonly send: Send<Shape>; /** Her piles, which a phone's line has at its foot in a hunt. */ readonly piles?: ReactNode; /** Where the water ends on a page that has something under it. */ readonly foot?: number; /** Where her plate stands, under her as the page has her; null, on a page that has it on her itself. Else by her cards. */ readonly her?: (Point & { readonly size?: PlateSize }) | null | undefined }) {
  useHoming();
  useCarriedBack();
  const o = pageObs(props.m);
  if (o === null) return null;
  const { box, send, foot } = props;
  const { now, hp } = held(props.m, o);
  const on = { o, now, box, send, foot };
  return (
    <>
      <WentNote m={props.m} box={box} />
      <Stays m={props.m} box={box} />
      {box.form === "phone" ? <PhoneLine {...on} hp={hp} piles={props.piles} /> : <Line {...on} />}
      {box.form !== "phone" && o.screen.view !== "encounter" && props.her !== null && <HerPlate hp={hp} max={now.run.maxHp} at={props.her ?? box} size={props.her?.size} />}
    </>
  );
}
