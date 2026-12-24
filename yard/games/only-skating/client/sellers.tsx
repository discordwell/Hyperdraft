// Who gives and who sells between fights: Wheels with the run's first parts, on a page of their own (the home; packet 7),
// and Velvet at the Rest (rest.tsx). The parts hang on the wall over the kerb she stands on, one of them for the taking, and
// the way on turns them all down. The gods come later (mechanics/debt/hub.ts `placeOf`).

import type { CSSProperties } from "react";
import { useDesignBox, useForm } from "../../../packages/shell/src/app/box.ts";
import type { ActionKey, Legal } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { story } from "../bible/story.ts";
import type { Part } from "./bolted.tsx";
import { BOLTED, Bolted } from "./bolted.tsx";
import { fitsOf } from "./fit.tsx";
import { TakeIt, useRaised } from "./raise.tsx";
import type { Shape, SkateObs } from "./shape.tsx";
import { unit, unitOf } from "./unit.ts";
import { Wall } from "./wall.tsx";
import { OnTail, Tail } from "./way-on.tsx";
import { WHEELS_BROAD, WheelsStands } from "./wheels-stands.tsx";

/**
 * A figure final's canvas, width for height (the look stands each figure at the foot of a canvas a little narrower than
 * tall, the room over its head left empty); each person's `shows` is the share of its canvas's height, from the foot,
 * that holds the figure, read off the look's finals (char.villain.sit; 2026-12-24).
 */
export const PERSON_CANVAS = { aspect: 0.85 } as const;

/**
 * The home's people, each by the look's final in its pose, and who it is when pointed at (T7 r2, first-timer 4: at the
 * first offer nobody on the screen was named, and Velvet read as the one offering, with nothing to say she sells the dark
 * gods' gifts). Velvet's shadow lies on the flags bigger than she is (story 7.5; packet 5, `velvet-shadow`). `body` is
 * how far across her canvas she herself is.
 */
export const HOME_PEOPLE = {
  velvet: { id: "villain", pose: "sit", who: "She sells the dark gods' blessings, to anybody.", shadow: true, shows: 0.76, body: 0.5 },
} as const;

/** A person of the stash, standing on its ground: named when pointed at, never a control. */
function HomePerson(props: { readonly id: string; readonly pose: string; readonly who: string; readonly shadow: boolean; readonly shows: number; readonly box: CSSProperties; readonly w: number; readonly h: number }) {
  const name = story.cast.find((c) => c.id === props.id)?.name ?? props.id;
  // Not focusable: a picture, never a control (dress is never drawn as one).
  const tip = useTip({ title: name, line: props.who }, { focusable: false });
  const key = `char/${props.id}/${props.pose}`;
  const canvasH = Math.round(props.h / props.shows);
  const figure = (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, bottom: 0, width: props.w, height: canvasH }}>
        <Art artKey={key} w={props.w} h={canvasH} fit="contain" style={{ objectPosition: "50% 100%" }} />
      </div>
    </div>
  );
  return (
    <div {...tip} data-person={props.id} style={{ position: "absolute", width: props.w, height: props.h, pointerEvents: "auto", ...props.box }}>
      {props.shadow && (
        // Her shadow, thrown up the wall behind her by the low light: her own figure, black, half again her size.
        <div aria-hidden="true" data-shadow-of={props.id} style={{ position: "absolute", inset: 0, transformOrigin: "50% 100%", transform: "translateX(-26%) scale(1.6) skewX(10deg)", filter: "brightness(0) blur(2px)", opacity: 0.75, pointerEvents: "none" }}>
          {figure}
        </div>
      )}
      {figure}
    </div>
  );
}

/** One of them, `h` tall, her feet at `feet` and herself `x` across. */
export function Person(props: { readonly who: Omit<(typeof HOME_PEOPLE)[keyof typeof HOME_PEOPLE], "shadow"> & { readonly shadow: boolean }; readonly x: number; readonly feet: number; readonly h: number }) {
  const p = props.who, w = Math.round((props.h / p.shows) * PERSON_CANVAS.aspect);
  return <HomePerson id={p.id} pose={p.pose} who={p.who} shadow={p.shadow} shows={p.shows} w={w} h={props.h} box={{ top: props.feet - props.h, left: Math.round(props.x - w * p.body) }} />;
}

/**
 * The first parts, in px of the page as drawn (unit.ts): the page's own size, Wheels's height, how far across she stands
 * and how far her hand reaches, the middle of the first part, from one to the next, how wide a slip is, and what stays bare
 * at the page's right end. On a desk they are up to `most` times as large as on any other page, less where the page is so narrow that she
 * would stand further left than `her`, and hang in the middle of the wall's height, `top` null: this is the first page of a
 * run, and what it asks is seen before a word of it is read (the lead, 2026-12-24).
 */
const HOME = {
  desk: { w: 1728, wheels: 540, x: 318, her: 250, reach: 156, first: 722, step: 292, least: 280, top: null, slip: 268, edge: 28, most: 1.34 },
  phone: { w: 844, wheels: 232, x: 96, her: 96, reach: 60, first: 290, step: 174, least: 168, top: 44, slip: 166, edge: 8, most: 1 },
} as const;

/** The first parts, given by Wheels out of her cart: each on its bolt on the wall, one of them hers, and the way past them. */
export function FirstParts(props: { readonly o: SkateObs; readonly parts: readonly Part[]; readonly legal: readonly Legal<Shape>[]; readonly room: { readonly w: number; readonly h: number }; /** The kerb's height, under it. */ readonly foot: number }) {
  const { o, parts, legal, room } = props, form = useForm(), z = HOME[form], page = useDesignBox(), raised = useRaised();
  const k = page === null ? 1 : unitOf(page), w = room.w / k, h = room.h - props.foot, n = parts.length;
  const keep = (relic: string): ActionKey | null => legal.find((l) => l.action.t === "takeRelic" && l.action.relic === relic)?.key ?? null;
  // On a wider page all of it stands in the middle; on a narrower one the parts are smaller and move together, and she steps back.
  const off = Math.max(0, (w - z.w) / 2), by = Math.max(1, Math.min(z.most, (w - 2 * off - z.edge - z.reach - z.her) / (z.slip + (n - 1) * z.step))), slip = z.slip * by;
  const step = Math.max(z.least * by, Math.min(z.step * by, (w - z.first - slip / 2 - z.edge) / Math.max(1, n - 1)));
  const first = Math.min(z.first + off, w - z.edge - slip / 2 - (n - 1) * step), x = Math.min(z.x + off, first - slip / 2 - z.reach);
  const top = z.top ?? (h / k - BOLTED[form].high * by) / 2;
  return (
    <>
      <Wall w={room.w} h={h} />
      <div data-region="reward" style={{ position: "absolute", left: 0, top: 0, width: room.w, height: h, overflow: "clip", ...unit(k) }}>
        <WheelsStands page="home" tall={z.wheels * k} turned style={{ position: "absolute", top: h - (z.wheels - 4) * k, left: (x - z.wheels * (WHEELS_BROAD.all - WHEELS_BROAD.left)) * k }} />
        <Bolted parts={parts} keep={keep} fit={fitsOf(o)} raised={raised} at={(i) => (first + i * step) * k} top={top * k} slip={z.slip} by={by} />
      </div>
      <TakeIt raised={raised}>
        <WayOut leave={legal.find((l) => l.action.t === "leaveRelic")?.key ?? null} />
      </TakeIt>
    </>
  );
}

/** The way on past the parts, taking none. */
function WayOut(props: { readonly leave: ActionKey | null }) {
  const tip = useTip({ title: "Walk on", line: "Take none of them." });
  return (
    <Tail>
      <ActionButton actionKey={props.leave} tip={tip} control="walk-on" moveOn="leave">
        <OnTail word="Walk on" />
      </ActionButton>
    </Tail>
  );
}
