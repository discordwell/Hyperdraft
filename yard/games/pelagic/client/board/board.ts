// The fight as the water draws it: every fish with its order and what becomes of it, every kin with what it will do and
// whom it holds, each strike of the hunt's with its guards, the food, the two lives, and whether the turn wins or kills.
// Read from the observation and the engine's own answer to the plan (turn.tsx `outcomeOf`, `ahead`; the fall's
// `kinBlocks`), never worked out here. While END TURN plays, it is the turn that was promised, until the last of it has
// played (the undo check, 2026-12-21: the numbers switched to the next turn's as it began, so nobody could check one).

import type { EnemyView, IntentView } from "../../../../packages/core/src/index.ts";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { PlateNumbers } from "../../mechanics/fall/observe.ts";
import { plateOf } from "../../mechanics/fall/observe.ts";
import type { BlockWhy } from "../../mechanics/types.ts";
import { figureOf } from "../art.tsx";
import type { FollowerView, KinView, Model, OrderChoice, Outcome, PgObs, StrikeAhead, StrikePart, StrikeRef, TurnView } from "../shape.tsx";
import { FIG, mechOf } from "../shape.tsx";
import { foesInOrder, isBoss, isHunter, strikeOf } from "../table.tsx";
import { ahead, orderOf } from "../turn.tsx";

export type Fish = {
  readonly id: number;
  readonly fig: FigureId;
  readonly name: string;
  readonly art: string;
  readonly view: FollowerView;
  readonly order: OrderChoice;
  /** What its plate says: its numbers now, what it eats this turn in them. */
  readonly plate: PlateNumbers;
  readonly fresh: boolean;
  readonly tapped: boolean;
  readonly ate: number;
  readonly dies: "end" | "hunt" | null;
  readonly takes: number;
  readonly strike: { readonly n: number; readonly at: number | "h" } | null;
  /** What its strike carries past the kin that holds it. */
  readonly past: number;
  readonly parts: readonly StrikePart[];
  /** A hidden strike may yet change what becomes of it. */
  readonly doubt: boolean;
  /** The strike whose Beckon pulls it in front of Maren, with no order of hers. */
  readonly pulled: StrikeRef | null;
};

/** What a foe has said it will do. A kin that is Grabbed does nothing. */
export type Does = "strike" | "eat" | "grow" | "call" | "wait" | "hidden" | "nothing";

export type Kin = {
  readonly uid: number;
  readonly fig: FigureId;
  readonly name: string;
  readonly art: string;
  readonly view: KinView;
  readonly foe: EnemyView;
  readonly plate: PlateNumbers;
  readonly does: Does;
  readonly tapped: boolean;
  readonly dazzled: boolean;
  readonly grabbed: boolean;
  readonly holds: { readonly fish: number; readonly why: BlockWhy } | null;
  readonly dies: "end" | "hunt" | null;
  readonly takes: number;
  readonly ate: number;
};

export type Hunter = { readonly uid: number; readonly fig: FigureId; readonly name: string; readonly art: string; readonly boss: boolean; readonly foe: EnemyView; readonly hp: number; readonly max: number; readonly after: number; readonly dies: boolean; readonly does: Does; readonly ate: number };

/** A lane: a strike coming across the water at Maren, or a dark one of which only that it comes is known. */
export type Lane = StrikeAhead & { readonly fig: FigureId; readonly hidden: boolean; /** Its kin lies turned now: it wakes, and strikes, in the hunt's turn. */ readonly tapped: boolean };

export type Board = {
  /** The fight and turn it is of: a new one lets everyone settle. */
  readonly key: string;
  readonly turn: number;
  /** She may move her fish now. */
  readonly planning: boolean;
  /** END TURN is playing out what was promised. */
  readonly playing: boolean;
  readonly fish: readonly Fish[];
  readonly kin: readonly Kin[];
  readonly hunter: Hunter | null;
  readonly lanes: readonly Lane[];
  readonly food: { readonly now: number; readonly after: number; readonly eaten: number };
  readonly maren: { readonly hp: number; readonly max: number; readonly after: number; readonly bill: number };
  /** A hidden strike of the hunt's may do more than anything here says. */
  readonly doubt: boolean;
  readonly verdict: "wins" | "dies" | null;
  readonly ink: "stops" | "halves" | null;
  /** Her floor glows: a dark strike can be read. */
  readonly glowing: boolean;
  readonly outcome: Outcome | null;
};

/** A fish held over a place: the order it would take there. */
export type Held = { readonly follower: number; readonly order: OrderChoice };

/** Whether the replay that plays now is END TURN's: the page still presents the turn that was planned. */
export function playingOf(m: Pick<Model, "obs" | "shown" | "shell">): boolean {
  const was = m.shown;
  if (m.shell.replayKind === null || was === null || was.plan === null || was.screen.view !== "encounter") return false;
  const now = m.obs;
  return now === null || now.screen.view !== "encounter" || now.screen.turn !== was.screen.turn;
}

/** The observation the water is drawn from: the turn being played out, else the newest. */
export function boardObs(m: Pick<Model, "obs" | "shown" | "shell">): PgObs | null {
  if (playingOf(m)) return m.shown;
  return m.obs !== null && m.obs.screen.view === "encounter" ? m.obs : m.shown;
}

const eventOf = (i: IntentView | null, ev: string): boolean => i?.parts.some((p) => p.part === "mech" && p.ev === ev) === true;

function doesOf(e: EnemyView, grabbed: boolean): Does {
  if (grabbed) return "nothing";
  if (e.intentHidden === true) return "hidden";
  const i = e.intent;
  if (i === null || i.hesitate) return "nothing";
  if (i.parts.some((p) => p.part === "hit")) return "strike";
  if (eventOf(i, "eat")) return "eat";
  if (i.parts.some((p) => p.part === "arrives" || p.part === "call")) return "call";
  if (eventOf(i, "grow")) return "grow";
  return "wait";
}

/** The board of a fight page, or null off one. `held`: the fish in the hand and the order it would take where it is. */
export function boardOf(m: Pick<Model, "obs" | "shown" | "view" | "shell">, held: Held | null = null): Board | null {
  const playing = playingOf(m);
  const o = boardObs(m);
  const mech = mechOf(o);
  if (o === null || mech === null || o.screen.view !== "encounter") return null;
  const enc = o.screen;
  const t: TurnView | null = playing ? null : o.turn;
  const lifted = held === null || t === null ? null : ahead(t, held.follower, held.order);
  const plan = lifted ?? o.plan;
  const draft = plan?.draft ?? null;
  const out = plan?.outcome ?? null;
  const after = out?.after ?? null;
  const v = m.view?.encounter ?? null;
  const { fall } = mech;
  // A hunter that dies as her turn ends strikes no more, dark or not: nothing is left to doubt then.
  const chief = enc.enemies.find(isHunter);
  const over = chief !== undefined && after?.foes[chief.uid as number]?.dies === "end";

  const pulled = new Map((out?.strikes ?? []).flatMap((s) => s.guards.filter((g) => out!.pulled.includes(g.follower)).map((g) => [g.follower, s.ref] as const)));
  const fish = fall.followers.map((f): Fish => {
    const a = after?.followers[f.id];
    // One that strikes is as it strikes; another, as her turn ends.
    const body = out?.strikers[f.id] ?? a?.body ?? null;
    return {
      id: f.id,
      fig: FIG.follower(f.id),
      name: f.name,
      art: figureOf("follower", f.kind),
      view: f,
      order: draft === null ? { kind: "w" } : orderOf(draft, f.id),
      plate: body === null ? f.plate : plateOf(f.printed, body, f.damage),
      fresh: f.isNew,
      tapped: f.tapped,
      ate: a?.eats ?? 0,
      dies: a?.dies ?? null,
      takes: a?.takes ?? 0,
      strike: a?.strike ?? null,
      past: a?.past ?? 0,
      parts: out?.strikers[f.id]?.parts ?? [],
      doubt: a?.doubt === true && !over,
      pulled: pulled.get(f.id) ?? null,
    };
  });

  // While the turn plays, every foe it began with; else those the replay shows standing.
  const foes = foesInOrder(enc.enemies.filter((e) => playing || v === null || v.enemies.some((x) => x.uid === e.uid)));
  const hpNow = (e: EnemyView): number => v?.enemies.find((x) => x.uid === e.uid)?.hp ?? (playing ? 0 : e.hp);
  const kin = foes.flatMap((e): Kin[] => {
    const uid = e.uid as number;
    const view = fall.kin.find((k) => k.uid === uid);
    if (view === undefined) return [];
    const a = after?.foes[uid];
    const b = (plan?.blocks ?? []).find((x) => x.kin === uid);
    const st = e.statuses as Readonly<Record<string, number>>;
    const grabbed = (st["grabbed"] ?? 0) > 0;
    const ate = a?.eats ?? 0;
    return [{
      uid,
      fig: FIG.foe(uid),
      name: view.name,
      art: figureOf("foe", e.enemy as string),
      view,
      foe: e,
      plate: view.plate,
      does: doesOf(e, grabbed),
      tapped: view.tapped,
      dazzled: (st["dazzled"] ?? 0) > 0,
      grabbed,
      holds: b === undefined ? null : { fish: b.striker, why: b.why },
      dies: a?.dies ?? null,
      takes: a?.loses ?? 0,
      ate,
    }];
  });
  const h = foes.find(isHunter);
  const ha = h === undefined ? undefined : after?.foes[h.uid as number];
  const hunter: Hunter | null = h === undefined ? null : { uid: h.uid as number, fig: FIG.foe(h.uid as number), name: h.name, art: figureOf("foe", h.enemy as string), boss: isBoss(h), foe: h, hp: hpNow(h), max: h.maxHp, after: ha?.hp ?? h.hp, dies: ha !== undefined && ha.dies !== null, does: doesOf(h, false), ate: ha?.eats ?? 0 };

  const shown = out?.strikes ?? foes.flatMap((e): StrikeAhead[] => {
    const hit = e.intentHidden === true ? undefined : e.intent?.parts.find((p) => p.part === "hit");
    return hit === undefined || hit.part !== "hit" ? [] : [{ ref: strikeOf(e), foe: e.uid as number, amount: hit.perHit, times: hit.hits, flags: hit.flags ?? [], comes: true, lands: hit.perHit * hit.hits, reaches: 0, guards: [] }];
  });
  const lanes: Lane[] = foes.flatMap((e): Lane[] => {
    const uid = e.uid as number;
    const tapped = kin.some((k) => k.uid === uid && k.tapped);
    if (e.intentHidden === true) return [{ tapped, ref: strikeOf(e), foe: uid, amount: 0, times: 1, flags: [], comes: true, lands: 0, reaches: 0, guards: [], fig: FIG.foe(uid), hidden: true }];
    return shown.filter((x) => x.foe === uid).map((x) => ({ ...x, fig: FIG.foe(uid), hidden: false, tapped }));
  });

  const cut = draft?.ink === true || mech.ink.given ? mech.ink.cut : null;
  const wins = after !== null && hunter !== null && hunter.dies && after.hp > 0;
  return {
    key: `${o.run.act}:${o.run.map?.at ?? ""}:${hunter?.uid ?? 0}`,
    turn: enc.turn,
    planning: t !== null && t.spend?.open !== true,
    playing,
    fish,
    kin,
    hunter,
    lanes,
    food: { now: fall.fall, after: after?.fall ?? fall.fall, eaten: out?.huntEats ?? 0 },
    maren: { hp: m.view?.hp ?? o.run.hp, max: o.run.maxHp, after: after?.hp ?? o.run.hp, bill: cut === null ? 0 : mech.ink.next.health },
    doubt: after?.hidden === true && !over,
    verdict: after === null ? null : wins ? "wins" : after.hp === 0 ? "dies" : null,
    ink: cut === null || !cut.side ? null : cut.stop ? "stops" : "halves",
    glowing: fall.glowing,
    outcome: out,
  };
}
