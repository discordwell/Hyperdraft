// Wren in the bunk as a night passes (2026-12-23; ../nights.ts has its times): in to the bed and under the quilt, at the anvil
// with her hammer, or by the fire with the cards leaving her hand; the sparks of a blow, and the flames as a card goes in.
// Drawn over the bunk's painting (bunkhouse.ts), in its own texels.
//
// Regression (a run filmed 2026-12-24): she was gone from her ledge in one frame as the night began, came in from past the
// page's side, and in the morning nobody stood there until the next stop. She steps down off it, and back up with the light.

import { INK as I } from "../skin.tsx";
import { DUSK, NIGHT } from "../nights.ts";
import type { Night } from "../shape.tsx";
import { Actor, reachOf } from "./actor.ts";
import { moveOf } from "./acts.ts";
import type { Stamp } from "./batch.ts";
import { asleep, nightSpots, type Rooms } from "./bunkhouse.ts";
import { tallOf } from "./cast.ts";
import { MOTIONS, poseAt } from "./motions.ts";
import { surface } from "./paint.ts";
import { chance, chip, type View } from "./pieces.ts";
import { standWren } from "./stage.ts";
import { cached, type Raster } from "./voxels.ts";
import { REST, between, headOf, type Body, type Hands } from "./wren.ts";

/** How much darker the bunk stands once the light is gone, in steps of its inks; what glows stays as it is. */
export const DARK = "lamps-4";

const clamp = (u: number) => Math.min(1, Math.max(0, u));
const both = (u: number) => u*u*(3-2*u);

/** What she strikes with at the anvil, and how she throws, by the cards that do the same (acts.ts). */
const STRIKES = "delve_hammer", THROWS = "delve_crust";
/** Her hand is this far before her and over her feet as a card leaves it. */
const HAND = { x: 12, y: 27 } as const;
/** She stands this far before the fire's middle. */
const FROM_FIRE = 44;
/** Her way back at dawn: out of the bed, where she lay in it, and up to her ledge. ms at Normal from the morning. */
const DAWN = { up: 240, goes: 460 } as const;

const BARE: Hands = { lead: null, off: null };
/** The cards in her hand on her way to the fire. */
const CARDS: Hands = { lead: { kind: "slab", size: .55, ink: I.paper }, off: null };

/** Where a night is spent on a page of the bunk, in shares of its width and height: over her as she sleeps, the foot of the card on the anvil, her hand as a card leaves it, and the fire. */
export function nightPlaces(w: number, h: number, rooms: Rooms) {
  const { over, anvil, fire, by } = nightSpots(w, h, rooms);
  const share = ({ x, y }: { readonly x: number; readonly y: number }) => ({ x: x/w, y: y/h });
  return { asleep: share(over), anvil: share(anvil), hand: share({ x: fire.x-FROM_FIRE+HAND.x, y: by.y-HAND.y }), fire: share(fire) };
}

/** Where she stands on the page's ledge, in texels, and how large beside her size in the bunk. */
export type Ledge = { readonly x: number; readonly y: number; readonly k: number };

/** Where she spends the night so, on the bunk's ground. */
function spendsAt(on: Night, { before, anvil, fire, by }: ReturnType<typeof nightSpots>): { readonly x: number; readonly y: number } {
  if (on === "sleep") return { x: before.x, y: Math.round(before.y) };
  if (on === "burn") return { x: fire.x-FROM_FIRE, y: Math.round(by.y) };
  // The hammer's head comes down on what lies on the anvil.
  const hammer = moveOf(STRIKES), lands = headOf(poseAt(MOTIONS[hammer.motion], .5), hammer.length);
  return { x: anvil.x-reachOf(hammer), y: Math.round(anvil.y+lands.y) };
}

const wrenAt = (home: number) => new Actor({ home, tall: tallOf("hero"), cell: 1, spots: [], foe: () => null, foes: () => [] });

/** Her with her feet at `x` between her ledge and `spot`: over the ledge's edge first, then down, and as large as she is on each at its end. */
function stepsOff(stamp: Stamp, body: Body, hands: Hands, x: number, ledge: Ledge, spot: { readonly x: number; readonly y: number }) {
  const u = clamp((x-ledge.x)/(spot.x-ledge.x)), y = ledge.y+(spot.y-ledge.y)*u*(2*u-1), k = ledge.k+(1-ledge.k)*u;
  const sized: Stamp = (image, a, b, w, h, alpha) => stamp(image, x+(a-x)*k, y+(b-y)*k, w*k, h*k, alpha);
  standWren(sized, body, hands, x, y, { unit: 1, k: 1 }, 0, 1, u < .5 ? ledge.y : spot.y);
}

/** Her as she gets into the bed, `u` of the way from the ground before it: up off both feet, over on her back, and down on it. */
function intoBed(stamp: Stamp, body: Body, u: number, { before, bed }: ReturnType<typeof nightSpots>, x: number, floor: number) {
  const falls = u === 0 ? body : between(body, { ...REST, roll: -82, yaw: 30, look: 30, fx: 5, bx: 3, fy: 3, by: 2, hx: 12, hy: 21, gx: -11, gy: 20, s1: -30, s2: 30, shut: u > .7 ? 1 : 0 }, both(clamp(u*1.15)));
  standWren(stamp, falls, BARE, x+(bed.x-before.x)*u, floor+(bed.y-before.y)*u-22*Math.sin(Math.PI*u), { unit: 1, k: 1 }, 0, 1, u === 0 ? undefined : floor);
}

/** The morning after a night spent so: she is up, and goes back to her ledge. */
export class DawnScene {
  private readonly actor: Actor;
  private readonly spots: ReturnType<typeof nightSpots>;
  private readonly spot: { readonly x: number; readonly y: number };
  private readonly up: number;
  readonly on: Night;
  readonly ledge: Ledge;

  constructor(on: Night, w: number, h: number, rooms: Rooms, ledge: Ledge) {
    this.on = on;
    this.ledge = ledge;
    this.spots = nightSpots(w, h, rooms);
    this.spot = spendsAt(on, this.spots);
    this.up = on === "sleep" ? DAWN.up : 0;
    this.actor = wrenAt(ledge.x);
    this.actor.comes(this.spot.x, this.up, DAWN.goes);
  }

  /** `t`: ms at Normal from the morning. */
  draw(stamp: Stamp, t: number) {
    if (t < this.up) intoBed(stamp, REST, 1-t/this.up, this.spots, this.spot.x, this.spot.y);
    else stepsOff(stamp, this.actor.busy(t) ? this.actor.body(t) : REST, this.actor.hands(t), this.actor.x(t), this.ledge, this.spot);
  }
}

export class NightScene {
  private readonly actor: Actor;
  private readonly floor: number;
  /** What she still has to do, each at its time. */
  private readonly todo: { readonly at: number; readonly does: () => void }[];
  private readonly spots: ReturnType<typeof nightSpots>;
  readonly on: Night;
  readonly w: number;
  readonly h: number;
  readonly ledge: Ledge;
  /** Her in the bed, `lit` or not, breathing out and in. */
  private readonly asleep: (key: string) => Raster;

  constructor(on: Night, w: number, h: number, rooms: Rooms, ledge: Ledge) {
    this.on = on;
    this.w = w;
    this.h = h;
    this.ledge = ledge;
    this.asleep = cached(4, key => asleep(w, h, rooms, key.startsWith("lit"), key.endsWith("up")));
    this.spots = nightSpots(w, h, rooms);
    const { x: home, y: floor } = spendsAt(on, this.spots);
    this.floor = floor;
    this.actor = wrenAt(home);
    const act = (name: string, from: number, lands: number) => ({ at: from, does: () => this.actor.begin(name, { spot: null, lead: lands-from, on: [], blows: [], digs: 0, metal: null, nth: 1, stood: false, then: null }, from, null) });
    this.todo = [
      { at: 0, does: () => this.actor.comes(ledge.x, 0, NIGHT[on].by) },
      ...(on === "sit" ? NIGHT.sit.blows.map((blow, i) => act(STRIKES, i === 0 ? NIGHT.sit.by : NIGHT.sit.blows[i-1]!+50, blow)) : []),
      // A throw is half done as what is thrown has gone (motions.ts `throw`): it leaves her hand a third of the way in.
      ...(on === "burn" ? [act(THROWS, NIGHT.burn.by-60, NIGHT.burn.lets+70)] : []),
    ];
  }

  /** The night at `t`, ms at Normal from the press; `n`: how many cards burn. */
  draw(stamp: Stamp, t: number, n: number) {
    while (this.todo[0] !== undefined && this.todo[0].at <= t) this.todo.shift()!.does();
    const hands = this.on === "burn" && t < NIGHT.burn.lets ? CARDS : this.on === "burn" ? BARE : this.actor.hands(t);
    if (t < NIGHT[this.on].by) stepsOff(stamp, this.actor.body(t), hands, this.actor.x(t), this.ledge, { x: this.actor.ground.home, y: this.floor });
    else if (this.on === "sleep") this.sleeps(stamp, t);
    else standWren(stamp, this.actor.busy(t) ? this.actor.body(t) : REST, hands, this.actor.x(t), this.floor, { unit: 1, k: 1 });
    const v: View = { stamp, w: this.w, h: this.h, unit: 1, k: 1, floor: this.floor, t };
    if (this.on === "sit") NIGHT.sit.blows.forEach((blow, i) => this.sparks(v, t-blow, i));
    if (this.on === "burn") this.flares(v, Array.from({ length: n }, (_, k) => t-NIGHT.burn.catches-k*NIGHT.burn.next));
  }

  private sleeps(stamp: Stamp, t: number) {
    const { by, lies, dark } = NIGHT.sleep, { bed } = this.spots;
    if (t < lies) return intoBed(stamp, this.actor.body(t), clamp((t-by)/(lies-by)), this.spots, this.actor.x(t), this.floor);
    const up = t-lies < 110 || Math.floor((t-lies)/560)%2 === 1, gone = clamp((t-dark)/DUSK);
    const lie = (lit: boolean, alpha: number) => stamp(surface(this.asleep(`${lit ? "lit" : "dark"} ${up ? "up" : "down"}`), lit ? 0 : DARK), 0, 0, this.w, this.h, alpha);
    if (gone < 1) lie(true, 1);
    if (gone > 0) lie(false, gone);
    // The quilt lets out its down as she lands on it.
    const s = (t-lies)/1000;
    if (s < .5) for (let i = 0; i < 9; i++) chip({ stamp, w: this.w, h: this.h, unit: 1, k: 1, floor: this.floor, t }, i%3 ? I.paper : I.scarf, [bed.x+(chance(3, i)-.5)*70*s*2+(i-4)*3, bed.y-4-(30+30*chance(5, i))*s+70*s*s], i%2 ? 2 : 1, 1-(s*2)**2);
  }

  /** What flies off the anvil `s` ms after a blow, the third's most. */
  private sparks(v: View, s: number, blow: number) {
    const last = blow === 2, long = last ? 560 : 300;
    if (s < 0 || s >= long) return;
    const { x, y } = this.spots.anvil, u = s/1000;
    for (let i = 0; i < (last ? 26 : 11); i++) {
      const a = (chance(blow+1, i)-.5)*(last ? 150 : 110), b = (last ? 60 : 40)+chance(blow+7, i)*(last ? 90 : 50);
      chip(v, [I.flame, I.amber, I.lamp][i%3]!, [x+a*u, y-1-b*u+190*u*u], i%4 === 0 ? 2 : 1, 1-(s/long)**3);
    }
  }

  /** The fire takes a card each of `since` ms ago: its flames leap as high as the newest of them has them, and carry something up from each. */
  private flares(v: View, since: readonly number[]) {
    const { x, y } = this.spots.fire, { t } = v;
    const leap = Math.max(0, ...since.map((s) => (s < 0 ? 0 : s < 90 ? s/90 : 1-(s-90)/420)));
    for (let i = 0; i < 7; i++) {
      const tall = Math.round((8+22*chance(Math.floor(t/60), i))*leap*(1-Math.abs(i-3)*.16));
      if (tall < 2) continue;
      for (const [ink, wide, part] of [[I.amber, 4, 1], [I.flame, 2, .55]] as const) for (let b = 0; b < tall*part; b += 2) chip(v, ink, [x-14+i*4+(4-wide)/2+Math.round(Math.sin(t/70+b*.5+i)), y+2-b], 2, 1);
    }
    since.forEach((s, k) => {
      if (s < 0 || s >= 900) return;
      for (let i = 0; i < 12; i++) chip(v, i%3 ? I.amber : I.flame, [x+(chance(k+20, i)-.5)*26+Math.sin(s/110+i)*3, y-6-(34+46*chance(k+40, i))*s/1000], i%4 === 0 ? 2 : 1, 1-(s/900)**2);
    });
  }
}
