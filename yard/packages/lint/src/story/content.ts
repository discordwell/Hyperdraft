// A built game's content read as a `Story`, so the story checks can read what a run would show (DESIGN 6.2: rules 1,
// 9, 10 and 12 are read again at A4, F1 and the manifest). It holds what the content carries: the cases with their
// slots, ways in and out, lines, bystanders, fighters and optional steps; the people; the seams as the acts and the
// economy make them; and every string in the content. It holds no facts, wants, villain, objects or collectible, and
// says so in `carries`, so the checks that need them read the bible only.
//
// What the content alone cannot say comes in `extras`, from the harness: which painting the client shows for each
// person and enemy (its catalog), the faces a fighter can wear, the telling between cases, the strings of the client
// and the wiki, and the bible's chronology. Nothing here names a game.

import type { CaseDef, Content, Effect, EnemyDef, Game, LeadDef, Line as CoreLine, PersonDef } from "../../../core/src/index.ts";
import type { Line, Pay, Part, Person, Scene, SeamStep, Shown, Slot, Story } from "./types.ts";
import { METHOD } from "./types.ts";

/**
 * One cast painting as the client shows it: whose it is, and the file shown (its own, or one it borrows). `owner`: the
 * file is this id's own painting though it bears another name (a person who speaks with a bust named for them).
 */
export type ShownPicture = { readonly id: string; readonly kind: "enemy" | "person" | "bust"; readonly file: string; readonly owner?: boolean };

export type ContentExtras = {
  readonly game: string;
  readonly pictures?: readonly ShownPicture[];
  /** Names for painting ids the content's people do not hold (a bust named "leon" is Leon Hatch). */
  readonly names?: Readonly<Record<string, string>>;
  /** A fighter drawn with a person's face when shown under that person's name (the Debtor as June Lacey). */
  readonly faces?: readonly { readonly kind: string; readonly name: string; readonly file: string }[];
  /**
   * The telling between cases (BUILD-WORDS W5, W6): each case's close by case id, its one speech said by the face beside
   * it (empty where its picture carries it) and a second speech after it; and each lead card's speech by lead id, said
   * by whoever brought the lead (a card whose title says it has none).
   */
  readonly telling?: {
    readonly cases: Readonly<Record<string, { readonly close: Line; readonly answer?: Line }>>;
    readonly cards: Readonly<Record<string, Line>>;
  };
  /**
   * The safe place an act's day 1 opens on before its first case, by act, as the telling gives it: what the place shows.
   * The content cannot say it: the engine starts day 1 on its case, and a client may hold it in a place first. The first
   * game's names none: its day 1 goes from the act's opening straight to the case (BUILD-WORDS W3, WORDS rule 8).
   */
  readonly safe?: Readonly<Record<number, string>>;
  readonly strings?: Story["strings"];
  readonly chronology?: Story["chronology"];
  /** The bible's entries of one person under two names (`Story.onePerson`), which the content cannot say. */
  readonly onePerson?: Story["onePerson"];
};

/**
 * The pays of an optional step's reward: gold, a heal, a card, a tip (the act's next elite brought forward, or its gold:
 * rule 187); a flag is not a pay. Until HI-A (2026-12-09) a tip was not read, so a tipped step was listed as paying
 * nothing (the first game's Rosa's tip and The night wire, her-mark-4a.md).
 */
export function paysOf(effect: Effect): { readonly pays: readonly Pay[]; readonly sets: readonly string[] } {
  const pays: Pay[] = [];
  const sets: string[] = [];
  for (const op of effect as readonly Record<string, unknown>[]) {
    if (op["op"] === "heal") pays.push({ kind: "heal", amount: typeof op["amount"] === "number" ? op["amount"] : 0 });
    else if (op["op"] === "tip") pays.push({ kind: "tip" });
    else if (op["op"] === "reward") {
      const g = op["grant"] as Record<string, unknown> | undefined;
      pays.push({ kind: g?.["grant"] === "gold" ? "gold" : "card", ...(typeof g?.["amount"] === "number" ? { amount: g["amount"] } : {}) });
    } else if (op["op"] === "setFlag") sets.push(String(op["flag"]));
    else if (op["op"] === "if") {
      const inner = paysOf([...((op["then"] as Effect | undefined) ?? []), ...((op["else"] as Effect | undefined) ?? [])]);
      pays.push(...inner.pays);
      sets.push(...inner.sets);
    }
  }
  return { pays, sets };
}

/** Every string in a value, with its path; content under cases, leads, flags and people is story text. */
function stringsIn(value: unknown, path: string, out: { path: string; text: string; story: boolean }[], story: boolean): void {
  if (typeof value === "string") {
    if (/\s/.test(value.trim())) out.push({ path, text: value, story });
  } else if (Array.isArray(value)) value.forEach((v, i) => stringsIn(v, `${path}[${i}]`, out, story));
  else if (typeof value === "object" && value !== null) for (const [k, v] of Object.entries(value)) stringsIn(v, `${path}.${k}`, out, story);
}

const STORY_TABLES = new Set(["cases", "leads", "flags", "people", "acts"]);

/** Every enemy a value summons under a name (rule 146 with the summon's own cast): Night Court's Mack as Leon Hatch. */
function summonsIn(value: unknown, out: { enemy: string; names: string[] }[], seen = new Set<unknown>()): void {
  if (typeof value !== "object" || value === null || seen.has(value)) return;
  seen.add(value);
  if (Array.isArray(value)) { for (const v of value) summonsIn(v, out, seen); return; }
  const o = value as Record<string, unknown>;
  const cast = o["cast"] as { cast?: string; name?: string; choices?: { name: string }[]; fallback?: string } | undefined;
  if (o["op"] === "summon" && typeof o["enemy"] === "string" && cast !== undefined && cast !== null)
    out.push({ enemy: o["enemy"], names: cast.cast === "fixed" ? [cast.name ?? ""] : [...(cast.choices ?? []).map((c) => c.name), ...(cast.fallback === undefined ? [] : [cast.fallback])] });
  for (const v of Object.values(o)) summonsIn(v, out, seen);
}

export function viewOfGame(game: Game, extras: ContentExtras): Story {
  const c: Content = game.content;
  const people = Object.values(c.people);
  // The tables by plain string: the ids a picture or a telling gives are not branded.
  const enemies = c.enemies as Readonly<Record<string, EnemyDef>>;
  const byPerson = c.people as Readonly<Record<string, PersonDef>>;
  const leads = c.leads as Readonly<Record<string, LeadDef>>;
  const enemyName = (id: string) => enemies[id]?.name ?? id;
  const personName = (id: string) => byPerson[id]?.name ?? id;

  // The cast: the content's people, and anyone else a painting or a face names.
  const cast = new Map<string, Person>(people.map((p) => [p.id, { id: p.id, name: p.name, role: "minor" }]));
  for (const pic of extras.pictures ?? []) if (pic.kind === "bust" && !cast.has(pic.id)) cast.set(pic.id, { id: pic.id, name: extras.names?.[pic.id] ?? pic.id, role: "minor" });
  for (const f of extras.faces ?? []) {
    const known = [...cast.values()].some((p) => p.name.toLowerCase() === f.name.toLowerCase());
    if (!known && !/^an?\s/i.test(f.name)) cast.set(f.name.toLowerCase().replace(/[^a-z]+/g, "_"), { id: f.name.toLowerCase().replace(/[^a-z]+/g, "_"), name: f.name, role: "minor" });
  }
  const castByName = new Map([...cast.values()].map((p) => [p.name.toLowerCase(), p.id]));

  // Each enemy kind's painting as the client shows it, and the faces it can wear.
  const shownFile = new Map((extras.pictures ?? []).map((p) => [`${p.kind}:${p.id}`, p.file]));
  const idleOf = (enemy: string) => shownFile.get(`enemy:${enemy}`) ?? `char.${enemy}.idle`;
  const faceOf = (enemy: string, name: string) => (extras.faces ?? []).find((f) => f.kind === enemy && f.name === name)?.file;

  // Slots from the acts.
  const leadCases = (lead: string): readonly string[] => {
    const l = leads[lead];
    if (l === undefined) return [];
    return l.target.kind === "case" ? [l.target.case] : l.target.routes.map((r) => r.case);
  };
  const slotOf = new Map<string, { slot: Slot; day: number; group?: string }>();
  const followed = new Set(Object.values(c.cases).flatMap((x) => x.followUps.flatMap(leadCases)));
  for (const a of c.acts) {
    // An act that opens on its board brings its first case on a lead (rule 107): a case of the pool, not a forced one.
    if (a.opensOn === undefined) for (const id of a.coldOpens) slotOf.set(id, { slot: "cold-open", day: 1, group: `a${a.act}.cold-open` });
    for (const v of [...a.boss.variants.map((x) => x.case), a.boss.fallback]) slotOf.set(v, { slot: "boss", day: 12, group: `a${a.act}.boss` });
    // Rule 107: the act's late case, on the act's last day but one.
    if (a.lateCase !== undefined) slotOf.set(a.lateCase, { slot: "late", day: c.economy.daysPerAct - 1 });
    for (const id of leadCases(a.midpoint)) slotOf.set(id, { slot: "midpoint", day: 4 });
    for (const lead of a.elites) for (const id of leadCases(lead)) if (!slotOf.has(id)) slotOf.set(id, { slot: "elite", day: 3 });
    for (const lead of a.street) for (const id of leadCases(lead)) if (!slotOf.has(id)) slotOf.set(id, { slot: "street", day: 2 });
  }

  const lineOf = (l: CoreLine): Line => ({ by: l.who.by === "augie" ? "augie" : l.who.by === "person" ? l.who.person : (l.who.cast ?? l.who.enemy), text: l.says });

  // The leads whose card brings each case, in the content's order. A split lead's two routes stand in for each other, as
  // a group: following one closes the other (rule 147), so its one card is read once.
  const cardsTo = new Map<string, string[]>();
  for (const l of Object.keys(leads)) for (const id of leadCases(l)) cardsTo.set(id, [...(cardsTo.get(id) ?? []), l]);
  const routes = new Map(Object.values(leads).flatMap((l) => (l.target.kind === "split" ? l.target.routes.map((r) => [r.case as string, `lead.${l.id}`] as const) : [])));
  /**
   * A case's way in, as the screens tell it since the case card went (BUILD-WORDS W3, W5; VOICE.md's screens): the
   * speech of a lead card that brings it, by whoever brought the lead, else that card's title, which a card with no
   * speech shows alone; for a case no card brings, the line its fight opens on, by someone in the room, else its name
   * over the fight's first frame. A title or a name is the screen's narration.
   */
  const wayIn = (k: CaseDef, cards: Readonly<Record<string, Line>>): Line => {
    const by = cardsTo.get(k.id) ?? [];
    const said = by.map((l) => cards[l]).find((x) => x !== undefined);
    if (said !== undefined) return said;
    if (by.length > 0) return { by: "narrator", text: leads[by[0]!]!.title };
    return k.opening === null ? { by: "narrator", text: k.name } : lineOf(k.opening);
  };

  const scenes: Scene[] = Object.values(c.cases).map((k: CaseDef): Scene => {
    const s = slotOf.get(k.id) ?? { slot: followed.has(k.id) ? ("follow-up" as const) : ("pool" as const), day: 2, ...(routes.has(k.id) ? { group: routes.get(k.id)! } : {}) };
    const told = extras.telling?.cases[k.id];
    const shows: Shown[] = [];
    for (const p of [...k.people, ...k.beats.flatMap((b) => b.people ?? [])]) shows.push({ picture: p.figure ?? shownFile.get(`person:${p.who}`) ?? `person.${p.who}`, as: personName(p.who) });
    for (const slot of [...k.enemies, ...k.waves.flatMap((w) => w.enemies)]) {
      const names = slot.cast === null ? [enemyName(slot.enemy)] : slot.cast.cast === "fixed" ? [slot.cast.name] : [...slot.cast.choices.map((x) => x.name), slot.cast.fallback];
      for (const n of names) shows.push({ picture: faceOf(slot.enemy, n) ?? idleOf(slot.enemy), as: n, kind: slot.enemy });
    }
    const summoned: { enemy: string; names: string[] }[] = [];
    summonsIn([k, ...[...k.enemies, ...k.waves.flatMap((w) => w.enemies)].map((e) => enemies[e.enemy])], summoned);
    for (const x of summoned) for (const n of x.names) shows.push({ picture: faceOf(x.enemy, n) ?? idleOf(x.enemy), as: n, kind: x.enemy });
    // Without a telling, the case's own opening line is its way in, as the content alone can say it.
    const opening = extras.telling === undefined ? (k.opening === null ? null : { by: "augie", text: k.opening.says }) : wayIn(k, extras.telling.cards);
    // A fight line that is the way in is read there once.
    const fightOpens = k.opening === null || (extras.telling !== undefined && !cardsTo.has(k.id)) ? [] : [lineOf(k.opening)];
    const opt = k.optional === null ? undefined : { name: k.optional.name, ...paysOf(k.optional.reward) };
    return {
      key: k.id,
      title: k.name,
      act: k.act,
      slot: s.slot,
      day: s.day,
      ...(s.group === undefined ? {} : { group: s.group }),
      ...(opening === null ? {} : { opening }),
      ...(told === undefined ? {} : { close: told.close }),
      // A beat's line as it opens, and each of its steps' lines as the step fills (rule 175): a person says them too.
      lines: [...fightOpens, ...k.beats.flatMap((b) => [...(b.line === undefined ? [] : [lineOf(b.line)]), ...b.steps.flatMap((x) => (x.line === undefined ? [] : [lineOf(x.line)]))]), ...(told?.answer === undefined ? [] : [told.answer])],
      shows,
      ...(opt === undefined ? {} : { optional: opt }),
      fight: k.enemies.length > 0 || k.waves.length > 0,
    };
  });

  // A boss's forms (BossDef.variants that are one case under one name, its form chosen by what the run holds: the first
  // game's Ashworth House, ten forms by the kit) are one scene a run always sees, with every form's lines and pictures
  // once, under the fallback's key. Variants under names of their own (Act 1's three bosses) stay a group, one a run.
  for (const a of c.acts) {
    const name = c.cases[a.boss.fallback]?.name;
    const forms = [...new Set([...a.boss.variants.map((x) => x.case as string), a.boss.fallback])].filter((id) => c.cases[id as keyof typeof c.cases]?.name === name);
    if (forms.length < 2) continue;
    const of = forms.map((id) => scenes.find((x) => x.key === id)!);
    const first = of.find((x) => x.key === a.boss.fallback)!;
    const once = <T,>(xs: readonly T[], key: (x: T) => string): T[] => [...new Map(xs.map((x) => [key(x), x])).values()];
    const merged: Scene = {
      ...first,
      lines: once(of.flatMap((x) => x.lines ?? []), (l) => `${l.by}|${l.text}`),
      shows: once(of.flatMap((x) => x.shows ?? []), (sh) => `${sh.picture}|${sh.as ?? ""}|${sh.kind ?? ""}`),
    };
    delete (merged as { group?: string }).group;
    scenes.splice(scenes.indexOf(first), 1, merged);
    for (const x of of) if (x !== first) scenes.splice(scenes.indexOf(x), 1);
  }

  // Pictures: each painting's owner, then the tables' borrowings.
  const pictures: Story["pictures"][number][] = [];
  const owned = new Set<string>();
  const elsewhere: Story["elsewhere"][number][] = [];
  const own = (p: ShownPicture) => p.owner === true || p.file === (p.kind === "enemy" ? `char.${p.id}.idle` : `${p.kind}.${p.id}`);
  for (const p of (extras.pictures ?? []).filter(own)) {
    owned.add(p.file);
    if (p.kind === "enemy") pictures.push({ key: p.file, kind: p.id, ...(cast.has(p.id) ? { person: p.id } : {}) });
    else pictures.push({ key: p.file, ...(cast.has(p.id) ? { person: p.id } : {}) });
  }
  for (const f of extras.faces ?? []) {
    if (owned.has(f.file)) continue;
    owned.add(f.file);
    const person = castByName.get(f.name.toLowerCase());
    pictures.push({ key: f.file, kind: f.kind, ...(person === undefined ? { members: [f.name] } : { person, look: `person.${person}` }) });
  }
  for (const p of (extras.pictures ?? []).filter((x) => !own(x))) {
    if (!owned.has(p.file)) { owned.add(p.file); pictures.push({ key: p.file }); }
    elsewhere.push({ picture: p.file, as: p.kind === "enemy" ? enemyName(p.id) : (cast.get(p.id)?.name ?? p.id), ...(p.kind === "enemy" ? { kind: p.id } : {}), where: `the client's ${p.kind} table: ${p.id}` });
  }
  // A painting a scene shows that no table lists (an alternate figure) is the scene's own to say who it is.
  for (const s of scenes) for (const sh of s.shows ?? []) if (!owned.has(sh.picture)) { owned.add(sh.picture); pictures.push({ key: sh.picture }); }

  // An act's cutscenes (rule 186) as scenes: its closing, after its boss case's rewards, and its opening, after its card.
  // Each slot's every choice is read: a run shows one of them.
  const cutscene = (a: (typeof c.acts)[number], which: "closing" | "opening"): Scene | null => {
    const slots = a[which] ?? [];
    if (slots.length === 0) return null;
    const lines = slots.flatMap((slot) => slot.flatMap((choice) => (choice.says === null ? [] : Array.isArray(choice.says) ? (choice.says as readonly CoreLine[]) : [choice.says as CoreLine]).map(lineOf)));
    return { key: `a${a.act}.${which}`, title: `Act ${a.act}'s ${which}`, act: a.act, slot: "cutscene", day: which === "closing" ? 13 : 0, lines, fight: false };
  };
  const cutscenes = c.acts.flatMap((a) => [cutscene(a, "closing"), cutscene(a, "opening")].filter((x): x is Scene => x !== null));
  scenes.push(...cutscenes);
  const has = (key: string): boolean => cutscenes.some((x) => x.key === key);

  // Seams as the acts, the economy and the telling make them (rule 186): the boss's close, the rewards, the act's closing,
  // the heal, the next act's card and its opening, the safe place its day 1 opens on, then its first case. Until HI-A
  // (2026-12-09) the closing, the card with no line, the opening and the safe place were not read, so the first game's
  // seams were reported without them (her-mark-4a.md).
  const seams = c.acts.slice(1).map((a, i) => {
    const prev = c.acts[i]!;
    const safe = extras.safe?.[a.act] ?? (a.opensOn === undefined ? undefined : "the act's board");
    const steps: SeamStep[] = [
      { kind: "boss-close", scene: prev.boss.fallback },
      { kind: "rewards" },
      ...(has(`a${prev.act}.closing`) ? [{ kind: "closing" as const, scene: `a${prev.act}.closing` }] : []),
      { kind: "heal", regular: (a.healsIn ?? c.economy.bossHealMissing).regular / 10000, hard: (a.healsIn ?? c.economy.bossHealMissing).hard / 10000 },
      { kind: "act-card", words: a.card?.line ?? a.name },
      ...(has(`a${a.act}.opening`) ? [{ kind: "opening" as const, scene: `a${a.act}.opening` }] : []),
      ...(safe === undefined ? [] : [{ kind: "safe" as const, place: safe }]),
      ...a.coldOpens.map((id) => ({ kind: "case" as const, scene: id })),
    ];
    return { from: prev.act, to: a.act, steps };
  });

  const strings: { path: string; text: string; story: boolean }[] = [];
  for (const [k, v] of Object.entries(c)) stringsIn(v, `content.${k}`, strings, STORY_TABLES.has(k));
  const carries = new Set<Part>(["pictures", "cast", "lines", "optional", "seams", ...(extras.telling ? (["openings"] as const) : []), ...(extras.chronology ? (["chronology"] as const) : [])]);
  return {
    game: `${extras.game}'s content`,
    carries,
    spine: { villain: null, bosses: c.acts.map((a) => ({ act: a.act, boss: a.boss.fallback, scene: a.boss.fallback, why: [] })), must: [], turn: null },
    cast: [...cast.values()],
    facts: [],
    scenes,
    pictures,
    elsewhere,
    seams,
    objects: [],
    collectible: null,
    chronology: extras.chronology ?? null,
    limits: null,
    method: Object.fromEntries(METHOD.map((d) => [d, { taken: true }])) as Story["method"],
    strings: [...strings, ...(extras.strings ?? [])],
    ...(extras.onePerson === undefined ? {} : { onePerson: extras.onePerson }),
  };
}
