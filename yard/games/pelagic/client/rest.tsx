// A Rest (screens.json "Rest site": a den in the slope) and its practice. The den fills the page under the bar
// (skin/stops/rest.ts, one an act), and its two choices are two places in it: the bed Maren sleeps in, and the yard the gang
// practises in. Each is lit as the pointer finds it, and has a plate beside it with its word and what it gives.

import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import type { ActionKey, DesignBox, Rect, ViewProps } from "../../../packages/shell/src/game.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { TERM } from "../content/term-ids.ts";
import { den, frame } from "../skin/stops/frame.ts";
import { RunBar, barHeight, lostNow } from "./bar.tsx";
<<<<<<< HEAD
import { faceOf } from "./cards.tsx";
import { Place, withHer } from "./place.tsx";
import type { GlyphName, Model, PgObs, Shape } from "./shape.tsx";
import { ART, THING, VALUE, pageObs } from "./shape.tsx";
import { Foot, MoveOn, STOP_WORDS, Title, at, isWide, keyWhere, othersOf, stopLayout } from "./stops.tsx";
import { YardPage } from "./yard.tsx";
=======
import { betterThan, faceOf } from "./cards.tsx";
import { StaysHome } from "./deck.tsx";
import { readable } from "./letters.ts";
import { Place, withHer } from "./place.tsx";
import type { GlyphName, Model, PgObs, Shape } from "./shape.tsx";
import { ART, THING, VALUE, pageObs } from "./shape.tsx";
import { CARD, Foot, MoveOn, STOP_WORDS, StopPage, Title, at, facesFor, isWide, keyWhere, kindsOf, othersOf, stopLayout } from "./stops.tsx";
>>>>>>> origin/pelagic/screen

type Props = ViewProps<Shape>;

/** A Rest's page: rest or practise while they are chosen at (the board), and the practice once chosen (core's Study). */
export function Rest(props: Props) {
  const o = pageObs(props.model);
  if (o?.screen.view === "study") return <Practise {...props} />;
  return <Den {...props} />;
}

/** The act's den by its picture's name; with nothing to heal her bed is shut and she sits on it. */
const denArt = (o: PgObs, full = false) => `rest-${o.run.act}${full ? "-full" : ""}`;

/** The den's two places in its picture's own measure, the same in every act: what is pressed, and the middle of its plate. */
const PLACES = {
  rest: { x: 50, w: 980, plate: 520, light: [0, 1080] },
  practise: { x: 1110, w: 690, plate: 1420, light: [1080, frame.w] },
} as const;
const TOP = 130;
const FOOT = 936;

/** How high the den stands in a page `w` by `h`: the whole of it, or on a page narrower than its bed and yard as much as shows both. */
const denHigh = (w: number, h: number): number => Math.min(h, Math.round((w * frame.h) / den.w));
/** A den's two places on this page, each cut to what the window shows of it. */
export function denLayout(r: { readonly w: number; readonly h: number }) {
  const k = Math.max(r.w / frame.w, r.h / frame.h);
  const x = (u: number) => r.w / 2 + (u - frame.w / 2) * k;
  const y = (v: number) => r.h / 2 + (v - frame.h / 2) * k;
  const edge = 8;
  const place = (p: (typeof PLACES)[keyof typeof PLACES]) => {
    const left = Math.max(edge, x(p.x)), top = Math.max(edge, y(TOP));
    const press: Rect = { x: left, y: top, w: Math.min(r.w - edge, x(p.x + p.w)) - left, h: Math.min(r.h - edge, y(FOOT)) - top };
    const from = Math.max(0, x(p.light[0]));
    return { press, plate: x(p.plate) - left, light: { x: from, w: Math.min(r.w, x(p.light[1])) - from } };
  };
  // Where she lies in her bed (skin/stops/places.ts `sleeper`).
  const her: CSSProperties = { left: x(380), top: y(380), width: 300 * k, height: 220 * k };
  return { rest: place(PLACES.rest), practise: place(PLACES.practise), her, under: { x: x(530), y: y(640) } };
}

const DRESS = `
button[data-place]:is(:hover, :focus-visible):not(:disabled) { outline: none; box-shadow: none; }
[data-place]:not([data-lights]):is(:hover, :focus-visible) > .plate { outline: 2px solid var(--focus); }
[data-lights] > [data-light] { opacity: 0; transition: opacity 120ms ease-out; }
[data-lights]:is(:hover, :focus-visible) > [data-light] { opacity: 1; }
[data-lights]:is(:hover, :focus-visible) > .plate { background: var(--hot); color: var(--on-hot); border-color: var(--hot); }
/* A living den has its lights in it (skin/stops/rest.ts), under what moves there. */
[data-part^="light-"] { opacity: 0; transition: opacity 120ms ease-out; }
[data-region="rest"]:has([data-control="rest-rest"][data-lights]:is(:hover, :focus-visible)) [data-part="light-sleep"], [data-region="rest"]:has([data-control="rest-practise"]:is(:hover, :focus-visible)) [data-part="light-practise"] { opacity: 1; }
[data-region="rest"]:has([data-part^="light-"]) [data-light] { display: none; }
[data-asleep] { opacity: 0; }
[data-asleep="now"] { opacity: 1; transition: opacity 240ms ease-in; }
[data-asleep="now"] ~ button :is(.plate, [data-light]) { opacity: 0 !important; transition: opacity 200ms ease-in; }
@keyframes pelagic-slept { 0%, 45% { opacity: 1; } 100% { opacity: 0; } }
`;

/** The den while rest or practise is chosen at. */
function Den(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  if (o === null) return null;
  const heal = o.screen.view === "board" ? o.screen.restHeals : 0;
  const rest = keyWhere(m.legal, (a) => a.t === "offDuty" && a.what === "rest");
  const study = keyWhere(m.legal, (a) => a.t === "offDuty" && a.what === "study");
  const others = othersOf(m, new Set<string>([rest, study].flatMap((k) => (k === null ? [] : [k]))));
  const l = stopLayout(props.box, o, others.length > 0);
  // The page's part the den's picture has; what is left under it is the ground.
  const body: Rect = { ...l.body, h: denHigh(l.body.w, l.body.h) };
  const d = denLayout(body);
  const art = denArt(o, heal === 0);
  return (
    <>
      <style>{DRESS}</style>
      <div data-region="rest" style={{ ...at(l.body), overflow: "hidden", background: den.ground[o.run.act as 1 | 2 | 3] }}>
        <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: body.w, height: body.h }}>
          <Place art={ART.stop(art)} w={body.w} h={body.h} level={levelOf(m.shell.settings.motion)} lit lost={lostNow(m)} />
        </div>
        {/* Made ready here, unseen, for the moment after she lies down (`Slept`). */}
        {heal > 0 && (
          <div aria-hidden="true" data-asleep={m.local.slept === true && o !== m.obs ? "now" : ""} style={{ position: "absolute", left: 0, top: 0, width: body.w, height: body.h, pointerEvents: "none" }}>
            <Art artKey={withHer(ART.stop(`${art}-asleep`), lostNow(m))} w={body.w} h={body.h} />
            <i data-she="" style={{ position: "absolute", ...d.her }} />
          </div>
        )}
        {rest !== null && (
          <Choice k={rest} at={d.rest} body={body} box={props.box} lit={heal > 0 ? `${art}-sleep` : null} lost={lostNow(m)} glyph="stop-rest" word={STOP_WORDS.rest} tip={STOP_WORDS.restTip(heal)} page={THING.term(TERM.rest)} claim={heal > 0 ? saysAttrs({ what: "gains", of: VALUE.hp, n: heal, on: [rest] }) : {}}>
            <Glyph name="health" size={props.box.form === "phone" ? 16 : 20} /> {STOP_WORDS.heal(heal)}
          </Choice>
        )}
        {study !== null && (
          <Choice k={study} at={d.practise} body={body} box={props.box} lit={`${art}-practise`} lost={lostNow(m)} glyph="practise" word={STOP_WORDS.practise} tip={STOP_WORDS.practiseTip} page={THING.term(TERM.practised)} claim={{}}>
            {STOP_WORDS.practiseLine}
          </Choice>
        )}
      </div>
      <RunBar m={m} box={props.box} send={props.send} her={d.under} />
      {l.foot !== null && (
        <div data-region="foot" className="row" style={{ ...at(l.foot), alignItems: "center", justifyContent: "flex-end", gap: l.gap, padding: `0 ${l.pad}px` }}>
          <Foot box={props.box} others={others} />
        </div>
      )}
    </>
  );
}

/** One of a den's two places, the whole of it the control that takes it. With `lit` null it is refused: dim, and no light comes to it. */
function Choice(props: { readonly k: ActionKey; readonly at: ReturnType<typeof denLayout>["rest"]; readonly body: Rect; readonly box: DesignBox; readonly lit: string | null; readonly lost: number; readonly glyph: GlyphName; readonly word: string; readonly tip: { readonly title: string; readonly line: string }; readonly page: string; readonly claim: Readonly<Record<string, string>>; readonly children: ReactNode }) {
  const tip = useTip(props.tip, { page: props.page });
  const phone = props.box.form === "phone";
  const wide = isWide(props.box);
  const { press, plate, light } = props.at;
  return (
    <ActionButton
      actionKey={props.k}
      tip={tip}
      moveOn={props.word.toLowerCase()}
      control={`rest-${props.word.toLowerCase()}`}
      attrs={{ "data-place": "", ...(props.lit === null ? {} : { "data-lights": "" }) }}
      style={{ position: "absolute", left: press.x, top: press.y, width: press.w, height: press.h, padding: 0, border: "none", background: "transparent", textTransform: "none" }}
    >
      {props.lit !== null && (
        <span aria-hidden="true" data-light="" style={{ position: "absolute", left: light.x - press.x, top: -press.y, width: light.w, height: props.body.h, overflow: "hidden", pointerEvents: "none" }}>
          <span style={{ position: "absolute", left: -light.x, top: 0, width: props.body.w, height: props.body.h }}>
            <Art artKey={withHer(ART.stop(props.lit), props.lost)} w={props.body.w} h={props.body.h} />
          </span>
        </span>
      )}
      <span className="plate" style={{ position: "absolute", left: plate, bottom: 0, transform: "translateX(-50%)", display: "inline-flex", alignItems: "center", gap: phone ? 8 : 14, padding: phone ? "4px 14px 4px 10px" : wide ? "10px 24px 10px 18px" : "8px 18px 8px 14px", whiteSpace: "nowrap", ...(props.lit === null ? { borderStyle: "dashed", opacity: 0.72 } : {}) }}>
        <Glyph name={props.glyph} size={phone ? 26 : wide ? 44 : 34} />
        <span className="col" style={{ gap: 0, alignItems: "flex-start", lineHeight: 1.2 }}>
          <span className="display" style={{ fontSize: phone ? "var(--fs-md)" : "var(--fs-xl)" }}>
            {props.word}
          </span>
          {/* A space, drawn as nothing in the column, so the word and what it gives read apart. */}{" "}
          <span {...props.claim} style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: phone ? "var(--fs-sm)" : wide ? "var(--fs-lg)" : "var(--fs-md)" }}>
            {props.children}
          </span>
        </span>
      </span>
    </ActionButton>
  );
}

/** How long the den stays over the slope once she has slept, in ms: nothing waits for it. */
const SLEPT_MS = 900;

/**
 * The den gone dark with her asleep in it, over the slope's page as she comes out of a rest (`Local.slept`), and gone by
 * itself. It takes no press, so a way on can be chosen at once; none with motion off.
 */
export function Slept(props: { readonly m: Model; readonly o: PgObs; readonly box: DesignBox }) {
  const [over, end] = useState(false);
  if (props.m.local.slept !== true || over || levelOf(props.m.shell.settings.motion) === "off") return null;
  const top = barHeight(props.box, props.o);
  const { w, h } = props.box.size;
  return (
    <div aria-hidden="true" data-region="slept" onAnimationEnd={() => end(true)} style={{ position: "absolute", left: 0, top, width: w, height: h - top, overflow: "hidden", background: "var(--ink)", pointerEvents: "none", opacity: 0, animation: `pelagic-slept ${SLEPT_MS}ms ease-in-out` }}>
      <style>{DRESS}</style>
      <div style={{ height: denHigh(w, h - top) }}>
        <Art artKey={withHer(ART.stop(`${denArt(props.o)}-asleep`), lostNow(props.m))} w={w} h={denHigh(w, h - top)} />
      </div>
    </div>
  );
}

/**
 * The practice (core's Study): each card that can be improved, on the stones of the yard (yard.tsx), what it becomes shown before it
 * is chosen (screens.json "Rest site"), and the button that improves it; DONE goes on, or BACK to rest or practise while no
 * card is improved yet (StudyView.back).
 */
function Practise(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  if (o === null || o.screen.view !== "study") return null;
  const s = o.screen;
  const finish = keyWhere(m.legal, (a) => a.t === "finishStudy");
  const drawn = new Set<string>(finish === null ? [] : [finish]);
  const each = s.upgrades.flatMap((up) => {
    const was = o.run.deck.find((c) => c.uid === up.uid);
    if (was === undefined) return [];
    const key = keyWhere(m.legal, (a) => a.t === "upgrade" && a.card === up.uid);
    if (key !== null) drawn.add(key);
    return [{ was, up: faceOf(up, -up.uid), k: key }];
  });
  // Of its kind the one that goes down: what is practised at home goes down with nobody.
  const home = new Set((o.deck?.cards ?? []).flatMap((c) => (c.home ? [c.uid] : [])));
  const pairs = kindsOf([...each].sort((a, b) => Number(home.has(a.was.uid)) - Number(home.has(b.was.uid))), (p) => p.was);
  const others = othersOf(m, drawn);
  const back = s.back === true;
  const foot = (
    <Foot box={props.box} others={others}>
      {finish !== null && <MoveOn k={finish} word={back ? STOP_WORDS.back : STOP_WORDS.done} moveOn={back ? "back" : "done"} tip={back ? STOP_WORDS.backTip : STOP_WORDS.doneTip} box={props.box} />}
    </Foot>
  );
<<<<<<< HEAD
  const title = <Title word={STOP_WORDS.practise} thing={THING.term(TERM.practised)} box={props.box}><span>{STOP_WORDS.practiseLeft(s.left)}</span></Title>;
  return <YardPage m={m} box={props.box} send={props.send} region="study" zone="study" all={pairs} title={title} under={26} foot={foot} behind={{ art: ART.stop(denArt(o)) }} />;
=======
  return (
    <StopPage m={m} box={props.box} send={props.send} region="study" foot={foot} behind={{ art: ART.stop(denArt(o)) }} head={<Title word={STOP_WORDS.practise} thing={THING.term(TERM.practised)} box={props.box}><span>{STOP_WORDS.practiseLeft(s.left)}</span></Title>}>
      <div className="row" data-zone="study" style={{ gap: l.gap, justifyContent: "center", flexWrap: "wrap", width: "100%" }}>
        {pairs.map(({ one: p, n }) => (
          // Each pair at the printed size or over, the page scrolling past the box: a practised card's longer name and
          // words were cut at the deck's small size (the slice's fixer, 2026-12-20, screen.clipping's 121 on this page).
          <Pair key={p.was.uid} was={p.was} up={p.up} k={p.key} size={size} like={n} />
        ))}
      </div>
    </StopPage>
  );
}

/** A card beside what practice makes it, the pair the button that improves it. */
function Pair(props: { readonly was: CardView; readonly up: CardView; readonly k: ActionKey | null; readonly size: Size; /** How many of it can be improved: a practice is of one. */ readonly like: number }) {
  const tip = useTip({ title: `Practise ${props.was.name}`, line: props.up.text }, { page: THING.card(props.was.card) });
  const tips = useForm() !== "phone";
  return (
    <span style={{ display: "inline-flex" }}>
      <ActionButton actionKey={props.k} tip={tip} attrs={{ "data-pair": String(props.was.uid) }} style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: 4, minHeight: 0, textTransform: "none" }}>
        <Card face={faceOf(props.was, props.was.uid)} w={props.size.w} h={props.size.h} zone="study" tips={tips} kindWord={false} {...readable(!tips, props.size.w)} />
        <span className="col" style={{ alignItems: "center", gap: 2, flex: "none" }}>
          <span aria-hidden="true" className="display">
            →
          </span>
          {props.like > 1 && <span style={{ fontSize: "var(--fs-sm)", whiteSpace: "nowrap" }}>{STOP_WORDS.like(props.like)}</span>}
        </span>
        <StaysHome uid={props.was.uid} />
        <Card face={betterThan(faceOf(props.up, -props.up.uid), props.was)} w={props.size.w} h={props.size.h} tips={tips} kindWord={false} {...readable(!tips, props.size.w)} />
      </ActionButton>
    </span>
  );
>>>>>>> origin/pelagic/screen
}
