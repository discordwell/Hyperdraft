// The pages where a run is offered something: cards to add, relics and lanterns to carry, cards to make better. What is
// offered is the page, as large as the window lets it be; what it means stands beside it in a few words.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { useInputKind } from "../../../../packages/shell/src/app/input.ts";
import type { ActionKey, CardFace, Legal } from "../../../../packages/shell/src/game.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Card, RulesText } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { WorksWith } from "../../../../packages/shell/src/ui/WorksWith.tsx";
import { buttons } from "../../content/economy.ts";
import type { Model, Shape } from "../engine.tsx";
import { ASKS, LanternStand, lanternFire } from "../lantern.tsx";
import { paceOf } from "../pace.ts";
import { useSea } from "../sea.tsx";
import type { ShoreProps } from "../shore.tsx";
import { berthOf } from "../berth.ts";
import { Shore, boatOn, underLine, unitOf } from "../shore.tsx";
import { PHONE_LEAST, plainFace } from "../phone/face.tsx";
import { useReading } from "../phone/sheet.tsx";
import { HERO, faceOf, upgradesOf } from "../table.tsx";
import { gatherSpoils, spoilsLie } from "../spoils.ts";
import type { Sum } from "../sums.ts";
import { pour } from "../taken.ts";
import { PHONE_SIDE, otherOf, sideOf } from "../water.ts";
import type { PlaceFit, Pointed } from "./beside.tsx";
import { Place, byPlace, placeFit, usePointed } from "./beside.tsx";
import { Pile, pilesOf } from "./deck.tsx";
import { FACE, LIST_LEAST } from "./face.ts";
import { ABOVE, APART, Float, SITS, floatVars } from "./float.tsx";

type Box = ShoreProps["box"];
/** What a page of a run is given: the shell's props, and the line and the boat over it. */
export type PageProps = { readonly box: Box; readonly model: Model; readonly bar: ReactNode };

const pageObs = (m: Model) => m.shown ?? m.obs;
type Act = Legal<Shape>["action"];
/** The key of the first legal action that answers. */
export const keyOf = (legal: readonly Legal<Shape>[], is: (a: Act) => boolean): ActionKey | null => legal.find((l) => is(l.action))?.key ?? null;

/** A quiet way on: do without, leave, be done. */
export function OnButton(props: { readonly k: ActionKey; readonly moveOn: string; readonly children: string; readonly warm?: boolean }) {
  return (
    <ActionButton actionKey={props.k} moveOn={props.moveOn} className={props.warm === true ? "go" : "quiet"}>
      <span data-action-label={props.k}>{props.children}</span>
    </ActionButton>
  );
}

// ---- cards ----

/** The least and the most a page draws a face at. */
const DRAWN = { least: 1, most: 1.86 } as const;

export type Fit = { readonly face: { readonly w: number; readonly h: number }; readonly size: number; readonly gap: number; readonly cols: number; readonly scrolls: boolean };

/** The largest `n` cards can be drawn in a room, in as many rows as that takes; a room too small for them all scrolls. `under`: what stands below each. */
export function fitCards(n: number, room: { readonly w: number; readonly h: number }, u: number, phone: boolean, under = 0): Fit {
  const face = phone ? FACE.phone : FACE.desk;
  const roomy = (n <= 4 ? 34 : 20) * u;
  // A phone's face is never drawn under its size, so what is left of the row is what stands between them.
  const gap = phone ? Math.max(10, Math.min(roomy, n <= 4 ? (room.w - n * face.w) / Math.max(1, n - 1) : roomy)) : Math.max(14, roomy);
  const most = phone ? 1.25 : DRAWN.most * u;
  const least = phone ? 1 : Math.min(most, DRAWN.least);
  // Closer together before they are more than the room shows.
  for (const between of phone ? [gap] : [gap, 14]) {
    let best = { size: 0, cols: 1 };
    for (let cols = 1; cols <= n; cols++) {
      const rows = Math.ceil(n / cols);
      const size = Math.min((room.w - (cols - 1) * between) / cols / face.w, ((room.h - (rows - 1) * between) / rows - under) / face.h);
      if (size > best.size) best = { size, cols };
    }
    if (best.size >= least) return { face, gap: between, cols: best.cols, size: Math.min(most, best.size), scrolls: false };
  }
  const cols = Math.max(1, Math.min(n, Math.floor((room.w - 14 + gap) / (face.w * least + gap))));
  return { face, gap, cols, size: least, scrolls: Math.ceil(n / cols) * (face.h * least + under + gap) - gap > room.h };
}

/** Cards that are the fronts of lanterns on the water, in one row, or null where a window has no room for the floats under them. On a desk the row takes some of the shore's own margin, so that no card is smaller for its lantern. */
function floatFit(n: number, room: { readonly w: number; readonly h: number }, u: number, phone: boolean): Fit | null {
  const face = phone ? FACE.phone : FACE.desk, most = phone ? 1.25 : DRAWN.most * u, least = phone ? 1 : Math.min(most, DRAWN.least), sits = phone ? SITS.phone : SITS.desk, wide = room.w + (phone ? 0 : 60 * u);
  const size = Math.min(most, wide / (face.w * (n + (n - 1) * APART)), room.h / (face.h * (1 + ABOVE) + face.w * sits));
  return size < least ? null : { face, gap: APART * face.w * size, cols: n, size, scrolls: false };
}

/**
 * The room a page's middle has (skin/pages.ts lays it out): `sides` for a page with something standing at each side,
 * `strip` where a phone's head stands beside its buttons, as it does on a page full of cards (skin/phone.ts); `sea`
 * where Pip has one of the sides (water.ts).
 */
export function roomOf(box: Box, sides: boolean, strip = !sides, sea = false): { readonly w: number; readonly h: number } {
  const u = unitOf(box);
  const head = box.form === "phone" && strip ? 6 : Math.max(8, 34 * u) + Math.max(21, 40 * u) * 1.15;
  const foot = Math.max(52, 88 * u);
  if (sides && sea) return { w: box.size.w - sideOf(box) - otherOf(box, false), h: box.size.h - underLine(box) - head - foot - Math.max(12, 34 * u) };
  const free = sides ? 2 * (box.form === "phone" ? PHONE_SIDE : Math.max(124, 272 * u)) : boatOn(box) + Math.max(12, 40 * u);
  return { w: box.size.w - free, h: box.size.h - underLine(box) - head - foot - Math.max(12, 34 * u) };
}

/** Whether one row of a phone's cards with a price under each ends over Pip's boat, and may be as wide as the page. */
export const overBoat = (box: Box): boolean => box.size.h - berthOf(box, false).h + 10 >= underLine(box) + 6 + FACE.phone.h + 24;

/**
 * `copies`: what taking each of the same cards under this one does. `deed`, `now`: what a phone's sheet says takes the
 * card, and the card as it is where the face is its upgrade (phone/sheet.tsx). `sold`: its place is empty.
 */
export type Dealt = { readonly face: CardFace; readonly k: ActionKey | null; readonly under?: ReactNode; readonly copies?: readonly (ActionKey | null)[]; readonly deed?: ReactNode; readonly now?: CardFace | undefined; readonly sold?: boolean };

/** Cards laid out to choose from, each its own button. */
export function Deal(props: { readonly cards: readonly Dealt[]; readonly zone: string; readonly fit: Fit; /** Each is the front of a lantern on the water (float.tsx). */ readonly floats?: boolean; /** What is pointed at, for the place beside them (beside.tsx). */ readonly beside?: Pointed; /** What they are, for who does not see them, on a page with no line over them. */ readonly label?: string }) {
  const { face, size, gap, cols, scrolls } = props.fit;
  const w = face.w * size, floats = props.floats === true, low = face === FACE.phone;
  /** How wide they lie. A list that rolls goes on to both edges of a phone: a finger beside the cards moved nothing (a new player, 2026-12-28). */
  const laid = cols * w + (cols - 1) * gap;
  // A copy's edge is a mouse's to press: under a finger the pile is one press, and its copies are the same card.
  const reads = useReading() !== null;
  return (
    <div className="deal" {...(props.label === undefined ? {} : { role: "group", "aria-label": props.label })} data-zone={props.zone} data-floats={floats ? "" : undefined} data-glide="" data-scrolls={scrolls ? "" : undefined} style={{ gap, ...(scrolls && low ? { paddingInline: `max(12px, calc((100% + 8px - ${laid}px) / 2))` } : { maxWidth: laid + (scrolls ? 40 : 1) }), ...(floats ? floatVars(w, low) : {}) }}>
      {props.cards.map((c, n) => (
        <div key={c.face.uid} data-sold={c.sold === true ? "" : undefined} style={{ "--n": n } as CSSProperties} {...(props.beside === undefined || reads ? {} : props.beside.on(c.face.uid))}>
          {floats && <Float w={w} low={low} />}
          <Pile of={1 + (c.copies?.length ?? 0)} {...(c.copies === undefined || reads ? {} : { keys: c.copies })}>
            <DealCard {...c} at={face} size={size} zone={props.zone} beside={props.beside} {...(props.beside === undefined ? {} : { least: LIST_LEAST })} />
          </Pile>
          {c.under}
        </div>
      ))}
    </div>
  );
}

type FaceAt = { readonly face: CardFace; readonly at: Fit["face"]; readonly size: number; readonly zone: string; /** No word of its rule is laid out smaller. */ readonly least?: number };

/** One of them: its tooltip says how to see it upgraded, where it can be. */
export function DealCard({ k, deed, now, beside, ...f }: FaceAt & Omit<Dealt, "under" | "copies" | "sold"> & { readonly beside?: Pointed | undefined }) {
  const store = useStore();
  const better = (upgradesOf(f.face)?.length ?? 0) > 0;
  const touch = useInputKind() === "touch";
  const name = (k === null ? undefined : store.nameOf(k)) ?? f.face.title;
  const tip = useTip({ title: name, line: better ? "Right-click it to see it upgraded." : f.face.text, held: "" }, byPlace(beside));
  const read = useReading();
  if (read !== null)
    return (
      <button type="button" className="deal-card" data-opens={k ?? undefined} aria-label={f.face.title} data-gone={k === null ? "" : undefined} style={{ display: "block", width: f.at.w * f.size, height: f.at.h * f.size }} onClick={() => read({ face: f.face, now, k, deed: k === null ? undefined : (deed ?? "Take it") })}>
        <Face {...f} face={plainFace(f.face, now === undefined)} least={PHONE_LEAST} />
      </button>
    );
  return (
    <ActionButton actionKey={k} className="deal-card" tip={(better || beside !== undefined) && !touch ? tip : undefined} style={{ display: "block", width: f.at.w * f.size, height: f.at.h * f.size }}>
      <Face {...f} />
      {now !== undefined && beside?.uid === f.face.uid && <span className="deal-was" aria-hidden="true"><Face {...f} face={now} /></span>}
    </ActionButton>
  );
}

/** A card drawn larger than it is laid out: its words fitted once, then all of it scaled. */
export function Face(props: FaceAt) {
  return (
    <div className="deal-face" style={{ width: props.at.w, height: props.at.h, transform: `scale(${props.size})` }}>
      <Card face={props.face} w={props.at.w} h={props.at.h} zone={props.zone} tips textLeast={props.least} />
    </div>
  );
}

// ---- the reward ----

export function Reward(props: PageProps) {
  const o = pageObs(props.model), sea = useSea();
  const choice = o?.screen.view === "reward" ? o.screen.choice : null;
  if (o !== null && choice !== null && choice.choice !== "card" && choice.choice !== "thing") return <Things {...props} choice={choice} />;
  const { legal } = props.model;
  const cards = choice?.choice === "card" ? choice.options : [], picks = choice?.choice === "card" ? (choice.picks ?? 1) : 1;
  const skip = legal.filter((l) => l.action.t !== "takeCard" && l.action.t !== "takeRelic" && l.action.t !== "travel");
  const phone = props.box.form === "phone";
  // Regression (750 by 340, 2026-12-22): the cards stood taller than their room, and the last line of each faded over Skip.
  const strip = phone && roomOf(props.box, true).h < FACE.phone.h;
  const n = Math.max(1, cards.length), room = roomOf(props.box, true, strip, sea), u = unitOf(props.box), floats = floatFit(n, room, u, phone);
  return (
    <Shore
      {...props}
      region="reward"
      open
      strip={strip}
      // The line "Add a card to your deck" went on 2026-12-23: the lanterns that come up say it. How many, where it is more than one, they do not.
      {...(cards.length > 0 && (picks > 1 || floats === null) ? { head: picks > 1 ? `Add ${picks} cards to your deck` : "Add a card to your deck" } : {})}
      left={o === null ? null : <LanternStand o={o} told inHand={sea} />}
      right={<Paid model={props.model} />}
      foot={skip.map((l) => (
        <OnButton key={l.key} k={l.key} moveOn="skip">
          {l.action.t === "skipCard" ? "Skip" : "Go on"}
        </OnButton>
      ))}
    >
      <Deal zone="reward" label="Add a card to your deck" floats={floats !== null} fit={floats ?? fitCards(n, room, u, phone)} cards={cards.map((f, i) => ({ face: faceOf(f, 1000 + i), k: keyOf(legal, (a) => a.t === "takeCard" && a.card === f.card) }))} />
    </Shore>
  );
}

/** What was last seen to go to the boat. */
let poured: Model["paid"] = null;

/** What the fight just won paid, before anything is chosen: gold, and the health won back. */
function Paid({ model }: { readonly model: Model }) {
  const { paid } = model, ref = useRef<HTMLDivElement>(null), due = useRef(paid !== poured && model.shell.back !== true), thrown = useRef(due.current && spoilsLie(paid));
  useLayoutEffect(() => {
    if (paid === null || !due.current) return;
    poured = paid;
    const { gold, hp } = pageObs(model)!.run;
    if (thrown.current) return gatherSpoils(paid, { gold: gold - paid.gold, health: (model.view?.hp ?? hp) - paid.health }, valueField.hp(HERO), pageObs(model)?.lantern?.last !== "out", paceOf(model));
    for (const [value, of, now, n] of [["gold", "gold", gold, paid.gold], [valueField.hp(HERO), "health", model.view?.hp ?? hp, paid.health]] as const) {
      const row = ref.current?.querySelector<HTMLElement>(`[data-pours="${of}"]`);
      if (row != null) pour(row, value, { of, was: now - n, n }, paceOf(model), 420);
    }
  }, [paid]);
  // Paid once: a page gone back to, or drawn anew, stands as it was left, with all of it in the boat.
  if (paid === null || !due.current || thrown.current) return null;
  return (
    <div ref={ref} className="stand" data-region="paid">
      <div className="paid">
        {paid.gold > 0 && <PaidRow art="found/button" n={paid.gold} says={buttons(paid.gold)} to="gold" counted why="For winning the fight." />}
        {paid.health > 0 && <PaidRow art="found/heart" n={paid.health} says={`${paid.health} health`} to="health" at={1} why={pageObs(model)?.lantern?.last === "out" ? "Your lantern's lights gave it as they went out." : "From what hangs on your line."} />}
      </div>
      <div className="stand-words" />
    </div>
  );
}

function PaidRow(props: { readonly art: string; readonly n: number; readonly says: string; readonly why: string; /** Its sum in the boat. */ readonly to: Sum; readonly at?: number; /** Few enough to lie there one by one. */ readonly counted?: boolean }) {
  const tip = useTip({ title: `+${props.says}`, line: props.why });
  return (
    <span className="paid-row" {...tip} role="img" aria-label={props.says} style={{ "--n": props.at ?? 0 } as CSSProperties}>
      <i data-pours={props.to} data-counted={props.counted === true ? "" : undefined} style={{ "--of": props.n } as CSSProperties}>
        {props.counted !== true ? <Art artKey={props.art} w={72} h={72} fit="contain" /> : Array.from({ length: props.n }, (_, i) => <b key={i} data-one=""><Art artKey={props.art} w={72} h={72} fit="contain" /></b>)}
      </i>
      <span>+{props.n}</span>
    </span>
  );
}

// ---- relics and lanterns ----

/** What a relic or a lantern takes on a phone from its picture's top to its last word: 124 px drawn, five lines of words. */
const THING_H = 238;

type Choice = Extract<NonNullable<Extract<NonNullable<Model["obs"]>["screen"], { view: "reward" }>["choice"]>, { options: readonly { relic: string }[] }>;

function Things(props: PageProps & { readonly choice: Choice }) {
  const { legal } = props.model;
  const o = pageObs(props.model);
  const { choice } = props;
  const lanterns = o?.screen.view === "reward" && o.screen.opening === true;
  const leave = legal.filter((l) => l.action.t !== "takeRelic");
  const one = choice.options.length === 1;
  // Under a thumb a thing is picked first, its words there to read, and taken by the warm button.
  const phone = props.box.form === "phone", sea = useSea();
  const [picked, setPicked] = useState<string | null>(null);
  const taken = phone ? keyOf(legal, (a) => a.t === "takeRelic" && a.relic === picked) : null;
  return (
    <Shore
      {...props}
      region="reward"
      // Regression (750 by 340, 2026-12-23): the middle lantern stood over the first words of a run.
      strip={phone && roomOf(props.box, true, false).h < THING_H}
      open
      stand="quay"
      wide={lanterns && !sea}
      // Not "Choose your lantern": the lantern a win lights is another, and two strangers took them for one (2026-12-23).
      head={!lanterns && one ? "Something on the shore" : "Take one with you"}
      left={o === null || lanterns ? null : <LanternStand o={o} told inHand={sea} />}
      right={lanterns ? null : <Paid model={props.model} />}
      foot={
        <>
          {leave.map((l) => (
            <OnButton key={l.key} k={l.key} moveOn="leave">
              {lanterns ? "Go without" : "Leave it"}
            </OnButton>
          ))}
          {taken !== null && <span data-at-once="" style={{ display: "contents" }}><OnButton k={taken} moveOn="take" warm>{lanterns ? "Carry it" : "Take it"}</OnButton></span>}
        </>
      }
    >
      <div className="things" data-region="options" data-of={lanterns ? "lantern" : "relic"} data-modelled={sea ? "" : undefined}>
        {choice.options.map((r, n) => (
          <Thing n={n} key={r.relic} relic={r} {...(phone ? { picked: picked === r.relic, pick: () => setPicked(picked === r.relic ? null : r.relic) } : {})} k={keyOf(legal, (a) => a.t === "takeRelic" && a.relic === r.relic)} asks={lanterns ? ASKS[r.relic] : undefined} />
        ))}
      </div>
    </Shore>
  );
}

export function Thing(props: { readonly relic: { readonly relic: string; readonly name: string; readonly text: string }; readonly k: ActionKey | null; readonly asks?: string | undefined; readonly picked?: boolean; readonly pick?: () => void; readonly under?: ReactNode; /** Its place in the row. */ readonly n?: number }) {
  const { relic, name, text } = props.relic;
  const tip = useTip({ title: `Take ${name}`, line: props.asks ?? "It works for the rest of the run." }, { page: `r:${relic}` });
  const style = { "--n": props.n ?? 0 } as CSSProperties;
  const attrs = { "data-offer": `relic/${relic}`, ...(lanternFire[relic] === undefined ? {} : { "data-fire": lanternFire[relic] }) };
  const body = (
    <>
      <span className="thing-picture" aria-hidden="true" data-body={`relic/${relic}`}>
        <Art artKey={`relic/${relic}`} w={300} h={300} fit="contain" />
        <WorksWith thing={props.relic} style={{ top: 0, right: 0 }} />
      </span>
      <span className="thing-words">
        <b>{name}</b>
        <span className="rule" data-words="rules">
          <RulesText text={text} size={18} tips />
        </span>
        {props.under}
      </span>
    </>
  );
  if (props.pick !== undefined)
    return (
      <button type="button" className="thing" aria-pressed={props.picked} data-picked={props.picked === true ? "" : undefined} data-opens={props.k ?? undefined} aria-label={name} onClick={props.pick} style={style} {...attrs}>
        {body}
      </button>
    );
  return (
    <ActionButton actionKey={props.k} tip={tip} moveOn="relic" className="thing" style={style} attrs={attrs}>
      {body}
    </ActionButton>
  );
}

// ---- upgrading ----

/** The cards as they would become, what changes marked on each; copies of one card in a pile, so a big deck is all in sight. */
export function Study(props: PageProps) {
  const o = pageObs(props.model);
  const { legal } = props.model;
  if (o === null || o.screen.view !== "study") return <Shore {...props} region="study" />;
  const { left, upgrades, back } = o.screen;
  const now = new Map(o.run.deck.map((c) => [c.uid, c]));
  const cards = pilesOf(upgrades).map(({ card: c, uids }): Dealt => {
    const was = now.get(c.uid);
    const better = (uid: number) => keyOf(legal, (a) => a.t === "upgrade" && a.card === uid);
    return { copies: uids.slice(1).map(better), face: { ...faceOf(c), ...(was === undefined ? {} : { was: { text: was.text, cost: was.cost } }) }, now: was === undefined ? undefined : faceOf(was), deed: "Upgrade", k: better(c.uid) };
  });
  const { box } = props, phone = box.form === "phone", room = roomOf(box, false), u = unitOf(box);
  // The key stands on the page of each: what is pointed at begins anew with it.
  return <Studied key={left} {...props} {...{ left, cards, phone, room, u }} back={back === true} />;
}

/** The widest share of the window that the card pointed at and what it becomes take beside the list, and what is between the two and it. */
const BESIDE_W = 0.325, ASIDE = 56;
/**
 * The pair beside a list of `n`, and the list: the two side by side, or one over the other where only that leaves room for
 * every card of the list at once. Regression (from film, 2026-12-24): the ninth card of an upgrade was cut off at the foot.
 */
function studyFit(n: number, room: { readonly w: number; readonly h: number }, wide: number, u: number): { readonly place: PlaceFit; readonly aside: number; readonly fit: Fit } {
  const laid = (place: PlaceFit, aside: number) => ({ place, aside, fit: fitCards(Math.max(1, n), { ...room, w: room.w - place.w - aside }, u, false) });
  const beside = laid(placeFit({ w: wide * BESIDE_W, h: room.h }, true), ASIDE * u);
  if (!beside.fit.scrolls) return beside;
  const over = laid(placeFit({ w: FACE.desk.w * 1.3, h: room.h }, true), 0.6 * ASIDE * u);
  return over.place.h > room.h ? beside : over;
}
function Studied({ left, cards, phone, room, u, back, ...props }: PageProps & { readonly left: number; readonly cards: readonly Dealt[]; readonly phone: boolean; readonly room: { readonly w: number; readonly h: number }; readonly u: number; readonly back: boolean }) {
  const pointed = usePointed(cards[0]?.face.uid ?? null), { place, aside, fit } = studyFit(cards.length, room, props.box.size.w, u);
  const shown = cards.find((c) => c.face.uid === pointed.uid) ?? cards[0];
  return (
    // With more than one to be made better, each is a page of its own: the card goes, and what is left is laid out again.
    <Shore
      {...props}
      region="study"
      open
      quiet
      wide
      head={left === 1 ? "Upgrade a card" : `Upgrade ${left} cards`}
      foot={props.model.legal
        .filter((l) => l.action.t !== "upgrade")
        .map((l) => (
          <OnButton key={l.key} k={l.key} moveOn="done">
            {back ? "Back" : "Done"}
          </OnButton>
        ))}
    >
      {!phone && shown !== undefined && <Place of={{ now: shown.now ?? shown.face, next: shown.now === undefined ? undefined : shown.face, struck: true }} fit={place} box={pointed.box} style={{ marginRight: aside }} />}
      <Deal zone="study" cards={cards} {...(phone ? {} : { beside: pointed })} fit={phone ? fitCards(Math.max(1, cards.length), room, u, true) : fit} />
    </Shore>
  );
}
