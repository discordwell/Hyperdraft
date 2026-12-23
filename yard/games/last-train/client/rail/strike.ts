// Train-side projectiles. The shell owns the contact flash, pose and number. This layer only sends a cut projectile from
// the striker's muzzle to the victim. All drawings are pooled when the scenery is made, so a blow never builds a shape.

import { Container, Graphics } from "pixi.js";
import type { Beat, FigureId } from "../../../../packages/shell/src/game.ts";
import { DRAW } from "../skin.tsx";
import { FIG } from "../shape.tsx";
import { blowOf, type BlowStep } from "./blow.ts";
import type { Going, Standing } from "./parts.ts";

/** Three 30 fps frames give the projectile a readable run without delaying the contact. */
const SHOT_MS = 90;
const MAX_SHOTS = 32;
const FAMILIES = ["slug", "steam", "coal", "shot"] as const;
type Family = (typeof FAMILIES)[number];
type Shot = { readonly root: Container; readonly parts: Readonly<Record<Family, Graphics>>; from: FigureId; to: FigureId; launch: number; land: number; family: Family; size: number; active: boolean };

/** The projectile's contact point, kept in the same place as the Last Train star's centre. */
export function shotDestination(from: Standing, to: Standing): { readonly x: number; readonly y: number } {
  const direction = to.x >= from.x ? 1 : -1;
  return { x: to.x - direction * to.w * 0.5, y: to.y - to.h * 0.5 };
}

/** Card kinds choose the projectile family. Unknown cards keep the iron slug, so new cards still have a visible shot. */
const FAMILY_BY_KIND: Readonly<Record<string, Family>> = {
  bellows: "steam", steam_hammer: "steam", scalding_jet: "steam", steam_curtain: "steam", pressure_valve: "steam", steam_whistle: "steam", condenser: "steam", runaway_boiler: "steam",
  hot_box: "coal", coal_shovel: "coal", well_done: "coal", firebox_blast: "coal", stokers_pride: "coal", handful_of_coal: "coal", branding_iron: "coal", powder_car: "coal", cinder: "coal", ash_hopper: "coal", ash_blanket: "coal", burnt_ends: "coal", rolling_blaze: "coal",
  buckshot: "shot", slag_shot: "shot", spark_shower: "shot", slingshot: "shot", rivet_gun: "shot", buffalo_gun: "shot",
};

export const projectileFamilyOf = (kind: string | null | undefined): Family => (kind == null ? "slug" : FAMILY_BY_KIND[kind] ?? "slug");

const clamp = (n: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, n));

/** The projectile starts before contact and reaches its victim on the contact frame at every replay pace. */
export const shotWindow = (attackAt: number, attackDur: number): { readonly launch: number; readonly land: number } => ({ launch: attackAt + Math.max(0, attackDur - SHOT_MS), land: attackAt + attackDur });

function familyFromArt(s: Standing | undefined): Family {
  const art = (s?.art ?? "").replace(/^car_/, "");
  return FAMILY_BY_KIND[art] ?? "slug";
}

function projectile(family: Family): Graphics {
  const g = new Graphics();
  // The muzzle is the drawing's origin. These cut slivers trail behind it, so the first frame starts at the muzzle.
  g.moveTo(-42, -6).lineTo(-17, -3).stroke({ color: DRAW.white, width: 4 });
  g.moveTo(-36, 6).lineTo(-15, 4).stroke({ color: DRAW.lamp, width: 4 });
  g.moveTo(-30, -12).lineTo(-14, -7).stroke({ color: DRAW.white, width: 3 });
  if (family === "steam") {
    g.circle(0, 0, 12).fill({ color: DRAW.white }).stroke({ color: DRAW.line, width: 3 });
    g.circle(19, -2, 9).fill({ color: DRAW.white }).stroke({ color: DRAW.line, width: 3 });
    g.circle(34, -6, 6).fill({ color: DRAW.steel }).stroke({ color: DRAW.line, width: 2 });
  } else if (family === "coal") {
    g.poly([-5, 0, 8, -9, 32, -7, 45, 0, 28, 10, 5, 8]).fill({ color: DRAW.soot }).stroke({ color: DRAW.line, width: 4 });
    g.poly([10, -3, 28, -5, 34, 1, 16, 4]).fill({ color: DRAW.lamp });
  } else if (family === "shot") {
    g.rect(-2, -4, 10, 8).fill({ color: DRAW.steel }).stroke({ color: DRAW.line, width: 2 });
    g.rect(16, -9, 11, 8).fill({ color: DRAW.steel }).stroke({ color: DRAW.line, width: 2 });
    g.rect(32, 1, 10, 8).fill({ color: DRAW.steel }).stroke({ color: DRAW.line, width: 2 });
  } else {
    g.moveTo(-6, -6).lineTo(26, -8).lineTo(38, 0).lineTo(26, 8).lineTo(-6, 6).closePath().fill({ color: DRAW.steel }).stroke({ color: DRAW.line, width: 4 });
    g.moveTo(24, -2).lineTo(37, 0).stroke({ color: DRAW.white, width: 3 });
  }
  g.visible = false;
  return g;
}

function shotOf(): Shot {
  const root = new Container();
  const parts = Object.fromEntries(FAMILIES.map((family) => [family, projectile(family)])) as Record<Family, Graphics>;
  root.addChild(...FAMILIES.map((family) => parts[family]!));
  root.visible = false;
  return { root, parts, from: "", to: "", launch: 0, land: 0, family: "slug", size: 1, active: false };
}

export class Strikes {
  /** Projectiles are over the figures so their body and streaks cannot disappear under a dog or carriage. */
  readonly front = new Container();
  private readonly shots: readonly Shot[] = Array.from({ length: MAX_SHOTS }, () => shotOf());
  private readonly onCar: (who: FigureId, step: BlowStep, at: number, blocked: boolean, partial: boolean) => void;
  private stage = 0;

  constructor(onCar: (who: FigureId, step: BlowStep, at: number, blocked: boolean, partial: boolean) => void) {
    this.onCar = onCar;
    for (const shot of this.shots) this.front.addChild(shot.root);
  }

  beat(b: Beat, t: number, dur: number, figures: readonly Standing[]): void {
    if (b.beat === "attack" && (b.who === FIG.hero || b.who.startsWith("car:"))) {
      const family = b.family ?? familyFromArt(figures.find((s) => s.id === b.who));
      for (const to of b.at) {
        const shot = this.shots.find((x) => !x.active);
        if (shot === undefined) break;
        const window = shotWindow(t, dur);
        shot.from = b.who;
        shot.to = to;
        shot.launch = window.launch;
        shot.land = window.land;
        shot.family = family;
        const damage = b.damage?.[to] ?? 6;
        const step = blowOf(damage);
        shot.size = clamp(step.size / blowOf(6).size, 0.72, 3);
        shot.active = true;
      }
      return;
    }
    if (b.beat !== "hit" || b.amount <= 0) return;
    const step = blowOf(b.amount);
    if (b.who === FIG.hero || b.who === FIG.engine || b.who.startsWith("car:")) this.onCar(b.who, step, t + (b.after ?? 0), b.blocked, b.partial === true);
  }

  frame(g: Going): void {
    this.stage = g.stage ?? g.clock;
    if (!g.moving) {
      this.clear();
      return;
    }
    for (const shot of this.shots) {
      if (!shot.active) continue;
      const a = g.standing.find((s) => s.id === shot.from);
      const b = g.standing.find((s) => s.id === shot.to);
      const u = (this.stage - shot.launch) / Math.max(1, shot.land - shot.launch);
      const live = g.moving && a !== undefined && b !== undefined && u >= 0 && u <= 1;
      shot.root.visible = live;
      if (live) {
        const direction = b.x >= a.x ? 1 : -1;
        const ax = a.x + direction * a.w * 0.42;
        const destination = shotDestination(a, b);
        const bx = destination.x;
        const ay = a.y - a.h * 0.5;
        const by = destination.y;
        const eased = u * u;
        shot.root.position.set(ax + (bx - ax) * eased, ay + (by - ay) * eased);
        shot.root.scale.set(g.scale * shot.size);
        shot.root.rotation = Math.atan2(by - ay, bx - ax);
        for (const family of FAMILIES) shot.parts[family]!.visible = family === shot.family;
      }
      if (this.stage > shot.land + 180) {
        shot.active = false;
        shot.root.visible = false;
      }
    }
  }

  clear(): void {
    for (const shot of this.shots) {
      shot.active = false;
      shot.root.visible = false;
    }
  }

  destroy(): void {
    this.clear();
    this.front.destroy({ children: true });
  }
}

export const SHOT_TRAVEL_MS = SHOT_MS;
