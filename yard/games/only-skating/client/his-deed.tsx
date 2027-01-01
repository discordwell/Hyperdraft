// What the blow of one of the gods' daemons hangs on, beside that blow over his head (mechanics/line/daemons.ts): the kinds of her last
// turn for Seen It, an arm for each kind for Too Much, the boards of Told You So, what it takes to open Old Bellyful and what he has in
// there. Whatever goes by how he stands is on his body instead (table.tsx `deedMood`), and the finger of the Fine Print lies on her line.
// Every number is the one the rules go by, and with a card looked at it stands as that card would leave it.

import type { CSSProperties, ReactNode } from "react";
import { createContext, useContext } from "react";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { DOES, NAMES } from "../mechanics/debt/daemons.ts";
import type { DaemonKey } from "../mechanics/debt/daemons.ts";
import type { DeedView, Ended, Kind } from "../mechanics/types.ts";
import { KINDS } from "../mechanics/types.ts";
import { Deed, DeedSign, WOULD_LINE, deedWide, u } from "./cost.tsx";
import { UNSURE, wouldCome } from "./num.tsx";
import { FIG, kindGlyph } from "./shape.tsx";
import type { Maybe } from "./would.ts";

/** A number or a kind as the page's would-be numbers have it: known, or not (would.ts). */
type Known<T> = { readonly [K in keyof T]: Maybe<T[K]> };
/** What he goes by now, and with the card looked at. */
export type Hangs = { readonly now: DeedView; readonly then: Maybe<Known<DeedView>> | null };
/** What stands beside his blow; null where nothing does. */
export function hangsOn(deeds: readonly DeedView[], uid: number, then: Readonly<Record<string, Maybe<Known<DeedView>>>> | undefined): Hangs | null {
  const now = deeds.find((d) => d.uid === uid);
  return now === undefined || partsOf(now).length === 0 ? null : { now, then: then?.[String(uid)] ?? null };
}

/** How far to the left of his middle what he will do stands, as a share of his height: in the turn of the axe, which is over his head then. */
export const asideOf = (deeds: readonly DeedView[] | undefined, uid: number): number => (deeds?.find((d) => d.uid === uid)?.axe === true ? 0.58 : 0);

type Part = "seen" | "arms" | "boards" | "under" | "belly" | "times" | "off";
const partsOf = (d: DeedView): readonly Part[] => [
  ...(d.seen === undefined ? [] : ["seen" as const]), ...(d.held === undefined ? [] : ["arms" as const]), ...(d.boards === undefined ? [] : ["boards" as const]),
  ...(d.under === undefined ? [] : ["under" as const]), ...((d.belly ?? 0) > 0 ? ["belly" as const] : []), ...(d.times === undefined ? [] : ["times" as const]), ...((d.off ?? 0) > 0 ? ["off" as const] : []),
];

/** Of a deed's height: what is between two boards, a board's width, and how much smaller the boards of later turns are. */
const OF = { gap: 0.12, board: 1.5, later: 0.72 } as const;
/** How wide it all stands beside his blow, `h` px high, `gap` between two of them. */
export function hangsWide(hangs: Hangs | null | undefined, h: number, gap: number): number {
  if (hangs == null) return 0;
  const { now } = hangs, one = (p: Part): number => {
    switch (p) {
      case "seen":
      case "arms": return deedWide(h, KINDS.length, 0);
      case "boards": return h * (OF.board * (1 + (now.boards!.length - 1) * OF.later) + (now.boards!.length - 1) * OF.gap);
      case "under": return deedWide(h, 1, String(now.under).length);
      case "belly": return deedWide(h, 0, String(now.belly).length + 1);
      case "times": return deedWide(h, 1, 2);
      case "off": return deedWide(h, 0, String(now.off).length + 1);
    }
  };
  return partsOf(now).reduce((w, p) => w + gap + one(p), 0);
}

/** Struck through: done last turn, and no good this turn. */
const Struck = () => <span aria-hidden="true" style={{ position: "absolute", left: "-6%", right: "-6%", top: "46%", height: "13%", background: "var(--hot)", transform: "rotate(-24deg)", borderRadius: 2 }} />;
const SHADE = "drop-shadow(0 1px 1px rgba(0,0,0,.9))";
const row = (h: number): CSSProperties => ({ display: "inline-flex", alignItems: "center", gap: u(h * OF.gap), flex: "none", filter: SHADE });

/** All four kinds on one plate, since the bare ones over it are the trick that sends him home: how each stands, and how it would with the card looked at. */
function FourKinds(props: { readonly h: number; readonly of: (k: Kind) => "plain" | "struck" | "down" | "pays"; readonly then: ((k: Kind) => "plain" | "struck" | "down" | "pays" | null) | null }) {
  return (
    <Deed h={props.h}>
      {KINDS.map((k) => {
        const now = props.of(k), then = props.then?.(k) ?? now, is = then === now ? now : then, would = then !== now;
        return (
          <span key={k} data-kind={k} data-is={now} {...(would ? { "data-would": then } : {})} style={{ position: "relative", display: "inline-flex", opacity: is === "struck" ? 0.5 : is === "down" ? 0.4 : 1, transform: is === "down" ? "translateY(.24em) rotate(38deg)" : undefined, ...(is === "pays" ? { boxShadow: "0 .1em 0 var(--hot)" } : {}), ...(would ? wouldCome() : {}) }}>
            <DeedSign name={kindGlyph(k)} />
            {is === "struck" && <Struck />}
          </span>
        );
      })}
    </Deed>
  );
}

const WORD: Readonly<Record<Ended, string>> = { land: "LAND", ride: "RIDE" };
/** His three boards: this turn's as large as his other signs, the next two smaller behind it. */
const Boards = (props: { readonly h: number; readonly boards: readonly Ended[] }) => (
  <span style={row(props.h)}>
    {props.boards.map((b, i) => {
      const h = props.h * (i === 0 ? 1 : OF.later);
      return (
        <span key={i} data-board-says={b} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", width: u(h * OF.board), height: u(h * 0.84), background: "linear-gradient(#b08a55, #8a6637)", color: "#1b130a", border: `${u(1.5)} solid #2a1c0e`, borderRadius: u(2), rotate: `${[-2.5, 1.8, -1.2][i % 3]}deg`, fontFamily: "var(--font-display)", fontSize: u(h * 0.5), lineHeight: 1, letterSpacing: "0.02em", opacity: i === 0 ? 1 : 0.72 }}>{WORD[b]}</span>
      );
    })}
  </span>
);

/** Whether everything over him is one thing to touch, whose words hold these too. */
export const InOne = createContext(false);

/** All of it, beside his blow. */
export function HangsOn(props: { readonly hangs: Hangs; readonly h: number }) {
  const { hangs: { now, then: would }, h } = props, key = now.key as DaemonKey, whole = useContext(InOne);
  const tip = useTip({ title: NAMES[key].one, line: DOES[key] }, { focusable: false });
  const then = would === null || would === UNSURE ? null : would;
  const is = <K extends keyof DeedView>(k: K): { readonly n: Maybe<DeedView[K]>; readonly would: boolean } => (then === null || JSON.stringify(then[k]) === JSON.stringify(now[k]) ? { n: now[k], would: false } : { n: then[k]!, would: true });
  const number = (k: "under" | "belly" | "times" | "off", before = ""): ReactNode => { const { n, would: w } = is(k); return <span style={w ? WOULD_LINE : undefined}>{before}{n === UNSURE ? "?" : String(n)}</span>; };
  const fresh = is("fresh"), held = is("held");
  return (
    <span data-hangs={key} role="img" aria-label={DOES[key]} {...(whole ? {} : tip)} style={{ ...row(h), gap: u(h * OF.gap * 1.6), pointerEvents: "auto" }}>
      {partsOf(now).map((p) => {
        switch (p) {
          case "seen": return <FourKinds key={p} h={h} of={(k) => (now.seen!.includes(k) ? "struck" : now.fresh === true ? "pays" : "plain")} then={fresh.would ? (k) => (now.seen!.includes(k) ? "struck" : fresh.n === true ? "pays" : "plain") : null} />;
          case "arms": return <FourKinds key={p} h={h} of={(k) => (now.held!.includes(k) ? "down" : "plain")} then={held.would ? (k) => (held.n === UNSURE ? null : held.n!.includes(k) ? "down" : "plain") : null} />;
          case "boards": return <Boards key={p} h={h} boards={now.boards!} />;
          case "under": return <Deed key={p} h={h}><DeedSign name="land" />{number("under")}</Deed>;
          case "belly": return <Deed key={p} h={h} on="var(--hot)" rim="var(--on-hot)">{number("belly", "+")}</Deed>;
          case "times": return <Deed key={p} h={h}><DeedSign name="trick" />{number("times", "×")}</Deed>;
          case "off": return <Deed key={p} h={h}>{number("off", "−")}</Deed>;
        }
      })}
    </span>
  );
}

/** What goes into Old Bellyful is a number on him as what Block holds is, and no shield beside it: he has none. */
export const WholeMeals = (props: { readonly line: { readonly daemons: readonly DeedView[] } }) => {
  const his = props.line.daemons.filter((d) => d.under !== undefined).map((d) => `[data-fx-of="blocked"][data-fx-who="${FIG.foe(d.uid)}"] svg`);
  return his.length === 0 ? null : <style>{`${his.join(", ")} { display: none }`}</style>;
};
