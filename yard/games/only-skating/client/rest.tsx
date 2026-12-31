// A Rest on the map (map kind `rest`): a dry drain under the road, a pipe across its mouth and one lamp on the pipe
// (skin/hide.ts), and what a Rest offers hanging from it on either side of the lamp, one or the other: half an oil drum
// with a fire in it and a tin of dressings open beside it, with the health that gives back, and a box of tools on a plank, for a card to fix. The pump room, the last of them, is
// its own scene, with who is in it: there they hang from the pipes over her head, and once she has patched herself up or fixed, the
// hatch she drops in by. The fire, which would be over with one press, is first brought up close (closer.tsx); the tools
// open the deck, which has a way back. While the gods offer here too, Velvet has rolled up to sell it.

import type { ReactNode } from "react";
import { useRef } from "react";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { OnTail, Tail } from "./way-on.tsx";
import { WaitsThere } from "./next-up.tsx";
import type { DesignBox } from "../../../packages/shell/src/layout/screens.ts";
import type { Observation } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, Rect } from "../../../packages/shell/src/game.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { game } from "../content/index.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { CloseUp, RestUp } from "./closer.tsx";
import { WithCloser } from "./closer.tsx";
import type { Placed, Room } from "./placed.tsx";
import { PageLife } from "./living-page.tsx";
import { usePageCovered } from "./over-page.ts";
import { PlacePicture, PlacedThing, ThingPicture, placeIn, wordSize } from "./placed.tsx";
import { HOME_PEOPLE, Person } from "./sellers.tsx";
import type { Kind, Shape, SkateObs } from "./shape.tsx";
import { FIG, VALUE } from "./shape.tsx";
import { PUMP, REST } from "./skin/hole.ts";
import { Given } from "./given.tsx";
import { scenePictureKey } from "./slice.tsx";
import { STANDS } from "./ways.ts";

/** What the stop she stands on offers, in the map's words ("heal 21 at most, or make 1 card better"), the part a choice says. */
function stopSaysOf(o: Observation, starts: string): string | null {
  const map = o.run.map;
  const here = map?.stops.find((s) => s.id === map.at);
  const part = here?.says.split(", or ").find((x) => x.startsWith(starts));
  return part === undefined ? null : `${part.charAt(0).toUpperCase()}${part.slice(1)}.`;
}

/** One of a Rest's things: the act it is, its picture, its word with what it gives, and what is said of it. */
export type RestThing = { readonly k: ActionKey; readonly name: "rest" | "upgrade"; readonly art: string; readonly word: string; readonly gives?: ReactNode; readonly tip: { readonly title: string; readonly line: string }; /** The health it gives. */ readonly heal?: number; /** Over with one press, so looked at first. */ readonly once: boolean };

/** What stands open at the Rest she is at: the fire with a tin of dressings beside it, and the tools. */
export function restThings(o: Observation, legal: readonly Legal<Shape>[]): readonly RestThing[] {
  const heal = o.screen.view === "board" ? o.screen.restHeals : 0;
  const names = game.words?.dayOffName, rests = names?.rest ?? "Rest", fixes = names?.study ?? "Fix";
  const act = (what: "rest" | "study"): ActionKey | null => legal.find((l) => l.action.t === "offDuty" && l.action.what === what)?.key ?? null;
  const rest = act("rest"), fix = act("study");
  return [
    ...(rest === null
      ? []
      : [
          {
            k: rest,
            name: "rest" as const,
            art: "thing/hang_rest",
            word: rests,
            gives: (
              <span {...(heal > 0 ? saysAttrs({ what: "gains", of: valueField.hp(FIG.hero), n: heal, on: [rest] }) : {})}>
                <span data-value-of={VALUE.restHeal}>+{heal}</span>
              </span>
            ),
            heal,
            tip: { title: heal > 0 ? `Rest: heal ${heal}` : "Rest", line: heal > 0 ? `Patch yourself up and get ${heal} health back.` : "You are at full health: a rest heals nothing." },
            once: true,
          },
        ]),
    ...(fix === null ? [] : [{ k: fix, name: "upgrade" as const, art: "thing/hang_upgrade", word: fixes, tip: { title: fixes, line: stopSaysOf(o, "make") ?? "Make a card of your deck better." }, once: false }]),
  ];
}

/**
 * Into the last fight, from the pump room (grid.tsx `lastDoor`): the page's way on, so it is the tail, with who waits there
 * beside it (next-up.tsx). While the gods offer something the way past them lies on a strip over it (views.tsx `WalkTail`).
 */
export function DropIn(props: { readonly box: DesignBox; readonly o: SkateObs; readonly door: { readonly key: ActionKey; readonly name: string; readonly who: string | null } | null; /** What the gods' slips leave of the page left of the tail. */ readonly room?: number | undefined }): ReactNode {
  const { door, o, box } = props, covered = usePageCovered(), tip = useTip({ title: door?.name ?? "", line: `${door?.who == null ? "One" : `${door.who} waits there: one`} more boss, and the last. Win, and the run is won.` });
  return door === null || covered ? null : (
    <>
      <WaitsThere box={box} o={o} room={props.room} />
      <Tail>
        <ActionButton actionKey={door.key} tip={tip} moveOn="boss" control="rest-boss"><OnTail word="Drop in" /></ActionButton>
      </Tail>
    </>
  );
}

/** The close look of a thing that is over with one press; `hang`: where the drum hangs on its page and her health, for it to come forward from there itself. */
export function restClose(things: readonly RestThing[], key: string, px: number, hang?: RestUp["hang"], health?: { readonly hp: number; readonly max: number }): CloseUp | null {
  const t = things.find((x) => x.k === key);
  if (t === undefined || !t.once) return null;
  const heal = t.heal ?? 0;
  return {
    key: t.k,
    show: { picture: <ThingPicture art={t.art} px={px} />, name: t.tip.title, text: t.tip.line },
    take: { word: t.word },
    ...(t.name !== "rest" ? {} : hang === undefined || health === undefined ? { stays: "stands" as const } : { rest: { art: t.art, hang, ...health, to: Math.min(health.max, health.hp + heal), stands: STANDS.rest, ...(heal > 0 ? { attrs: saysAttrs({ what: "gains", of: valueField.hp(FIG.hero), n: heal, on: [t.k] }) } : {}) } }),
  };
}

/** How large each hangs on a desk's page and how far its picture stands over the pipe, so that its rings are on it (skin/hideshots.ts); the drain's, and the pump room's, over her head. */
const HUNG: Readonly<Record<RestThing["name"], { readonly px: number; readonly over: number; readonly pump: number }>> = { rest: { px: 590, over: 0.065, pump: 268 }, upgrade: { px: 420, over: 0.085, pump: 214 } };
/** Between the lamp's middle and what hangs beside it, on a desk's page. */
const LAMP = 42;
const WORD = { under: 64, least: 30 } as const;
/** What the page keeps over the line things hang on: for the pipe itself, and in the pump room, whose words are over the things, for how far a thing stands over that line. */
const PIPE = { bare: 40, words: 18 } as const;

/**
 * What the gods' offer takes of a Rest's page, kept once it is taken: what hangs there stays where it was seen.
 * Regression (played by thumb, 2026-12-24): what is a drum now and the tools moved as the gift was taken, and a tap on FIX raised REST.
 */
export function useKept(takes: number): number {
  const most = useRef(0);
  return (most.current = Math.max(most.current, takes));
}

/** The Rest as she finds it. `band` is what the page keeps at its foot (the gods' offer), `centre` where the lamp hangs: a phone's page has the offer beside it. */
export function RestPlace(props: { readonly things: readonly RestThing[]; readonly pump: boolean; readonly room: Room; /** The kerb's height, under it. */ readonly foot: number; readonly band?: number; /** Who sells the gods' offer stands beside it. */ readonly sells?: boolean; readonly column?: Pick<Rect, "x" | "w">; /** The gods she pays: she sits in the pump room's picture (given.tsx). */ readonly gods?: readonly Kind[]; /** Hers, for a sleep to fill. */ readonly health?: { readonly hp: number; readonly max: number }; readonly children?: ReactNode }) {
  const { things, pump, band = 0 } = props, phone = useForm() === "phone";
  const room = { w: props.room.w, h: props.room.h - props.foot }, col = props.column ?? { x: 0, w: room.w }, centre = col.x + col.w / 2;
  const frame = pump ? PUMP : REST, k0 = Math.max(room.w / frame.w, room.h / frame.h);
  const under = Math.max(WORD.least, Math.round(WORD.under * k0));
  const at = placeIn(frame, room, pump ? 0 : under + band, centre, pump ? under + PIPE.words * k0 : PIPE.bare * k0);
  const least = Math.min(at.ledge, room.h - under - band);
  // Beside the gods' offer Velvet stands on the kerb, between their slips and the page's way on.
  const velvet = !pump && props.sells === true, right = col.x + col.w;
  const left = (i: number): number => (things.length === 1 ? centre : i === 0 ? centre - LAMP * at.k : centre + LAMP * at.k);
  const hung = things.map((t, i) => {
    const h = HUNG[t.name], share = pump ? (at.w / Math.max(2, things.length)) * 0.98 : things.length === 1 ? col.w * 0.6 : i === 0 ? left(0) - col.x - 6 : right - left(1) - 6;
    const px = Math.round(Math.min((pump ? h.pump : h.px) * at.k, share, (least - at.top) / (HANGS[t.name] - h.over)));
    const x = pump ? at.x + (at.w * (i + 0.5)) / things.length : things.length === 1 ? centre : i === 0 ? left(0) - px / 2 : left(1) + px / 2;
    return { t, px, x, top: at.top - px * h.over };
  });
  const drum = hung.find((x) => x.t.name === "rest");
  // Their words are on one line under the lowest of them.
  const foot = Math.min(least, Math.max(0, ...hung.map((x) => x.top + x.px * HANGS[x.t.name])) + 14 * at.k);
  return (
    <WithCloser
      room={props.room}
      zone="rest"
      find={(key) => restClose(things, key, phone ? 130 : 260, drum, props.health)}
      page={(look, up) => (
        <div data-region="rest" style={{ position: "absolute", left: 0, top: 0, width: room.w, height: room.h, overflow: "hidden" }}>
          <div data-region="rest-picture">
            <PlacePicture art={pump ? scenePictureKey("a4-rest", 1) : "thing/rest"} frame={frame} at={at}>{pump && <Given picture={scenePictureKey("a4-rest", 1)} gods={props.gods ?? []} w={frame.w * at.k} h={frame.h * at.k} fit="fill" />}{!pump && <PageLife on="rest" lamp={<Art artKey="thing/rest" w={Math.round(frame.w * at.k)} h={Math.round(frame.h * at.k)} fit="fill" />} />}</PlacePicture>
          </div>
          {velvet && <Person who={{ ...HOME_PEOPLE.velvet, shadow: false }} x={room.w * 0.765} feet={room.h + 6} h={Math.round(340 * at.k)} />}
          {props.children}
          {hung.map(({ t, px, x, top: y }) => {
            const does: Placed["does"] = t.once ? { looks: t.k, onLook: look } : { takes: t.k };
            const tall = pump ? px : foot - y;
            return (
              <PlacedThing key={t.k} x={x} foot={pump ? y + px : foot} wide={px} tall={tall} under={under} wordOver={pump} letter={wordSize(at.k)} hangs away={up === t.k} label={`${t.word}. ${t.tip.line}`} tip={t.tip} control={`rest-${t.name}`} moveOn={t.name} word={<>{t.word}{t.gives}</>} does={does}>
                <ThingPicture art={t.art} px={px} hangs />
              </PlacedThing>
            );
          })}
        </div>
      )}
    />
  );
}
/** The share of each picture's height at which the thing in it ends. */
const HANGS: Readonly<Record<RestThing["name"], number>> = { rest: 0.75, upgrade: 0.99 };
