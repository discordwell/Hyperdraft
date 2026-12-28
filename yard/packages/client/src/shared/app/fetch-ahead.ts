// Fetches what the player can meet next while they look at what is up (assets/next.ts says what, assets/ahead.ts how): the
// title fetches the first scene, a fight the way home, the board every lead and the fight behind it. The code of what
// comes next goes with its pictures (parts.ts): the first scene's place by itself, then the fight's page, the title's picture and
// the fight's stage; behind the scene what the page knows of every other picture, and the wiki; the screens between fights
// before the pictures of them.

import type { Observation } from "@yard/core";
import { relicsOffered } from "@yard/core";
import type { Errand } from "../assets/ahead.ts";
import { ahead, pictureErrand } from "../assets/ahead.ts";
import type { Here } from "../assets/next.ts";
import { actCardKeys, filesOf, firstBeatKeys, inHand, nextFrom, receiptHead, smallCard } from "../assets/next.ts";
import { makeReady } from "../assets/ready.ts";
import { knowsAll, onLearnt, timesLearnt } from "../assets/resolve.ts";
import type { Later } from "./later.tsx";
import type { Cutscene } from "./seam.ts";
import type { Session } from "../session/session.ts";
import { afterRun } from "../../run/end/after.ts";
import { firstTime } from "../../run/starts.ts";
import { openingErrands, openingFirst, openingTold, untilTold } from "./opening-first.ts";
import { opensAlone } from "./first-beat.ts";
import { peopleFirst } from "./people-first.ts";
import { BETWEEN, END_PEOPLE, FIGHT, OPENING, PICTURES, STAGE, TITLE_PICTURE, WIKI } from "./parts.ts";
import type { Snapshot, Store } from "./store.ts";

const code = (name: string, part: Later<unknown>): Errand => ({ name, go: () => part.load(), alone: true });

/** The pictures of what a choice after a fight offers. */
function offeredIn(at: Observation["screen"]): string[] {
  if (at.view !== "reward") return [];
  const c = at.choice;
  if (c.choice === "card") return c.options.map((o) => `card/${o.card}`);
  if (c.choice === "thing") return c.options.flatMap((t) => (t.gives === "card" ? [`card/${t.card.card}`] : t.gives === "relic" ? [`relic/${t.relic}`] : []));
  return relicsOffered(c).map((r) => `relic/${r.relic}`);
}

/** The pictures of what a shop has out. */
const stockOf = (at: Observation["screen"] | undefined): string[] => (at?.view !== "fence" ? [] : [...at.cards.map((c) => `card/${c.card.card}`), ...at.relics.map((r) => `relic/${r.relic}`)]);

/** What the shop has out next, known from the fight before it on (session.ts `lookDayOff`); none on any other page. */
export function stockNext(session: Session | null): string[] {
  const view = session?.obs().screen.view;
  if (session === null || (view !== "board" && view !== "encounter")) return [];
  return stockOf((session.lookDayOff("fence") ?? session.lookClosedDayOff("fence"))?.screen);
}

/**
 * The painted files the page after a won fight stands on: the face on its receipt and what it offers. Regression (filmed on a
 * line of 75 KB a second, 2026-12-25): waited for by their paintings, 140 KB beside the page's own tune, two cards of three
 * came as empty frames six seconds after the last blow.
 */
export function rewardPictures(s: Snapshot): string[] {
  const head = s.encounter === null ? null : receiptHead(s.encounter.case.id);
  return s.obs === null ? [] : filesOf([...(head === null ? [] : [head]), ...offeredIn(s.obs.screen).map(smallCard)], s.obs.run.act);
}

const panels = (c: Cutscene | null): string[] => (c?.panels ?? []).map((p) => p.panel.replace(".", "/"));

/** What of a snapshot decides what comes next. */
export function hereOf(s: Snapshot): Here {
  const obs = s.obs;
  return {
    screen: s.screen,
    profile: s.profile,
    lesson: s.mode === "guided" || (s.screen !== "encounter" && s.coming === null && firstTime(s)),
    prologue: s.prologue,
    act: obs?.run.act ?? 1,
    // The snapshot keeps the last fight's names after it is over; the page he is on is not that fight's any more.
    encounter: s.screen === "encounter" ? s.encounter : null,
    deck: obs?.run.deck.map((c) => c.card) ?? [],
    offered: obs === null ? [] : offeredIn(obs.screen),
    seam: s.seam === null ? [] : [...panels(s.seam.plan.closing), ...(s.seam.plan.act === null ? [] : actCardKeys(s.seam.plan.act)), ...panels(s.seam.plan.opening)],
    dayOff: s.ask !== null,
    leads: obs?.screen.view === "board" ? obs.screen.leads.map((l) => l.lead) : [],
    reading: s.reading,
  };
}

export function installFetchAhead(store: Store): void {
  let was = "";
  let unheard = () => {};
  /** What the opening that is told now is told with; null while none is. */
  let story: readonly Errand[] | null = null;
  const follow = () => {
    const snap = store.getSnapshot();
    const tomorrow = store.currentSession()?.tomorrowsRoom() ?? undefined;
    const stock = stockNext(store.currentSession());
    const here = { ...hereOf(snap), stock, ...(tomorrow === undefined ? {} : { tomorrow }) };
    const now = [timesLearnt(), tomorrow, ...stock, here.screen, snap.coming, here.act, here.encounter?.case.id, here.prologue !== null, here.deck.length, here.reading, here.dayOff, ...here.seam, ...here.offered, ...here.leads].join(" ");
    if (now === was) return;
    was = now;
    unheard();
    const next = nextFrom(store.game, { ...here, after: afterRun(store.pageGame, snap) });
    // A run gone on with, and whoever ended the last one behind Augie on the title, may be in none of the opening's pictures.
    const pictured = knowsAll() ? [] : [code("the other pictures' tables", PICTURES)];
    const first = here.encounter === null && (snap.save.kind === "ok" || here.profile.beatenBy !== undefined) ? pictured : [];
    const title = code("the title's picture", TITLE_PICTURE);
    const pictures = filesOf(next.near, here.act).map(pictureErrand);
    const far = [code("the run's screens", BETWEEN), code("the wiki", WIKI), title, code("a run's end", END_PEOPLE), ...filesOf(next.far, here.act).map(pictureErrand)];
    // A run's opening: where it has the line to itself, before everything of the fight under it; else as soon as the fight
    // stands, which its first beat takes a picture of.
    if (here.prologue === null) {
      story = null;
      if (snap.coming === null) openingTold();
    } else story ??= openingErrands(filesOf(next.story ?? [], here.act), opensAlone());
    const tells = story === null ? [] : [{ ...code("the opening", OPENING), alone: false }, ...story];
    // Before a run the first scene's place has the line to itself, then what every run opens on, then each part of the code;
    // one that is asked for already opens before its place is seen. In a fight whose page is still to come its place has it,
    // for that is all he sees until then, and with it the hand he is dealt there, 8 KB a card; then the code of what is on screen, and the rest of the deck waits.
    const [enc, awaited] = [here.encounter, here.prologue === null && FIGHT.got() === null];
    const scenes = (keys: readonly string[]): Errand[] => filesOf(keys, here.act).map(pictureErrand);
    const seen = enc !== null ? (awaited ? [{ name: `the place of ${enc.case.id} and its hand`, go: () => Promise.all(scenes([enc.stage.place.plate, ...inHand(enc.hand.map((c) => c.card))]).map((p) => p.go())) }] : []) : snap.coming === null ? pictures.splice(0, 1) : [];
    const place = seen.map((p) => ({ ...p, alone: true }));
    const opens = here.encounter !== null ? [] : [{ name: "a run's first words", alone: true, go: () => Promise.all([OPENING.load(), ...filesOf(firstBeatKeys(here.profile), here.act).map((url) => pictureErrand(url).go())]) }];
    const scene = [...opens, code("the fight", FIGHT), ...(here.encounter === null ? [title] : []), code("the stage", STAGE), ...pictures];
    ahead.want([...first, ...place, ...(openingFirst() ? tells : []), ...scene], far, [...tells, ...pictured, ...(here.encounter === null ? [] : [code("the run's screens", BETWEEN)]), ...filesOf(next.soon, here.act).map(pictureErrand)]);
    // What he is offered next is a second away and holds the page up: it waits behind nothing. Nor do the pictures between
    // two acts, which come one after another.
    if (typeof Image !== "undefined") {
      void Promise.all(filesOf(here.offered.map(smallCard), here.act).map(makeReady)).then(() => filesOf(here.offered, here.act).forEach((url) => void makeReady(url)));
      void filesOf(here.seam, here.act).reduce((before, url) => before.then(() => makeReady(url)), Promise.resolve());
    }
    // Who stands in the scene goes with the stage that draws them, not after it; and after the fight's page, as the stage does.
    if (here.encounter !== null) {
      const errands = (keys: readonly string[]) => filesOf(keys, here.act).map(pictureErrand);
      const [bodies, rest] = [errands(next.now.filter((k) => k.startsWith("bodies/"))), errands(next.now.filter((k) => !k.startsWith("bodies/")))];
      // The stage is asked for first, then the bodies it draws: together they are what the scene waits for (people-first.ts).
      let over = false;
      const go = () => void (openingFirst() ? untilTold() : Promise.resolve()).then(() => {
        if (over) return;
        void peopleFirst().then(() => { for (const p of rest) void p.go(); });
        for (const p of bodies) void p.go();
      });
      const deaf = FIGHT.heard(() => { deaf(); go(); });
      unheard = () => { deaf(); over = true; };
      if (FIGHT.got() !== null) { deaf(); go(); }
    }
  };
  store.subscribe(follow);
  onLearnt(follow);
  follow();
}
