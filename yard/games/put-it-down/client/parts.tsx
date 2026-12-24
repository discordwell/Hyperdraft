// What the pages share: a card's and a thing's face, the run bar, the page on the piano's front (front.tsx), and what stands or lies on it.

import { type ComponentProps, type ReactNode, useEffect, useState } from "react";
import { useDesignBox, useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { ActionKey, CardFace, ObsOf, ViewProps } from "../../../packages/shell/src/game.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { Thing } from "../../../packages/shell/src/ui/Offer.tsx";
import { ThingHeld, thingPage } from "../../../packages/shell/src/ui/Offer.tsx";
import { BarItem, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { MORNING, TURN_MINUTES, book } from "../content/index.ts";
import { LIP, floorOf, leftOn, minutes, tillNoon } from "../content/says.ts";
import { WAY, rungs, words } from "../content/words.ts";
import type { Ev } from "../fight/beam.ts";
import { GROUPS, KINDS } from "../fight/foes.ts";
import { PRESS } from "../fight/times.ts";
import { Grand } from "./building.tsx";
import type { Shape } from "./engine.ts";
import { engine } from "./engine.ts";
import { Front, type Item, cutOf } from "./front.tsx";
import { Key } from "./key.tsx";
import { PHONE_BAR } from "./phone.ts";
import { HUE, INK } from "./skin.tsx";

export type Props = ViewProps<Shape>;
export const BAR_H = 36;
export const key = (k: string): ActionKey => k as ActionKey;

/** The shell's parts tell cards apart by a number; the run's are "c12". */
export { uidOf } from "./engine.ts";


export function faceOf(id: string, level: number, uid = 0): CardFace {
  const c = words.card(id, level);
  const kind = c.cost === null ? "burden" : c.aims === "foe" ? "strike" : c.aims === "place" ? "move" : "trick";
  return { uid, id, tier: level, title: c.name, text: c.text, kind, rarity: c.rarity === "curse" ? "special" : c.rarity, art: `card/${id}`, glyph: null, cost: c.cost, upgraded: level > 0 };
}
export const thingOf = (id: string): Thing => ({ picture: `relic/${id}`, name: words.name(id), text: words.artifactWords(id) });

/** The floor the two stand on. */
export const floorNow = (o: ObsOf<Shape>): number => floorOf(o.act, o.chart.stops.find((s) => s.id === o.chart.at)?.row ?? 0);

/** A piano that an earlier run left in the house, with what is said of it. */
export type Left = { readonly floor: number; readonly run: number; readonly says: string };
/** Whose it is now: the first of the people it was lost to. */
const whose = (group: string): string => ((name) => (name === undefined ? "somebody" : `${name.charAt(0).toLowerCase()}${name.slice(1)}`))(KINDS[GROUPS[group]?.foes[0] ?? ""]?.name);
/** The pianos of the last few runs that were lost, the newest first (engine.ts `Profile`). */
export function useLeft(): readonly Left[] {
  const { runs, stays } = engine.profiles.parse(useStore().currentSession()?.profile);
  return stays.map((s) => ({ floor: s.floor, run: s.run, says: leftOn(s.floor, whose(s.group), runs + 1 - s.run) }));
}

/** What a thing takes of the morning; `plus`, what it gives back; `left`, how much there is; `pressed`: it stands on a key, whose tap is the key's, and a finger held on it says what it is. */
export function Minutes(props: { readonly n: number; readonly size?: number; readonly plus?: true; readonly left?: true; readonly pressed?: true }) {
  const tip = useTip(props.left === true ? { title: tillNoon(props.n), line: `Doors and rests take minutes, and so does every turn of a fight, ${TURN_MINUTES} of them. After noon people are home, and each floor has one more of them.` } : { title: minutes(props.n), line: props.plus === true ? "Back on the morning." : "Off the morning. After noon each floor has one more of them."  }, props.pressed === true ? { acts: true } : {});
  return <span {...tip} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap", fontSize: props.size ?? "var(--fs-lg)" }}><Glyph name="gold" size={Math.max(20, Number(props.size ?? 0))} />{props.plus === true ? "+" : ""}{props.n}</span>;
}
/** The time by the clock when so many minutes of the morning are left. */
export const clock = (left: number): string => ((at) => `${Math.floor(at / 60)}:${String(at % 60).padStart(2, "0")}`)(7 * 60 + MORNING - left);

/** How high it is on this form of the page. */
export const useBar = (): number => (useForm() === "phone" ? PHONE_BAR : BAR_H);

/** How many rungs are whole, as it is seen: a rung that breaks in the moment that plays is counted until it bursts (../fight/times.ts). */
export function useWhole(health: number, ev: Ev | null): number {
  const pace = speedFactor[useSnap().shell.settings.speed], { replayer } = useStore();
  const [seen, setSeen] = useState(health);
  useEffect(() => {
    if (ev?.t !== "weigh" || health >= seen) return setSeen(health);
    const t = setTimeout(() => setSeen(health), (PRESS.first * pace) / (replayer.progress()?.rate ?? 1));
    return () => clearTimeout(t);
  }, [health, ev]);
  return ev?.t === "weigh" ? Math.max(seen, health) : health;
}

/** `clear`: on a phone it lies over the painted landing, whose people come up before it. */
export function Bar(props: Props & { readonly clear?: boolean }) {
  const { obs: o, view: v } = props.model, phone = useForm() === "phone";
  const whole = useWhole(v?.health ?? 0, v?.moment?.ev ?? null);
  if (o === null || v === null) return null;
  const open = (drawer: string) => () => props.send({ kind: "drawer", open: drawer });
  return (
    <RunBar
      // Its letters are the shell's size for a page as low as a laptop's, which is a little under what is read here at a glance.
      style={{ position: "absolute", left: 0, top: 0, right: 0, height: BAR_H, /* Over the painted landing too, which fills the fight's page. */ zIndex: 7, fontSize: 17, ["--fs-md" as string]: "17px", ...(phone ? { height: PHONE_BAR, ...(props.clear === true ? { zIndex: 1, borderBottom: "none", background: "linear-gradient(180deg, rgb(23 22 27 / .9) 0, rgb(23 22 27 / .72) 55%, transparent 100%)" } : {}) } : {}) }}
      left={
        <>
          <BarItem glyph="health" n={`${whole}/${v.healthMax}`} valueOf="health" label={`Rungs: ${v.health} of ${v.healthMax}`} tip={{ title: `${v.health} of ${rungs(v.healthMax)}`, line: "How high both ends can still be lifted. A weight that nobody holds breaks one." }} />
          <BarItem glyph="gold" n={clock(v.gold)} valueOf={undefined} label={`${clock(v.gold)}, ${v.gold} minutes till noon`} tip={{ title: `${v.gold} minutes till noon`, line: `Each turn of a fight takes ${TURN_MINUTES}. At noon people come home, and every floor has one more of them.` }} />
          {/* A cut-out is seen whole in its ring; the shell fills the ring with the middle of it. */}
          <style>{`[data-held] img { object-fit: contain !important; box-sizing: border-box; padding: 3px; }${phone ? ' [data-region="run-bar"] button { background: transparent; }' : ""}`}</style>
          {o.artifacts.map((a) => <ThingHeld key={a.id} thing={thingOf(a.id)} size={28} />)}
        </>
      }
      right={
        <>
          <BarItem glyph="deck" n={o.deck.length} valueOf="deck" label={`Deck ${o.deck.length}`} control="deck" onClick={open("deck")} tip={{ title: `Your deck, ${o.deck.length} keys`, line: "Every key you have. D opens and shuts it." }} />
          <BarItem glyph="map" valueOf={undefined} label="Map" control="map" onClick={open("map")} tip={{ title: WAY.name, line: "Every stop, and the ways between them. M opens and shuts it." }} />
        </>
      }
    />
  );
}

/** A page of the run: the front of the piano under the bar, what can be done on its keys, and UNDO at the end of its board. */
export function Page(props: Props & Omit<ComponentProps<typeof Front>, "size" | "corner"> & { readonly at: string; readonly bare?: boolean }) {
  const { at, bare, box, model, send: _send, ...front } = props;
  const phone = useForm() === "phone", cut = cutOf(box.size.h, phone, front.keys);
  // It was lost on this floor once, and stands there yet.
  const stood = useLeft().find((x) => bare !== true && model.obs !== null && x.floor === floorNow(model.obs));
  return (
    <div data-region={at} style={{ position: "absolute", inset: 0, overflow: "hidden", background: INK.lacquer, color: INK.ivory }}>
      <Front {...front} size={box.size} {...(bare === true ? {} : { bar: phone ? PHONE_BAR : BAR_H, corner: <UndoButton style={phone ? { width: 56, height: 44, minWidth: 0, padding: 0, fontSize: 11 } : { width: 64, height: 56, fontSize: 16 }} /> })} />
      {stood !== undefined && <div data-stayed="" style={{ position: "absolute", left: phone ? 10 : 24, bottom: cut.keys + cut.board, display: "flex", alignItems: "flex-end", gap: phone ? 6 : 10 }}><Grand w={phone ? 70 : 150} /><span style={{ maxWidth: phone ? 130 : 190, marginBottom: phone ? 4 : 14, padding: phone ? "2px 7px" : "6px 12px", borderRadius: 6, background: INK.ivory, color: INK.lacquer, fontSize: phone ? 12 : 18, lineHeight: 1.25 }}>{stood.says}</span></div>}
      {bare !== true && <Bar {...props} />}
    </div>
  );
}

/** `pale`: it lies behind a page of cards. */
export const Behind = (props: { readonly picture: string; readonly w: number; readonly h: number; readonly pale?: boolean }) => (
  <div aria-hidden="true" style={{ position: "absolute", inset: 0, opacity: props.pale === true ? 0.55 : 1 }}><Art artKey={props.picture} w={props.w} h={props.h} /></div>
);

const HALF = book.shop?.price.sale ?? 1;
/** What a thing or a card takes, on the front edge of its key; the one that takes half says what it took before. `late`: there is no time left for it. */
export const Price = (props: { readonly n: number; readonly sale?: boolean; readonly late?: boolean }) => (
  <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--pid-price, 20px)", lineHeight: 1, color: INK.lacquer, whiteSpace: "nowrap" }}><Glyph name="gold" size={useForm() === "phone" ? 14 : 20} />{props.sale === true && <s style={{ opacity: 0.6, fontWeight: 400 }}>{Math.round(props.n / HALF)}</s>}{props.n}{props.late === true ? `, ${LIP.late}` : ""}</span>
);

/** A card among the keys: as wide as two of them and risen over them. */
export const cardKey = (p: { readonly at: string; readonly id: string; readonly level: number; readonly uid: number; readonly zone: string; readonly says?: ReactNode; readonly shut?: string | undefined; readonly gone?: boolean }): Item => ({
  id: p.at, span: 2, gone: p.gone === true, down: p.shut !== undefined,
  card: ({ w, h }, front) => <Key face={faceOf(p.id, p.level, p.uid)} w={w} h={h} zone={p.zone} playable={p.shut === undefined} front={{ h: front, says: p.says }} tips />,
  button: (on, held) => <ActionButton key={p.at} actionKey={p.at} reason={p.shut} {...on}>{held}</ActionButton>,
});

/** Whose end a thing weighs on, by what it says of itself. */
const weighsOn = (line: string): string | undefined => (/weighs/.test(line) ? HUE[line.startsWith("His") ? 0 : 1] : undefined);
/** What a thing does, a line for each: what it helps, and with a weight before it what it weighs. */
const Does = (props: { readonly text: string; readonly size: number }) => (
  <span data-words="rules" style={{ display: "flex", flexDirection: "column", gap: props.size < 15 ? 0 : 4, fontSize: props.size, lineHeight: props.size < 15 ? 1.15 : 1.25 }}>
    {props.text.split(/(?<=\.)\s+/).map((line) => ((ink) => <span key={line} style={ink === undefined ? undefined : { color: ink, fontWeight: 600 }}>{ink !== undefined && <Glyph name="down" size={props.size - 2} />} <RulesText text={line} size={props.size} tips /></span>)(weighsOn(line)))}
  </span>
);

/** Something that stands on the piano, along the upper edge of its board, with a paper beside it that says what it is. `at`: what taking it up sends; absent, it is up there already. */
export function Standing(props: { readonly id: string; readonly h: number; readonly at?: string; readonly shut?: string | undefined; readonly says?: ReactNode; readonly gone?: boolean }) {
  const thing = thingOf(props.id), phone = useForm() === "phone";
  const large = props.h > 240;
  const tip = useTip({ title: thing.name, line: thing.text }, { page: thingPage(thing) });
  const held = (
    <span style={{ display: "flex", alignItems: "flex-end", gap: phone ? 6 : 12 }}>
      <span aria-hidden="true" style={{ width: props.h, height: props.h, flex: "none" }}><Art artKey={thing.picture} w={props.h} h={props.h} fit="contain" style={{ objectPosition: "50% 100%" }} /></span>
      <span style={{ boxSizing: "border-box", width: phone ? (props.h > 62 ? 290 : 236) : large ? 380 : 300, marginBottom: phone ? 5 : 18, padding: phone ? "3px 9px 5px" : large ? "18px 22px 20px" : "12px 16px 14px", display: "flex", flexDirection: "column", gap: phone ? 1 : 6, textAlign: "left", whiteSpace: "normal", background: INK.ivory, color: INK.lacquer, borderRadius: 4, boxShadow: "0 6px 14px rgb(0 0 0 / 0.35)" }}>
        <span className="display" style={{ fontSize: phone ? 15 : large ? 34 : 26, lineHeight: 1.05, textTransform: "uppercase", ...(phone ? { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 } : {}) }}>{thing.name}{phone && props.says}</span>
        <Does text={thing.text} size={phone ? 13 : large ? 23 : 19} />
        {!phone && props.says}
      </span>
    </span>
  );
  // What was taken leaves its place empty, and nothing beside it moves.
  if (props.gone === true) return <span aria-hidden="true" style={{ visibility: "hidden" }}>{held}</span>;
  if (props.at === undefined) return <span className="pid-stands" data-held={thing.picture}>{held}</span>;
  return <span data-offer={thing.picture} style={{ display: "flex" }}><ActionButton actionKey={props.at} reason={props.shut} tip={props.shut === undefined ? tip : undefined} className="pid-stands">{held}</ActionButton></span>;
}

/** Of a list: one key for all that are like it, and how many they are on its front edge. */
export const Copies = (props: { readonly n: number; readonly children: ReactNode }) => (
  <span data-copies={props.n} style={{ position: "relative", display: "inline-flex" }}>
    {props.children}
    {props.n > 1 && <b className="display" style={{ position: "absolute", right: 5, bottom: 5, padding: "0 8px", borderRadius: 6, background: INK.lacquer, color: INK.ivory, fontSize: 19, lineHeight: 1.3 }}>×{props.n}</b>}
  </span>
);

/** Cards looked at in a drawer: like ones stand once, with how many there are. */
export function Pile(props: { readonly cards: readonly { readonly id: string; readonly level: number }[]; readonly zone: string }) {
  const many = new Map<string, number>(), phone = useForm() === "phone";
  // As many beside each other as the drawer (the shell's `drawerWidth`) holds.
  const room = Math.max(360, (useDesignBox()?.size.w ?? 0) * 0.64) - 32, row = Math.floor((room + 8) / 130), wide = phone ? Math.floor((room + 8) / row) - 8 : 172;
  for (const c of props.cards) many.set(`${c.id}:${c.level}`, (many.get(`${c.id}:${c.level}`) ?? 0) + 1);
  const each = [...many].map(([k, n]) => ({ face: faceOf(k.split(":")[0]!, Number(k.split(":")[1])), n })).sort((a, b) => a.face.title.localeCompare(b.face.title));
  return (
    <div className="row" data-zone={props.zone} style={{ gap: 8, marginTop: 8 }}>
      {each.map(({ face, n }) => (
        <Copies key={face.title} n={n}><Key face={face} w={wide} h={phone ? 212 : 330} zone={props.zone} tips /></Copies>
      ))}
    </div>
  );
}
