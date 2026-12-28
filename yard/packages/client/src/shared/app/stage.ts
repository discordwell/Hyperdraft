// The stage as presented (rules 175, 179, 184; encounter v2 2.6; ui-v2 D12 to
// D17): the picture, the bystanders, the waiting figures, the tell and the line
// the screen shows now. Between replays it is the newest observation's. During
// a replay it moves as the events land, as the intents do (store.ts
// `intents`): the line goes with the action that started it (rule 175: "until
// your next action"), a beat's picture, people and line come with
// `beatOpened`, a wave's waiting figures and tell go with its `waveIn`, and the
// next tell shows with the intents (rule 179). So the cut, the restaging and
// the walk-in land on their own events, not at the replay's start. A step's
// line is said, and the bystanders whose `until` it is leave, as it fills
// (`stepFilled`; rules 175 and 184, Her Mark 4b: Dunne's shout at the rally,
// Hale's line at the gate, the strikers out of the water).
//
// The owner, 2026-12-04 (BRIEF 5.4): "the characters will need to change their
// positions relative to what they're doing", and "often this might mean
// changing the background."

import type { CaseId, Content, EncounterView, GameEvent, Line, Observation, Person, PersonId, Place, StageView, TellView, WaitingView } from "@yard/core";
import { peopleIn, placeAt } from "@yard/core";

export type StagePerson = { readonly who: PersonId; readonly name: string; readonly at: Person["at"]; readonly figure?: string };

export type PresentedStage = {
  readonly place: Place;
  readonly people: readonly StagePerson[];
  readonly waiting: readonly WaitingView[];
  readonly tell: TellView | null;
  readonly line: StageView["line"];
  /** Every line said since your last action, oldest first, `line` the last of them: they are shown one at a time (encounter/said.ts). */
  readonly said: readonly NonNullable<StageView["line"]>[];
};

const encOf = (obs: Observation | null): EncounterView | null => (obs !== null && obs.screen.view === "encounter" ? obs.screen : null);

/** The stage an encounter observation shows, or null off the encounter. */
export function stageOf(obs: Observation | null): PresentedStage | null {
  const enc = encOf(obs);
  if (enc === null) return null;
  return { place: enc.stage.place, people: enc.stage.people, waiting: enc.stage.waiting, tell: enc.scene.tell, line: enc.stage.line, said: enc.stage.line === null ? [] : [enc.stage.line] };
}

/** The stage once a replay has settled on `obs`: the newest observation's, which holds the last line alone, with the others `was` heard said. */
export function stageSettled(obs: Observation | null, was: PresentedStage | null): PresentedStage | null {
  const now = stageOf(obs);
  return now === null || was === null || now.line?.says !== was.line?.says ? now : { ...now, said: was.said };
}

/** The stage as a replay starts: the one before it, without its line, which the action that started the replay ends. */
export function stageAtReplay(before: Observation | null): PresentedStage | null {
  const s = stageOf(before);
  return s === null ? null : { ...s, line: null, said: [] };
}

/** Who is not called by his name yet (core `RunView.strangers`). */
type Strangers = Observation["run"]["strangers"];

/** The stage as case `id` opens, before anything is filled: its first beat's picture and people and its opening line. */
function openingStage(newest: PresentedStage | null, id: CaseId, content: Content, strangers: Strangers): PresentedStage | null {
  const def = content.cases[id];
  if (newest === null || def === undefined) return newest;
  const people = peopleIn(def, 0, () => false).map((p) => ({ who: p.who, name: strangers?.[p.who] ?? content.people[p.who]?.name ?? p.who, at: p.at, ...(p.figure === undefined ? {} : { figure: p.figure }) }));
  return { ...newest, place: placeAt(def, 0), people, ...(def.opening === null ? { line: null, said: [] } : says({ ...newest, said: [] }, content, def.opening, strangers)) };
}

/** `line` said on the stage, after whatever was said since your last action. */
function says(s: PresentedStage, content: Content, line: Line, strangers: Strangers): Pick<PresentedStage, "line" | "said"> {
  const now = { who: line.who, name: speakerName(content, line, strangers), says: line.says };
  return { line: now, said: [...s.said, now] };
}

function speakerName(content: Content, line: Line, strangers: Strangers): string {
  const w = line.who;
  if (w.by === "augie") return "Augie";
  if (w.by === "person") return strangers?.[w.person] ?? content.people[w.person]?.name ?? w.person;
  // Rule 146: an enemy shown under a fixed cast name speaks under it, as core's stage.line names him.
  return w.cast ?? content.enemies[w.enemy]?.name ?? w.enemy;
}

/** The stage once event `e` has landed; `newest` is the observation the replay ends on. */
export function stageOnEvent(s: PresentedStage | null, e: GameEvent, newest: Observation | null, content: Content): PresentedStage | null {
  const strangers = newest?.run.strangers;
  switch (e.e) {
    case "encounterStarted":
      // A new case: its picture, its people and its opening line (rule 175) as its first beat has them, whatever the
      // start's own triggers then fill: a run with Head Start and the evidence came to the Ball with "Serve the papers"
      // full, and the fight opened on its second beat, Ashworth never seen at the lectern (the 4d look, finding 2).
      return openingStage(stageOf(newest), e.case, content, strangers);
    case "beatOpened": {
      if (s === null) return stageOf(newest);
      const people = e.people === null ? s.people : e.people.map((p) => ({ who: p.who, name: strangers?.[p.who] ?? content.people[p.who]?.name ?? p.who, at: p.at, ...(p.figure === undefined ? {} : { figure: p.figure }) }));
      // A beat with no line of its own keeps the line the step that opened it said (core staging.ts: rule 175).
      return { ...s, place: e.place ?? s.place, people, ...(e.line === null ? {} : says(s, content, e.line, strangers)) };
    }
    case "stepFilled": {
      if (s === null) return s;
      const gone = new Set<PersonId>(e.leaves ?? []);
      const people = gone.size === 0 ? s.people : s.people.filter((p) => !gone.has(p.who));
      return { ...s, people, ...(e.line === undefined ? {} : says(s, content, e.line, strangers)) };
    }
    case "waveIn":
      if (s === null) return null;
      return { ...s, waiting: s.waiting.filter((w) => w.wave !== e.wave), tell: s.tell?.wave === e.wave ? null : s.tell };
    case "intent": {
      // Rule 179: the tell shows with the turn's intents, and the waiting figures' rims light with it. Who still waits
      // is the waves' own business: only a wave's `waveIn` takes its figures off.
      const enc = encOf(newest);
      if (s === null || enc === null) return s;
      return { ...s, tell: enc.scene.tell, waiting: s.waiting.map((w) => ({ ...w, due: enc.stage.waiting.some((x) => x.wave === w.wave && x.due) })) };
    }
    default:
      return s;
  }
}
