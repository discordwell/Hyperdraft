// What the theatre stands: every figure in its place, how it holds itself now, and the ground under them. The one reader
// of the game's state for the stage; what the theatre is told is this and the beats.

import type { DesignBox, StageFigure, StageScene } from "../../../../packages/shell/src/game.ts";
import type { EncounterView, EnemyView } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { beastsIn } from "../../mechanics/beasts.ts";
import { LOYS } from "../../mechanics/beasts/loy.ts";
import type { MoultView } from "../../mechanics/moult.ts";
import { viewOf } from "../../mechanics/moult.ts";
import type { Model } from "../engine.tsx";
import { kindBy } from "../../mechanics/shells.ts";
import { shellOf } from "../shells.ts";
import { HERO, began, encounterOf, enemyId, layoutOf, standing, weightOf } from "../table.tsx";
import type { Layout } from "../table.tsx";
import { beastOf } from "./beasts.ts";
import { hurdleAt } from "./reach.ts";
import { SUIT, lordOf, onKnees } from "./suit.ts";
import { SAME, inPit, numbered, pitOf } from "./told.ts";

/** The ground a fight is on, by the fight; else its act's own. What of it is painted is the leaf's to know (book/pictures.ts). */
const GROUNDS: Readonly<Record<string, string>> = {
  a1_antlion: "sand-pit", a1_stag: "fallen-oak", a1_hornet: "hollow-beech", a1_wallfish: "chalk-hole", a1_dor: "fallen-oak", a1_forty: "hollow-beech",
  a2_men: "hasp-street", a2_beetles: "hasp-street", a2_drill: "hasp-street", a2_door: "hasp-street", a2_locks: "hasp-street",
  a2_cellar: "hasp-kitchen", a2_tank: "hasp-kitchen", a2_thumb: "hasp-kitchen", a2_victualler: "hasp-kitchen",
  a2_nine: "hasp-front", a2_robber: "hasp-front", a2_upholsterer: "hasp-street", a2_porter: "hasp-front",
  // Out on the King's back whatever lives there, and the Barber-Surgeon, who is as pale as the walls of the house.
  a3_seam: "king-back", a3_coursers: "king-back", a3_kennels: "king-back", a3_vinegar: "king-back", a3_battery: "king-back", a3_stall: "king-back", a3_chair: "king-back", a3_back: "king-back",
  a3_tongue: "king-door", ...Object.fromEntries(LOYS.map((id) => [id, "king-door"])),
};
const OF_ACT: Readonly<Record<string, string>> = { a1: "hanger-wood", a2: "hasp-stair", a3: "king-stairs" };
/** Which fight has these foes, for the last page, which knows nothing else of it. */
const fightOf = (foes: string): string => Object.values(game.content.cases).find((c) => c.enemies.map((e) => e.enemy).join() === foes)?.id ?? "";
export function groundOf(enc: Pick<EncounterView, "enemies"> & Partial<Pick<EncounterView, "case">>): string {
  const id: string = enc.case?.id ?? fightOf(enc.enemies.map((e) => e.enemy).join()), own = GROUNDS[id] ?? OF_ACT[id.slice(0, 2)] ?? "hanger-wood";
  return `ground/${own}`;
}

/** The state of a beast that has a picture of its own, by the trait that says it is in it. */
const STATES: Readonly<Record<string, readonly [trait: string, pose: string]>> = { squire: ["cast", "dressed"], ked: ["on", "on"], chinch: ["full", "full"], blackbeetle: ["headless", "headless"], doorhead: ["openDoor", "open"] };

/** So many pairs and Forty-legs is drawn with few. */
const FEW = 5;
/** What of a foe its picture goes by. */
type Waiting = Pick<EnemyView, "enemy" | "block"> & { readonly intent: { readonly action: string } | null; readonly traits?: readonly { readonly id: string; readonly n?: number }[] };
/** The picture a beast waits in: by the move it shows, and by what is left of it. */
export function waits(e: Waiting): string {
  const live = (id: string): number | undefined => (e.traits ?? []).find((t) => t.id === id)?.n;
  const own = e.intent === null ? undefined : beastOf(e.enemy as string).holds?.[e.intent.action as string];
  if (e.enemy === "corpse_carrier") {
    const left = live("bodiesLeft") ?? 0;
    return left === 0 ? "bare" : left <= 2 ? "half" : "";
  }
  // It sheds as she does: the back half, and then the front.
  if (e.enemy === "slater") return e.block === 0 ? "bare" : e.intent?.action === "front" ? "" : (e.intent?.action as string | undefined) === "lunge" ? SAME : "whole";
  // Card for card: behind both claws while there is Shell on it.
  if (e.enemy === "loy_you") return e.block > 0 ? "plate" : "";
  // Holding what she has handed over up to a shoulder.
  if (e.enemy === "loy_squire") return (live("handed") ?? 0) > 0 ? "takes" : "";
  // Most of its legs are off.
  if (e.enemy === "forty_legs") return (live("pairsLeft") ?? FEW + 1) <= FEW ? "few" : "";
  // Its legs are counted, and each that is off is off in its outline.
  if (e.enemy === "loy_forty_legs") return ((n) => (n === undefined ? "" : String(n)))(live("pairsLeft"));
  // Once they have hatched they are no longer under it.
  if (e.enemy === "earwig" && live("eggs") === undefined) return "bare";
  const state = STATES[e.enemy as string];
  if (state !== undefined && (e.traits ?? []).some((t) => t.id === state[0])) return state[1];
  if (e.intent?.action === "shut" && (e.enemy === "number_nine" || e.enemy === "loy_number_nine")) return "shut";
  return own ?? "";
}

/** Where the hurdle stands on the page, or null while it halves nothing. */
export function hurdleIn(l: Pick<Layout, "figures" | "hers">, she: Pick<MoultView, "halved" | "cast" | "stand"> | null, shell: number): ReturnType<typeof hurdleAt> | null {
  const mine = l.figures.find((f) => f.id === HERO);
  return she?.halved === true && shell === 0 && mine !== undefined ? hurdleAt({ ...mine.feet, tall: mine.height }, l.hers, she.cast > 0, she.stand !== null) : null;
}

/** `framed`: the window the page stands in, for a game with a frame (fight.tsx `framedOf`). */
export function sceneOf(m: Model, box: DesignBox, framed: { readonly window: Layout["window"]; readonly bar: number } | null): StageScene | null {
  const o = m.shown ?? m.obs;
  const enc = encounterOf(o);
  if (o === null || enc === null) return null;
  const v = m.view?.encounter ?? null;
  const enemies = standing(enc, v);
  const l = layoutOf(box, enc, enemies, framed);
  const she = viewOf(enc);
  const shell = v?.block ?? enc.block;
  const loy = beastsIn(enc)?.loy, left = loy?.stands ?? null, next = loy?.runsFor ?? null;
  const steps = pitOf(enemies);
  // Who is somebody else once the step is told, and where he and what he climbed out of stand then.
  const later = o === m.obs ? null : encounterOf(m.obs), turns = later === null ? [] : enemies.filter((e) => (later.enemies.find((x) => x.uid === e.uid)?.enemy ?? e.enemy) !== e.enemy);
  const after = later === null || turns.length === 0 ? null : layoutOf(box, later, later.enemies, framed), shells = after === null ? [] : later!.enemies.filter((x) => !enc.enemies.some((e) => e.uid === x.uid));
  const goes = (e: { readonly uid: unknown }): Record<string, number> => {
    const to = after?.figures.find((f) => f.id === enemyId(e.uid as never)), shell = after?.figures.find((f) => shells.length === 1 && f.id === enemyId(shells[0]!.uid));
    return to === undefined || !turns.some((x) => x.uid === e.uid) ? {} : { then: numbered(later!.enemies.find((x) => x.uid === e.uid)!.enemy), thenAt: to.feet.x - l.stage.x, thenOn: to.feet.y - l.stage.y, thenTall: to.height, ...(shell === undefined ? {} : { leftAt: shell.feet.x - l.stage.x, leftTall: shell.height }) };
  };
  // It halves what they do as long as she is Soft (Hurdle.tsx).
  const hurdle = hurdleIn(l, she, shell);
  const fight = numbered(`${o.run.act}:${o.run.day}:${enc.case.id}`);
  return {
    rect: l.stage,
    backdrop: groundOf(enc),
    figures: l.figures.map((f): StageFigure => {
      const e = enemies.find((x) => enemyId(x.uid) === f.id);
      const has = (id: string): number => ((e ?? v ?? enc).statuses as Readonly<Record<string, number>>)[id] ?? 0;
      // The suit is as the lords in it are: on its knees with them, and Cracked where one is.
      const lords = e?.enemy === SUIT ? enemies.filter((x) => lordOf(x.enemy as string) !== undefined) : [], kneels = lords.length > 0 && onKnees(enemies);
      const states = { cracked: has("exposed") + lords.reduce((n, x) => n + x.statuses.exposed, 0), numb: has("shaken"), leaking: has("bleeding") };
      const mood: Record<string, number> = e === undefined
        ? { ...states, ...(hurdle === null ? {} : { hurdle: hurdle.x - l.stage.x, hurdleOn: hurdle.y - l.stage.y, hurdleWide: hurdle.w }), fight, begins: l.hers.to - l.stage.x, full: shell / Math.max(1, she?.holds ?? 30), old: Math.min((she as { readonly old?: number } | null)?.old ?? shell, shell) / Math.max(1, she?.holds ?? 30), soft: shell === 0 && v !== null && v.turn > 0 ? 1 : 0, ...(steps === null ? {} : ((p) => ({ sunk: p.sunk, over: p.up * f.height }))(inPit(steps, box.form === "phone"))), wears: numbered(shellOf(o.run)?.id ?? "-"), moults: she?.moults ?? 0, lost: she?.lost ?? 0, cast: she?.cast ?? 0, stand: she?.stand?.hp ?? 0, dead: she?.stand?.dead === true ? 1 : 0, heap: kindBy(shellOf(o.run)?.id).piles ? Math.min(3, Math.max(0, Math.ceil((she?.stand?.hp ?? 0) / Math.max(1, she?.holds ?? 30)) - 1)) : 0, hung: (she?.hung ?? 0) / Math.max(1, she?.holds ?? 30), red: enemies.reduce((n, x) => Math.max(n, (x.traits ?? []).find((t) => t.id === "red")?.n ?? 0), 0) }
        : { ...states, ...goes(e), health: (v?.enemies.find((x) => x.uid === e.uid)?.hp ?? e.hp) / Math.max(1, e.maxHp), ...(left !== null && (e.enemy as string).startsWith("loy") ? { stands: numbered(left) } : {}), ...((e.enemy as string).startsWith("loy_") && loy?.next != null ? { comes: numbered(loy.next) } : {}), ...((e.enemy as string) === "loy_open" && next !== null ? { runsFor: numbered(next.shell), left: e.hp / e.maxHp } : {}), pose: numbered(kneels ? "kneels" : waits(e)), kin: began(enc.case.id as string).filter((x) => x.enemy === e.enemy && x.uid < (e.uid as unknown as number)).length, shut: (e.traits ?? []).some((t) => t.id === "shutIn") ? 1 : 0, next: numbered(e.intent === null ? "-" : `${e.uid}:${e.intent.action as string}`), before: f.before, behind: f.behind, signX: f.intent.x - l.stage.x, signY: f.intent.y - l.stage.y };
      return { id: f.id, art: e === undefined ? "hero" : `enemy/${e.enemy}`, faces: f.id === HERO ? "right" : "left", feet: { x: f.feet.x - l.stage.x, y: f.feet.y - l.stage.y }, height: f.height, weight: e === undefined ? "medium" : weightOf(e.enemy), kind: "fighter", dark: false, mood };
    }),
    acting: null,
    bandTop: l.bandTop,
    mood: { health: (m.view?.hp ?? o.run.hp) / Math.max(1, o.run.maxHp) },
  };
}
