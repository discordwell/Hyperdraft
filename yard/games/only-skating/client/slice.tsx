// The slice of the shell's store (packages/shell/src/game.ts `Slice`; the client template's, T7 r1 unit engine,
// 2026-12-14). What a view holds before an action: the card picked up and waiting for its foe; a rest just taken, shown
// on its own page until the next step (or over the page the run went straight on to, until it is pressed); and how far
// the player has gone through the scenes the run plays now. The model is what a player may see, the numbers as
// presented, and those. A step clears the pick and the scenes gone through; a pick whose card left the hand goes; Escape
// lets go of it. The run is travelled on the map, which the observation holds, so a reload shows a map's scene again; a
// seam between acts is the step's log alone, so a reload keeps the seam not yet gone through (`kept`). During a replay it
// also holds what the replay has shown so far that the step's first observation does not: a debt's line said over the
// stage, and the line lost to a bail (T7 r2).

import type { Action, EndingPanel, EndingSlot, GameEvent } from "../../../packages/core/src/index.ts";
import type { Block, Delivered, Log, Slice } from "../../../packages/shell/src/game.ts";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { DEBT, DEBT_EV, LINE, LINE_EV } from "../mechanics/types.ts";
import type { Answer, Local, Said, SeamPicture, Shape } from "./shape.tsx";
import { ART, FIG, readHub } from "./shape.tsx";

const NONE: Local = { aim: null, rest: null, scene: 0, said: null, answer: null, seam: null, owes: false };

type Of<K extends GameEvent["e"]> = Extract<GameEvent, { readonly e: K }>;

/** Every event of a step's log, depth first. */
const flat = (xs: readonly (GameEvent | Block<GameEvent>)[]): GameEvent[] => xs.flatMap((x) => ("children" in x ? flat(x.children) : [x]));

/** A cutscene's picture as the shell's scene panel draws it: its art key, its lines by who says them, narration by none. */
export const pictureOf = (p: EndingPanel): SeamPicture => ({ picture: p.panel, lines: p.lines.map((l) => ({ by: l.narrated === true ? null : l.name, text: l.says })) });

/** The act card's words: the story's (`seams`, an `act-card` step), else the act's number and name. */
function actCardWords(act: number, name: string): string {
  const seam = story.seams.find((x) => x.to === act);
  const card = seam?.steps.find((x): x is Extract<typeof x, { readonly kind: "act-card" }> => x.kind === "act-card");
  return card?.words ?? `Act ${act}: ${name}`;
}

/** The next act's card: its place, its number and name, and the health the way between acts gave back. */
function actCard(act: number, name: string, heal: number): SeamPicture {
  return { picture: ART.plate(act), lines: [{ by: null, text: actCardWords(act, name) }, ...(heal > 0 ? [{ by: null, text: `You heal ${heal} on the way.` }] : [])] };
}

/**
 * The seam a step played between two acts (core rule 186: the ending act's closing, the heal between acts, the next act's
 * card and its opening; core run/days.ts `endDay`), as pictures over the page, or null for a step that ends no act.
 * T7 r2 (looker-rules 1): since T5 the acts place their seams, and the client drew none of them; the act's heal was
 * said as a rest she never took.
 */
export function seamOf(shown: Log<GameEvent>): readonly SeamPicture[] | null {
  const evs = flat(shown);
  const ended = evs.find((e): e is Of<"actEnded"> => e.e === "actEnded");
  const started = evs.find((e): e is Of<"actStarted"> => e.e === "actStarted");
  if (ended === undefined && started === undefined) return null;
  const from = ended === undefined ? 0 : evs.indexOf(ended);
  const to = started === undefined ? evs.length : evs.indexOf(started);
  const heal = evs.slice(from, to).reduce((n, e) => (e.e === "hp" && e.cause === "heal" && e.unit.unit === "player" && e.delta > 0 ? n + e.delta : n), 0);
  return [...(ended?.panels ?? []).map(pictureOf), ...(started === undefined ? [] : [actCard(started.act, started.name, heal)]), ...(started?.panels ?? []).map(pictureOf)];
}

/** A cutscene's pictures as the pack places them, each slot's first choice, named as core names them (core run/rewards.ts `panelsOf`). */
function slotPictures(slots: readonly EndingSlot[]): SeamPicture[] {
  const hero = game.words?.hero ?? "You";
  return slots.flatMap((slot) => {
    const pick = slot[0];
    return [
      {
        picture: pick.panel,
        lines: (pick.says === null ? [] : "who" in pick.says ? [pick.says] : pick.says).map((l) => {
          const who = l.who as { readonly by: string; readonly person?: string };
          const name = who.by === "person" ? (game.content.people[who.person as keyof typeof game.content.people]?.name ?? null) : hero;
          return { by: l.narrated === true ? null : name, text: l.says };
        }),
      },
    ];
  });
}

/** The seam after act `from` as the pack places it, for a frame of it (facts.tsx `seam:<act>`): no heal is said, none being played. */
export function seamFromContent(from: number): readonly SeamPicture[] | null {
  const acts = game.content.acts;
  const ended = acts.find((a) => a.act === from);
  const next = acts.find((a) => a.act === from + 1);
  if (ended === undefined || next === undefined) return null;
  return [...slotPictures(ended.closing ?? []), actCard(next.act, next.name, 0), ...slotPictures(next.opening ?? [])];
}

/** The debt's moments said over the stage (fight.tsx `SaidOver`), by the event's own name. */
const SAID: Readonly<Record<string, Said["ev"]>> = { [DEBT_EV.letOff]: "letOff", [DEBT_EV.told]: "told", [DEBT_EV.paid]: "paid" };

/**
 * What a cue says over the stage (T7 r1 p1 fixer, 2026-12-15; the lookers' found 1, 2 and 7): a debt's moment starts
 * a line, and the light moving on (a figure's turn) or the page cutting ends it; any other cue leaves it. A 720 that
 * let a debt go held the replay for the owner's line (LN264) with nothing drawn: the line lived only in the
 * screen reader's region.
 */
export function saidAt(d: Pick<Delivered<GameEvent>, "cue" | "beats">, said: Said | null, owes = false): Said | null {
  const c = d.cue;
  if (c.t === "event" && c.event.e === "mech") {
    if (c.event.by === DEBT) {
      const ev = SAID[c.event.ev];
      if (ev !== undefined) return { ev, n: c.event.n };
    }
    // A bail while she owes tells the Bailiff on the blow that makes it: core tells him as her next turn starts, a
    // whole turn of theirs later (T7 r2, first-timer 9: no line was drawn over the bail).
    if (owes && c.event.by === LINE && c.event.ev === LINE_EV.bailed) return { ev: "told", n: 1 };
  }
  if (said === null) return null;
  // The gods' line goes as the light moves on. A Bailiff told or a debt paid stays through their turn, to be read,
  // until her own turn or the page cuts (first-timer 9: each was gone as the next foe acted).
  const ends = said.ev === "letOff" ? d.beats.some((b) => b.beat === "turn" || b.beat === "cut") : d.beats.some((b) => b.beat === "cut" || (b.beat === "turn" && b.who === FIG.hero));
  return ends ? null : said;
}

/**
 * Whether a cue is the line's bail. From it on the line is drawn lost until the replay settles (T7 r2, looker-screen 2:
 * after a bail the line kept its three chips and 18 for about four seconds, into her next turn, while the step's first
 * observation was the page's).
 */
export const bailsAt = (d: Pick<Delivered<GameEvent>, "cue">): boolean => d.cue.t === "event" && d.cue.event.e === "mech" && d.cue.event.by === LINE && d.cue.event.ev === LINE_EV.bailed;

/** The gods' answer to a step on their offer: a gift taken, or walked on; null for any other step. */
export function answerOf(action: Action, key: string): Answer | null {
  if (action.t !== "mech") return null;
  const h = readHub(key);
  return h === null ? null : h.t === "take" ? "taken" : "refused";
}

/** Escape (`Slice.cancel`): the pick goes, or nothing is held. */
export const cancel = (l: Local): Local | null => (l.aim === null ? null : { ...l, aim: null });

/**
 * What a step healed the hero before a fight began in it, or null: a rest taken (a day off, a map's rest stop), and on
 * a run that goes straight on from a stop with one way on, the fight it came to in the same step (ask beast
 * T7-rest-seen: the rest happened off screen, the page opening on the next fight).
 */
export function healedBefore(shown: Log<GameEvent>): number | null {
  let heal = 0;
  // The heal between acts is the seam's, which its act card says (`seamOf`): no rest was taken (T7 r2, looker-rules 1).
  let between = false;
  const walk = (xs: readonly (GameEvent | Block<GameEvent>)[]): boolean => {
    for (const x of xs) {
      if ("children" in x) {
        if (walk(x.children)) return true;
        continue;
      }
      if (x.e === "encounterStarted") return true;
      if (x.e === "actEnded") between = true;
      if (x.e === "actStarted") between = false;
      if (!between && x.e === "hp" && x.cause === "heal" && x.unit.unit === "player" && x.delta > 0) heal += x.delta;
    }
    return false;
  };
  walk(shown);
  return heal > 0 ? heal : null;
}

/** A seam as a save keeps it, or null: pictures of an art key or none, each with lines of words. */
function seamRead(raw: unknown): readonly SeamPicture[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const ok = raw.every((p) => typeof p === "object" && p !== null && (typeof p.picture === "string" || p.picture === null) && Array.isArray(p.lines) && p.lines.every((l: unknown) => typeof l === "object" && l !== null && typeof (l as { text?: unknown }).text === "string"));
  return ok ? (raw as readonly SeamPicture[]) : null;
}

export const slice: Slice<Shape> = {
  init: () => NONE,
  model: (i) => ({ obs: i.obs, shown: i.shown, view: i.view, legal: i.legal, aim: i.local.aim, rest: i.local.rest, scene: i.local.scene, said: i.local.said, answer: i.local.answer, seam: i.local.seam ?? null, lost: i.local.lost === true, won: i.local.won ?? null, shell: i.shell }),
  update: (local, msg) => {
    switch (msg.t) {
      case "aim":
        return { ...local, aim: msg.card };
      case "drop":
        return { ...local, aim: null };
      case "rested":
        return { ...local, rest: { heal: msg.heal } };
      case "restSeen":
        return { ...local, rest: null };
      case "scene": {
        // The seam's pictures come first (views.tsx `overPictures`): gone on from its last, it is done, and the scenes
        // the map plays count from their first.
        const seam = local.seam?.length ?? 0;
        return seam > 0 && local.scene + 1 >= seam ? { ...local, seam: null, scene: 0 } : { ...local, scene: local.scene + 1 };
      }
      case "seamOf":
        return { ...local, seam: seamFromContent(msg.act), scene: 0 };
    }
  },
  // A rest taken opens the rest page with what it healed.
  onStep: (step) => {
    // A rest taken: a day off's, or a stop's whose step went straight on into what came next.
    const healed = step.action.t === "offDuty" && step.action.what === "rest" ? step.after.run.hp - step.before.run.hp : step.before.screen.view === "encounter" ? null : healedBefore(step.shown);
    // The scenes a step comes to are the step's own: none of their pictures has been gone on from yet.
    const owes = (step.before.owed?.owed.length ?? 0) > 0;
    // A fight won: the coin it paid, said on its reward (T7 r2, first-timer 12: the fight's 15 coin arrived with no word).
    const won = step.before.screen.view === "encounter" && step.after.screen.view === "reward" ? Math.max(0, step.after.run.gold - step.before.run.gold) : null;
    return { aim: null, rest: healed === null ? null : { heal: healed }, scene: 0, said: null, answer: answerOf(step.action, step.key as string), seam: seamOf(step.shown), owes, lost: false, won };
  },
  onCue: (d, local) => {
    const said = saidAt(d, local.said, local.owes === true);
    const lost = local.lost === true || bailsAt(d);
    return said === local.said && lost === (local.lost === true) ? local : { ...local, said, lost };
  },
  // Once the player can act, nothing is said over the stage any more: a line said is a moment of the replay, never a word at rest.
  onSettle: (obs, local) => ({ ...local, said: null, lost: false, aim: local.aim !== null && obs.screen.view === "encounter" && obs.screen.hand.some((h) => h.uid === local.aim) ? local.aim : null }),
  cancel,
  // A seam not yet gone through: core keeps it in the step's log alone, so a reload on it would lose it.
  kept: {
    write: (local) => ({ seam: local.seam ?? null }),
    read: (raw) => {
      const seam = typeof raw === "object" && raw !== null ? seamRead((raw as { readonly seam?: unknown }).seam) : null;
      return { ...NONE, seam };
    },
  },
};
