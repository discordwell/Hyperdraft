// Legal actions by name, and parsing a typed command back to one (Tier 2:
// "the legal actions by name"). Unit: protocol (U7).
//
// Names are built from the Observation alone, so a player is never told a
// name for something it cannot see.

import type { Action, CardFaceView, CardUid, EncounterView, Game, GameState, HubView, LegalAction, Observation, SettingView, StatusTable, Words, TypedAt } from "@yard/core";
import { actionKey, cardLabel, cardsForSale, cardUid, CHASSIS_WORDS, CLASSIC_STATUSES, endTurnKeyed, endTurnNames, facesTaken, moneyWord, observe, passSaid, playNames, relicsOffered, ruleCited, studyBackWord, sumSaid, thingSaid, enemyUid } from "@yard/core";

/** The words and statuses an observation names things by: the game's, or the chassis's for one built by hand. */
export type Vocabulary = { readonly words: Words; readonly statuses: StatusTable };

export function vocabularyOf(obs: Pick<Observation, "words" | "statuses">): Vocabulary {
  return { words: obs.words ?? CHASSIS_WORDS, statuses: obs.statuses ?? CLASSIC_STATUSES };
}

export type NamedAction = { readonly name: string; readonly legal: LegalAction };

/**
 * An action's key as the page's data gives it out (page.ts `Act.id`): with no ";" in it, which parts one command from the
 * next. Regression (a check of the data, 2026-12-25): an ink of Pelagic's, "mech:fall:ink:c17.c12;in=f8", sent after an act
 * that had changed the list, was cut at its ";", and the half before it was done, which is another ink.
 */
export const idOf = (key: string): string => key.replace(/[%;]/g, (c) => (c === ";" ? "%3B" : "%25"));
/** The key that an id stands for; a key as it is. */
const keyOf = (id: string): string => id.replace(/%(3B|25)/gi, (_, c: string) => (c === "25" ? "%" : ";"));

/**
 * A foe as a screen and the narration name it (Words.foeNumbers): its shown name (`shown`: its cast name, or its kind
 * with the cast in brackets) and its number, which a game of "twins" gives only where another foe standing (`others`,
 * by their shown names) has the same name. Typed actions always carry the number (the parser reads it).
 */
export function foeName(e: { readonly uid: number; readonly name: string; readonly cast: string | null }, others: readonly { readonly uid: number; readonly name: string; readonly cast: string | null }[], w: Pick<Words, "foeNumbers">, shown: string = e.cast ?? e.name): string {
  const twin = others.some((x) => x.uid !== e.uid && (x.cast ?? x.name) === (e.cast ?? e.name));
  return w.foeNumbers === "twins" && !twin ? shown : `${shown} ${e.uid}`;
}

type Lookup = {
  readonly card: (uid: number) => string;
  readonly enemy: (uid: number) => string;
  readonly step: (key: string) => string;
};

/** A step of the case, the optional one too, by its name. */
const stepNamed = (obs: Observation, key: string): string =>
  (obs.screen.view !== "encounter" ? undefined : [...obs.screen.beats.flatMap((b) => b.steps), ...(obs.screen.optional === null ? [] : [obs.screen.optional])].find((s) => s.key === key))?.name ?? key;

function lookupOf(obs: Observation): Lookup {
  const cards = new Map<number, string>();
  for (const c of obs.run.deck) cards.set(c.uid, `${cardLabel(c)} #${c.uid}`);
  const enemies = new Map<number, string>();
  if (obs.screen.view === "encounter") {
    for (const e of obs.screen.enemies) enemies.set(e.uid, `${e.cast ?? e.name} ${e.uid}`);
    for (const e of obs.screen.down ?? []) enemies.set(e.uid, `${e.cast ?? e.name} ${e.uid} (down)`);
    for (const f of obs.screen.rack ?? []) cards.set(f.card.uid, f.card.name);
  }
  return {
    card: (uid) => cards.get(uid) ?? `card #${uid}`,
    enemy: (uid) => enemies.get(uid) ?? `enemy ${uid}`,
    step: (key) => stepNamed(obs, key),
  };
}

/** What a play names besides its card and its foe, in the module's words, after them (core Observation.playNames). */
const wayOf = (obs: Observation, legal: LegalAction): string => ((way) => (way === undefined ? "" : ` ${way}`))(obs.playNames?.[legal.key]);

/** The card on the same tray, which comes with what is bought (content `FenceDef.trays`). */
const beside = (item: { readonly with?: CardFaceView }): string => (item.with === undefined ? "" : ` with ${cardLabel(item.with)}`);

/**
 * What core's choice of cards to use up does to one, as its lines say it: "use up" where a game has a word of its own for a
 * card used up (Words.exhaust), else the chassis's "exhaust". Regression (2026-12-23): The Beast said "exhaust no more", a
 * word none of its pages has.
 */
export const useUpVerb = (w: Words): string => (w.exhaust === undefined ? "exhaust" : "use up");

function nameOf(obs: Observation, look: Lookup, legal: LegalAction, w: Words): string {
  const screen = obs.screen;
  const a = legal.action;
  switch (a.t) {
    case "play":
      return `${screen.view === "encounter" && screen.rack?.some((f) => f.card.uid === a.card) === true ? "ask" : "play"} ${look.card(a.card)}${a.target === null ? "" : ` -> ${look.enemy(a.target)}`}${wayOf(obs, legal)}`;
    case "answer": {
      const gold = screen.view === "encounter" ? screen.enemies.find((e) => e.uid === a.enemy)?.answer?.gold : undefined;
      return a.card === null ? `pay ${look.enemy(a.enemy)} ${gold == null ? moneyWord(w) : sumSaid(w, gold)}`.replace(/ +/g, " ") : `answer ${look.enemy(a.enemy)} with ${look.card(a.card)}${a.ahead === true ? " for next turn" : ""}`;
    }
    case "endTurn": {
      // The defining module's name for its payload, which the observation carries by the end's key (core observe
      // endTurnNames), or by the key of the same end without the hand laid so.
      const said = obs.endTurnNames?.[legal.key] ?? obs.endTurnNames?.[actionKey({ t: "endTurn", payload: a.payload })] ?? (a.payload === "" ? "end turn" : `end turn: ${a.payload}`);
      return a.hand === undefined ? said : `${said}, ${a.hand.map(look.card).join(" + ")} first`;
    }
    case "scryPlace": {
      const pending = screen.view === "encounter" && screen.pending?.choice === "scryPlace" ? screen.pending : null;
      // A look that takes one card (core Choice `take`) is named by the card taken.
      if (pending?.take === 1 && a.window.length === 1) return `take ${look.card(a.window[0]!)}`;
      const shown = pending === null ? [] : [...pending.window, ...pending.revealed].map((c) => c.uid);
      const out = shown.filter((u) => !a.window.includes(u));
      const keep = a.window.length === 0 ? "scry: keep nothing" : `scry: keep ${a.window.map(look.card).join(", ")}`;
      return out.length === 0 ? keep : `${keep}; discard ${out.map(look.card).join(", ")}`;
    }
    case "chooseCard": {
      const pending = screen.view === "encounter" ? screen.pending : null;
      if (pending?.choice !== "exhaustFromHand") return `put on top ${look.card(a.card)}`;
      return `${pending.own?.pick ?? useUpVerb(w)} ${look.card(a.card)}${a.on !== undefined ? ` on ${look.step(a.on)}` : a.to !== undefined ? ` on ${look.enemy(a.to)}` : ""}`;
    }
    case "chooseStep":
      return `${(screen.view === "encounter" && screen.pending?.choice === "exhaustFromHand" ? screen.pending.own?.pick : undefined) ?? "take"} 1 off ${look.step(a.step)}`;
    case "doneChoosing":
      return (screen.view === "encounter" && screen.pending?.choice === "exhaustFromHand" ? screen.pending.own?.done : undefined) ?? `${useUpVerb(w)} no more`;
    case "follow": {
      const lead = screen.view === "board" ? screen.leads.find((l) => l.lead === a.lead) : undefined;
      const title = lead?.title ?? a.lead;
      const route = a.route === null ? undefined : (lead?.routes[a.route] ?? `route ${a.route + 1}`);
      return route === undefined ? `follow ${title}` : `follow ${title} by ${route}`;
    }
    case "offDuty":
      return w.dayOffAction[a.what];
    case "walkBeat":
      return w.passDay;
    case "takeCard": {
      const got = facesTaken(obs, a.card);
      return `take ${got.length === 0 ? a.card : got.map(cardLabel).join(" and ")}`;
    }
    case "skipCard": {
      // Where passing a card pays, the action says exactly what (core rewards.ts `passPay`; the owner, 2026-12-22).
      const pass = screen.view === "reward" && screen.choice.choice === "card" ? screen.choice.pass : undefined;
      return pass === undefined ? "skip the card" : `skip the card for ${passSaid(pass, w)}`;
    }
    case "leaveRelic":
      // A prize of one relic is left as one (HP check: "leave them" over one trophy).
      return screen.view === "reward" && relicsOffered(screen.choice).length === 1 ? "leave it" : "leave them";
    case "takeRelic": {
      const relic = screen.view === "reward" ? relicsOffered(screen.choice).find((r) => r.relic === a.relic) : undefined;
      return `take ${relic?.name ?? a.relic}`;
    }
    case "takeThing": {
      const thing = screen.view === "reward" && screen.choice.choice === "thing" ? screen.choice.options[a.at] : undefined;
      if (thing?.gives === "card") return `take ${cardLabel(thing.card)}`;
      if (thing?.gives === "relic" || thing?.gives === "exhibit") return `take ${thing.name}`;
      if (thing?.gives === "lead") return `have ${thing.lead.title} come next`;
      return thing === undefined ? `take the ${a.at + 1}th` : thing.gives === "gold" ? `take ${thingSaid(thing, w)}` : `have ${thingSaid(thing, w)}`;
    }
    case "buyCard": {
      // Either shelf's card (core `cardsForSale`, LN538): no card is on both.
      const item = screen.view === "fence" ? cardsForSale(screen).find((c) => c.slot.card.card === a.card && !c.slot.sold)?.slot : undefined;
      return item === undefined ? `buy ${a.card}` : `buy ${cardLabel(item.card)}${beside(item)} for ${item.price}`;
    }
    case "buyRelic": {
      const item = screen.view === "fence" ? screen.relics.find((r) => r.relic === a.relic) : undefined;
      return item === undefined ? `buy ${a.relic}` : `buy ${item.name}${beside(item)} for ${item.price}`;
    }
    case "tradeCard": {
      // The card comes at the tier of the one given (core run/fence.ts), so it is named without one here.
      const got = screen.view === "fence" ? screen.cards.find((c) => c.card.card === a.card)?.card.name : undefined;
      const starting = screen.view === "fence" && screen.trade !== undefined && obs.run.deck.find((c) => c.uid === a.give)?.rarity === "starter";
      return `trade ${look.card(a.give)}${starting ? ` and ${sumSaid(w, screen.trade.starter)}` : ""} for ${got ?? a.card}`;
    }
    case "removeCard": {
      const price = screen.view === "fence" ? ` for ${screen.removalPrice}` : "";
      return `remove ${look.card(a.card)}${price}`;
    }
    case "leaveFence":
      return w.leaveShop;
    case "upgrade":
      return `${w.upgrade?.act ?? "upgrade"} ${look.card(a.card)}`;
    case "copyCard":
      return `make a second copy of ${look.card(a.card)}`;
    case "letGo":
      return `let ${obs.run.favors?.find((f) => f.favor === a.favor)?.name ?? a.favor} go`;
    case "leavePiece": {
      const piece = screen.view === "study" ? screen.pieces?.find((p) => p.kind === a.kind) : undefined;
      return `leave behind: ${piece?.name ?? a.kind}${piece?.pays === undefined ? "" : `, for ${sumSaid(w, piece.pays)}`}`;
    }
    case "finishStudy":
      // While no card is fixed at a stop of one thing or another, finishing goes back to its choices (StudyView.back).
      if (screen.view === "study" && screen.back === true) return studyBackWord(w);
      // Regression (a test player of Everybody Back In, 2026-12-25): the way out of taking a card out read "leave without making a card better".
      return screen.view === "study" && (screen.does === "remove" || screen.does === "copy") ? "leave with the deck as it is" : w.finishUpgrades;
    case "mech": {
      // A module's act between fights (X4b), by the name and price the board, the reward screen or the Fence carries for it.
      const offer = screen.view === "board" || screen.view === "reward" || screen.view === "fence" ? screen.hub?.find((h) => h.key === legal.key) : undefined;
      // One of a fight's (mechanic.ts Acts) is named whole by the observation.
      return offer === undefined ? (obs.playNames?.[legal.key] ?? legal.key) : hubName(offer);
    }
    case "setting":
      // A module's setting (core mechanic.ts Settings), by the name its screen lists it under; never a numbered action.
      return settingsOf(obs)?.find((x) => x.key === legal.key)?.name ?? legal.key;
    case "travel": {
      // A stop of the act's map by its place, as the text game's map prints it, and its kind: "go to 2b (Elite fight)".
      const stop = obs.run.map?.stops.find((x) => x.id === a.stop);
      return stop === undefined ? `go to ${a.stop}` : `go to ${a.stop} (${obs.run.map!.kinds[stop.kind] ?? stop.kind})`;
    }
  }
}

/**
 * A stop of the next row as a player says it (WORDS.md rule 7: no id): its kind, and where it stands among the stops of
 * the same kind on offer ("Go to the Fight on the left"), since the map draws no ids.
 */
function travelSaid(obs: Observation, stop: string): string {
  const map = obs.run.map;
  const s = map?.stops.find((x) => x.id === stop);
  if (map === undefined || s === undefined) return "go on";
  const word = map.kinds[s.kind] ?? s.kind;
  const same = map.next.map((id) => map.stops.find((x) => x.id === id)!).filter((x) => x.kind === s.kind).sort((a, b) => a.col - b.col);
  if (same.length <= 1) return `go to the ${word}`;
  const i = same.indexOf(s);
  const where = i === 0 ? "on the left" : i === same.length - 1 ? "on the right" : same.length === 3 ? "in the middle" : `${i + 1} from the left`;
  return `go to the ${word} ${where}`;
}

/** The settings the screen lists (core observe `SettingView`), or undefined where it lists none. */
function settingsOf(obs: Observation): readonly SettingView[] | undefined {
  const v = obs.screen;
  return v.view === "board" || v.view === "reward" || v.view === "fence" ? v.settings : undefined;
}

/** A setting as the screen lists it: its name, and what it stands at. */
export const settingLine = (x: SettingView): string => `${x.name}${x.now === undefined ? "" : ` (${x.now})`}`;

/** What is answered to a setting that was taken, since no event tells it: "Done: Add a Scaffold Basic (1 held)." None for any other action. */
export function settingDone(action: Action, before: Observation, after: Observation): readonly string[] {
  if (action.t !== "setting") return [];
  const at = (obs: Observation) => settingsOf(obs)?.find((x) => x.key === actionKey(action));
  const [was, now] = [at(before), at(after)];
  return was === undefined ? [] : [`Done: ${now === undefined ? was.name : settingLine(now)}.`];
}

/**
 * A module's setting typed as the screen lists it, or by its key (core mechanic.ts Settings; ask T3-settings): never a
 * numbered action, so it is read here, and `step` checks it. Case and spacing are loose. Null where the command names
 * none.
 */
function settingTyped(s: string, obs: Observation): ParseResult | null {
  const plain = (x: string) => x.toLowerCase().replace(/\s+/g, " ").trim();
  const hit = settingsOf(obs)?.find((x) => x.key === keyOf(s) || [x.name, settingLine(x)].some((line) => plain(line) === plain(s)));
  if (hit === undefined) return null;
  const payload = hit.key.slice(`setting:${hit.by}:`.length);
  const action: Action = { t: "setting", id: hit.by, payload };
  return { ok: true, legal: { key: actionKey(action), action } };
}

/** A module's act between fights by its name and price, where it has one: the action's name, and the line the screen lists it on. */
export function hubName(h: Pick<HubView, "name" | "price">): string {
  return h.price === "" ? h.name : `${h.name} (${h.price})`;
}

/** Names for the observation's legal actions, in their order. Those that share a name are numbered: "burn Ember (2)". */
export function actionNames(obs: Observation): NamedAction[] {
  const look = lookupOf(obs);
  const w = vocabularyOf(obs).words;
  const named = obs.legal.map((legal) => ({ name: nameOf(obs, look, legal, w), legal }));
  const alike = new Map<string, NamedAction[]>();
  for (const n of named) alike.set(n.name, [...(alike.get(n.name) ?? []), n]);
  return named.map((n) => ((all) => (all.length > 1 ? { name: `${n.name} (${all.indexOf(n) + 1})`, legal: n.legal } : n))(alike.get(n.name)!));
}

/** A look's answer the observation does not list, though the step takes it (any order of any cards shown: core scryMenu), by its key; null for any other key. */
function unlistedAnswer(obs: Observation, key: string): LegalAction | null {
  const r = key.startsWith("scryPlace:") ? scryAnswer(key, obs) : null;
  return r !== null && r.ok ? r.legal : null;
}

/**
 * A legal action as a player says it, for a control's label and tooltip and the log a page shows (WORDS.md rule 7: no
 * id, no arrow): "Play Scaffold Strike on Scaffold Dummy", "Remove Scaffold Strike for 75". A card is named by its
 * label, with no number; a target by the name the screen gives it, with its number only where another foe standing has
 * the same name. The text game keeps `actionNames`, whose names a player types back (the HG cold read, 2026-12-09: the
 * client template spoke the typed names, "play Scaffold Strike #2 -> Scaffold Dummy 1", on every shell game).
 * `called`: the name a game gives a foe for the whole of its fight, as `narrate`'s `foeName`, so the control and the log
 * call it the same; null names it as above.
 */
export function spokenName(obs: Observation, key: string, called?: (uid: number) => string | null): string {
  const legal = obs.legal.find((l) => (l.key as string) === key) ?? unlistedAnswer(obs, key);
  if (legal === null) return key;
  const cards = new Map(obs.run.deck.map((c) => [c.uid as number, cardLabel(c)]));
  const enemies = obs.screen.view === "encounter" ? obs.screen.enemies : [];
  const enemyName = (e: (typeof enemies)[number]) => e.cast ?? e.name;
  const look: Lookup = {
    card: (uid) => cards.get(uid) ?? "a card",
    enemy: (uid) => {
      const own = called?.(uid) ?? null;
      if (own !== null) return own;
      const e = enemies.find((x) => x.uid === uid);
      if (e === undefined) return "a foe";
      return enemies.some((x) => x.uid !== uid && enemyName(x) === enemyName(e)) ? `${enemyName(e)} ${uid}` : enemyName(e);
    },
    step: (key) => stepNamed(obs, key),
  };
  const screen = obs.screen;
  const a = legal.action;
  const said =
    a.t === "play"
      ? `play ${look.card(a.card)}${a.target === null ? "" : ` on ${look.enemy(a.target)}`}${wayOf(obs, legal)}`
      : a.t === "endTurn"
        ? // The defining module's name for its payload names its cards as the text game types them, "spend Jab #1".
          nameOf(obs, look, legal, vocabularyOf(obs).words).replace(/ #\d+/g, "")
        : a.t === "travel"
        ? travelSaid(obs, a.stop)
        : a.t === "mech"
        ? ((o) => (o === undefined ? nameOf(obs, look, legal, vocabularyOf(obs).words) : o.price === "" ? o.name : `${o.name}, for ${o.price}`))(screen.view === "board" || screen.view === "reward" || screen.view === "fence" ? screen.hub?.find((h) => h.key === legal.key) : undefined)
        : nameOf(obs, look, legal, vocabularyOf(obs).words);
  return said.charAt(0).toUpperCase() + said.slice(1);
}

/**
 * Stable, readable names: "play Jab #3 -> Sewer Rat 1", "spend Snoop #6 + Shot of Rye #7",
 * "end turn", "scry: keep Jab #3, Duck #4; discard Shot #7", "follow The Gray Homburg", "rest". Unique within a state.
 */
export function nameActions(game: Game, state: GameState, legal: readonly LegalAction[]): NamedAction[] {
  const obs = observe(game, state);
  return actionNames({ ...obs, legal, endTurnNames: { ...obs.endTurnNames, ...endTurnNames(game, state, legal) }, playNames: { ...obs.playNames, ...playNames(game, state, legal) } });
}

export type ParseResult = { readonly ok: true; readonly legal: LegalAction } | { readonly ok: false; readonly error: string };

/**
 * A play typed with its target as a row shows a foe with no twin (Words.foeNumbers "twins": "Fritz Haller (Mugger)"),
 * given the number the action list names it by; the command as typed where no one foe standing has that name.
 */
function targetNumbered(s: string, obs: Observation | undefined): string {
  const m = /^(play .+? -> )(.+)$/i.exec(s.replace(/\s+/g, " ").trim());
  if (m === null || obs?.screen.view !== "encounter") return s;
  const typed = m[2]!.toLowerCase();
  const hits = obs.screen.enemies.filter((e) => typed === (e.cast ?? e.name).toLowerCase() || (e.cast !== null && typed === `${e.cast} (${e.name})`.toLowerCase()));
  return hits.length === 1 ? `${m[1]}${hits[0]!.cast ?? hits[0]!.name} ${hits[0]!.uid}` : s;
}

/**
 * Why a play or a spend the player typed is not on the list, from the screen
 * it was typed on, or null when the command names no card in a way this can
 * read. Players got only "unknown command" for a card they could not afford,
 * a target that had fled, a spend over the limit and `show` typed as an
 * action (tier 2 pilot 1, wording 5).
 */
function whyNot(s: string, obs: Observation): string | null {
  const t = s.replace(/\s+/g, " ").trim();
  if (/^show\b/i.test(t)) return `"show" is not an action here: it is its own driver command, as in "session show"`;
  const v = obs.screen;
  if (v.view !== "encounter") return null;
  const same = (a: string, b: string) => a.trim().toLowerCase() === b.toLowerCase();
  const handName = (c: Parameters<typeof cardLabel>[0] & { readonly uid: number }) => `${cardLabel(c)} #${c.uid}`;
  const inHand = (name: string) => v.hand.find((h) => same(name, handName(h)));
  const play = /^play (.+?)(?: -> (.+))?$/i.exec(t);
  if (play !== null) {
    // A card typed by its name alone (beast T5 r3, S7: "play Duck" with one Duck in hand read "Duck is not a card in your
    // hand"): the copies in hand are named with their numbers.
    const copies = v.hand.filter((h) => same(play[1]!, cardLabel(h)));
    const card = inHand(play[1]!) ?? (copies.length === 1 ? copies[0] : undefined);
    if (card === undefined && copies.length > 1) return `you hold ${copies.length} of ${cardLabel(copies[0]!)}: type one by its number, ${copies.map(handName).join(" or ")}`;
    if (card === undefined) return `${play[1]} is not a card in your hand`;
    if (card.why !== null) return `${handName(card)} cannot be played now: ${card.why}`;
    const target = play[2];
    const aims = (obs.legal ?? []).filter((l) => l.action.t === "play" && l.action.card === card.uid);
    const aimed = aims.some((l) => l.action.t === "play" && l.action.target !== null);
    const named = (uid: number) => {
      const e = v.enemies.find((x) => x.uid === uid);
      return e === undefined ? `enemy ${uid}` : `${e.cast ?? e.name} ${e.uid}`;
    };
    if (target === undefined && aimed) return `${handName(card)} is aimed: type it with its target, ${aims.flatMap((l) => (l.action.t === "play" && l.action.target !== null ? [`-> ${named(l.action.target)}`] : [])).join(" or ")}`;
    if (target !== undefined && aims.length > 0 && !aimed) return `${handName(card)} takes no target: type it as "play ${handName(card)}"`;
    if (target !== undefined && !v.enemies.some((e) => same(target, `${e.cast ?? e.name} ${e.uid}`) || (e.cast !== null && same(target, `${e.cast} (${e.name}) ${e.uid}`)))) return `${target} is not on the board`;
    return null;
  }
  const spend = /^spend (.+?)(, optional step first)?$/i.exec(t);
  if (spend !== null) {
    if (v.pending !== null) return "finish the choice on the screen first";
    const cards = spend[1]!.split(" + ");
    const missing = cards.find((c) => inHand(c) === undefined);
    if (missing !== undefined) return `${missing} is not a card in your hand`;
    if (cards.length > v.spendLimit && v.pastLimit === undefined) return `your spend limit is ${v.spendLimit} this turn${ruleCited(vocabularyOf(obs).words, "rules 22, 23")}`;
    if (spend[2] !== undefined && v.optional === null) return "there is no optional step";
    return null;
  }
  return null;
}

/** Why the engine refuses a play that came by its id, where it says no more than that it does: what the same play in words is told. */
export function refusedWhy(action: Action, obs: Observation): string | null {
  const v = obs.screen;
  if (action.t !== "play" || v.view !== "encounter") return null;
  const card = [...v.hand, ...obs.run.deck].find((c) => c.uid === action.card), foe = v.enemies.find((e) => e.uid === action.target);
  if (card === undefined) return `you have no card #${action.card}`;
  return whyNot(`play ${cardLabel(card)} #${card.uid}${action.target === null ? "" : ` -> ${foe === undefined ? "enemy" : (foe.cast ?? foe.name)} ${action.target}`}`, obs);
}

/**
 * A play typed by the card's name alone, with one copy of it in hand (beast T5 r3, S7): the action that plays that copy,
 * at the target typed, as the list names it. Null where the name is not one card's, or the target is not one the list
 * gives it.
 */
function playByName(s: string, obs: Observation, named: readonly NamedAction[]): LegalAction | null {
  const v = obs.screen;
  if (v.view !== "encounter") return null;
  const play = /^play (.+?)(?: -> (.+))?$/i.exec(s.replace(/\s+/g, " ").trim());
  if (play === null) return null;
  const copies = v.hand.filter((h) => cardLabel(h).toLowerCase() === play[1]!.trim().toLowerCase());
  // Of several that differ in nothing but their number it is the first (a language model at Mothlight, 2026-12-25).
  const but = (h: (typeof copies)[number]): string => JSON.stringify({ ...h, uid: 0 });
  if (copies.length === 0 || copies.some((h) => but(h) !== but(copies[0]!))) return null;
  const card = copies[0]!;
  const want = `play ${cardLabel(card)} #${card.uid}${play[2] === undefined ? "" : ` -> ${play[2]}`}`.toLowerCase();
  const hits = named.filter((n) => n.legal.action.t === "play" && n.legal.action.card === card.uid && n.name.toLowerCase() === want);
  return hits.length === 1 ? hits[0]!.legal : null;
}

/**
 * Rules 86-87: a typed answer to a pending scry, "scry: keep Jab #3, #4" with
 * an optional "; discard ..." that must name the cards left out, or null when
 * the command is not a scry answer. Any order of any shown cards is legal,
 * though the screen lists only a few of them (core scryMenu).
 */
function scryAnswer(s: string, obs: Observation): ParseResult | null {
  const t = s.replace(/\s+/g, " ").trim();
  const byKey = /^scryPlace:([\d,]*)$/.exec(t);
  const m = byKey === null ? /^scry:?\s*keep\b(.*)$/i.exec(t) : [t, byKey[1]!.split(",").filter((x) => x !== "").map((x) => `#${x}`).join(", ")];
  const v = obs.screen;
  if (m === null || v.view !== "encounter" || v.pending?.choice !== "scryPlace") return null;
  const shown = [...v.pending.window, ...v.pending.revealed];
  const [keepPart, discardPart] = m[1]!.split(";");
  const read = (part: string): CardUid[] | string => {
    const items = part.replace(/^\s*(nothing|none)\s*$/i, "").split(",").map((x) => x.trim()).filter((x) => x !== "");
    const out: CardUid[] = [];
    for (const item of items) {
      const n = /#?(\d+)$/.exec(item);
      const card = n === null ? undefined : shown.find((c) => c.uid === Number(n[1]));
      if (card === undefined) return `${item} is not a card this scry shows`;
      if (out.includes(card.uid)) return `${item} is named twice`;
      out.push(cardUid(card.uid));
    }
    return out;
  };
  const window = read(keepPart!);
  if (typeof window === "string") return { ok: false, error: `"${s}" cannot be done now: ${window}` };
  if (discardPart !== undefined) {
    const said = read(discardPart.replace(/^\s*discard\b/i, ""));
    const out = shown.map((c) => c.uid).filter((u) => !window.includes(cardUid(u)));
    if (typeof said === "string") return { ok: false, error: `"${s}" cannot be done now: ${said}` };
    if ([...said].sort((a, b) => a - b).join() !== [...out].sort((a, b) => a - b).join()) return { ok: false, error: `"${s}" cannot be done now: the cards left out are the ones discarded, so "discard" must name exactly those, or be left off` };
  }
  const action: Action = { t: "scryPlace", window };
  return { ok: true, legal: { key: actionKey(action), action } };
}

/** A card of the hand by what is typed: as the screen names it ("Mattock+ #3"), by its number ("#3") or by its name alone, the first copy not yet named. */
function handTyped(v: EncounterView): (named: string) => CardUid | null {
  const used = new Set<number>();
  const same = (a: string, b: string) => a.replace(/\s+/g, " ").trim().toLowerCase() === b.toLowerCase();
  return (named) => {
    const number = /^(.*?)\s*#(\d+)\s*$/.exec(named);
    // As the hand and the action list name it (core `cardLabel`: "Drive Home (bluesilver)" where a module words tiers,
    // X4c), with a "+" for being upgraded or a "+" a tier, or bare: after a forge the list's own name was refused (T5 r4
    // looker-first-timer F1), and the merge with X4c's labels was again (the X4c check).
    const is = (h: (typeof v.hand)[number], name: string) => same(name, cardLabel(h)) || same(name, `${h.name}${h.upgraded ? "+" : ""}`) || same(name, `${h.name}${"+".repeat(h.tier)}`) || same(name, h.name);
    // A name with its number must be that card's name: "Pick #9" read Drystone Wall #9 (T5 r3, the fixer's forecast).
    const hit =
      number !== null
        ? v.hand.find((h) => h.uid === Number(number[2]) && (number[1]!.trim() === "" || is(h, number[1]!)))
        : v.hand.find((h) => !used.has(h.uid) && is(h, named));
    if (hit === undefined) return null;
    used.add(hit.uid);
    return cardUid(hit.uid);
  };
}

/**
 * An end of the turn typed in the defining module's words (core mechanic.ts EndTurnPayloads.read), read against the hand
 * the screen shows, or null when the module does not read it.
 */
function typedEndTurn(s: string, obs: Observation, game: Game): LegalAction | { readonly refused: string } | null {
  const { id, endTurn } = game.rules.mechanics.defining;
  const read = endTurn?.read;
  const v = obs.screen;
  if (read === undefined || v.view !== "encounter" || v.pending !== null) return null;
  const payload = read(s, handTyped(v), v.mech?.[id]);
  if (payload === null || typeof payload !== "string") return payload;
  const action: Action = { t: "endTurn", payload };
  return { key: actionKey(action), action };
}

/** The play or the act a key names, `play:12:e3>how` or `mech:<id>:<payload>`; null for any other text. */
function actionKeyed(s: string): Action | null {
  const play = /^play:([1-9]\d*)(?::e([1-9]\d*))?(?:>(.+))?$/.exec(s);
  if (play !== null) return { t: "play", card: cardUid(Number(play[1])), target: play[2] === undefined ? null : enemyUid(Number(play[2])), ...(play[3] === undefined ? {} : { how: play[3] }) };
  const act = /^mech:([^:]+):(.*)$/.exec(s);
  return act === null ? null : { t: "mech", id: act[1]!, payload: act[2]! };
}

/**
 * "end turn, Duck first": an end of the turn, and the cards of the hand laid first as it ends (core actions.ts `hand`;
 * BRIEF 5.182, 2026-12-26), several as "Duck + Nip first". `step` checks it. Null for a text that says no such thing.
 */
function handLaidTyped(s: string, named: readonly NamedAction[], obs: Observation, v: EncounterView, game: Game): ParseResult | null {
  const said = s.replace(/ first$/i, "");
  // A card's own name may hold a comma ("Hello, Everybody!"), and so does a row of several cards.
  for (const at of said.matchAll(/, /g)) {
    const card = handTyped(v), hand = said.slice(at.index + 2).split(" + ").map(card);
    if (hand.includes(null)) continue;
    const end = parseCommand(said.slice(0, at.index), named, obs, game);
    if (!end.ok || end.legal.action.t !== "endTurn") continue;
    const action: Action = { ...end.legal.action, hand: hand as CardUid[] };
    return { ok: true, legal: { key: actionKey(action), action } };
  }
  return null;
}

/**
 * A play or an act of a fight typed in the defining module's words (core mechanic.ts `Plays.read`, `Acts.read`), listed
 * or not; null for a game whose module reads none, or words that are neither. After "play", the longest name of a card
 * in hand, then the module's words for the way: "play Nip -> Squid 3 aboard Bosun 1".
 */
function typedPlay(s: string, obs: Observation, game: Game): LegalAction | { readonly refused: string } | null {
  const { plays, acts, id } = game.rules.mechanics.defining;
  const v = obs.screen;
  if (v.view !== "encounter" || v.pending !== null) return null;
  const view = v.mech?.[id];
  if (view === undefined) return null;
  const plain = (x: string) => x.replace(/\s+/g, " ").trim().toLowerCase();
  type Shown = Parameters<typeof cardLabel>[0] & { readonly uid: number };
  const namesOf = (c: Shown): readonly string[] => [`${cardLabel(c)} #${c.uid}`, `${c.name} #${c.uid}`, `#${c.uid}`, cardLabel(c), c.name].map(plain);
  const at: TypedAt = {
    view,
    card: (named) => {
      const hit = [...v.hand, ...v.discard].find((c) => namesOf(c).includes(plain(named)));
      return hit === undefined ? null : cardUid(hit.uid);
    },
    foe: (named) => {
      const want = plain(named);
      const is = (e: (typeof v.enemies)[number]) => [e.cast ?? e.name, e.name].map(plain);
      const numbered = v.enemies.find((e) => is(e).some((n) => want === `${n} ${e.uid}`));
      const alike = v.enemies.filter((e) => is(e).includes(want));
      const hit = numbered ?? (alike.length === 1 ? alike[0] : undefined);
      return hit === undefined ? null : enemyUid(hit.uid);
    },
  };
  const legal = (action: Action): LegalAction => ({ key: actionKey(action), action });
  if (plays?.read !== undefined && /^(?:play|cast|lay) /i.test(s)) {
    const typed = s.replace(/^\S+\s+/, "").replace(/\s+/g, " ");
    let best: { readonly card: Shown; readonly n: number } | null = null;
    for (const card of v.hand)
      for (const name of namesOf(card)) {
        const after = typed.slice(name.length);
        if (plain(typed).startsWith(name) && (after === "" || /^(?:\s|,|->)/.test(after)) && name.length > (best?.n ?? 0)) best = { card, n: name.length };
      }
    if (best === null) return null;
    const card = cardUid(best.card.uid);
    const way = plays.read(typed.slice(best.n), card, at);
    return way === null || "refused" in way ? way : legal({ t: "play", card, target: way.target, ...(way.how === "" ? {} : { how: way.how }) });
  }
  const act = acts?.read?.(s, at) ?? null;
  return act === null || typeof act !== "string" ? act : legal({ t: "mech", id, payload: act });
}

/**
 * A module's act between fights typed short, as the start of its name with no "+" or number ("Forge Drive Home", "forge
 * pick"): the one act it begins, or the first of several that differ only in which copy they name. A command that
 * starts with a hub act's verb and begins none of them is answered with what is offered. Only a game with a hub (delve's
 * forge) lists such acts, so the first game reads no command differently. T5 r4 looker-screen S34: a forge took only
 * its full name or its number, and "Forge Cairn" read "unknown command".
 */
function hubShort(s: string, named: readonly NamedAction[]): ParseResult | null {
  const acts = named.filter((n) => n.legal.action.t === "mech");
  if (acts.length === 0) return null;
  const plain = (x: string) => x.toLowerCase().replace(/\+/g, "").replace(/\s*#\d+/g, "").replace(/\s+/g, " ").trim();
  const typed = plain(s);
  const hits = acts.filter((n) => plain(n.name) === typed || plain(n.name).startsWith(`${typed} `));
  const same = (n: NamedAction) => plain(n.name) === plain(hits[0]!.name);
  if (hits.length > 0 && hits.every(same)) return { ok: true, legal: hits[0]!.legal };
  if (hits.length > 1) return { ok: false, error: `"${s}" names more than one: ${hits.map((n) => n.name).join("; ")}` };
  const verb = typed.split(" ")[0];
  if (acts.some((n) => plain(n.name).split(" ")[0] === verb)) return { ok: false, error: `"${s}" is not offered now. Offered: ${acts.map((n) => n.name).join("; ")}` };
  return null;
}

/** Actions that name one card or keepsake of a list on the screen. */
const SHORTENED: ReadonlySet<Action["t"]> = new Set<Action["t"]>(["scryPlace", "buyCard", "buyRelic", "removeCard", "upgrade"]);

/**
 * Accepts the action's number in the list (from 1, as the screen shows it),
 * its exact name, its id (`idOf`) or ActionKey, or any answer to a pending scry ("scry: keep
 * ..."). With the screen it was typed on, a play or spend that is not legal
 * says why; with the game too, an end of the turn typed in its module's words
 * though the list does not name it ("Work: Pick #1 on 1, Chisel #4 on 2").
 */
export function parseCommand(input: string, named: readonly NamedAction[], obs?: Observation, game?: Game): ParseResult {
  const s = input.trim(), key = keyOf(s);
  if (s === "") return { ok: false, error: "empty command" };
  if (/^\d+$/.test(s)) {
    const n = Number(s);
    const hit = named[n - 1];
    if (n >= 1 && hit !== undefined) return { ok: true, legal: hit.legal };
    return { ok: false, error: `no action ${s}: choose 1 to ${named.length}` };
  }
  const exact = named.find((n) => n.name === s) ?? named.find((n) => n.legal.key === key);
  if (exact !== undefined) return { ok: true, legal: exact.legal };
  const laid = obs?.screen.view === "encounter" && game?.rules.mechanics.defining.endTurn?.readsHand !== undefined && / first$/i.test(s) ? handLaidTyped(s, named, obs, obs.screen, game) : null;
  if (laid !== null) return laid;
  const setting = obs === undefined ? null : settingTyped(s, obs);
  if (setting !== null) return setting;
  // A stop of the map typed by its place, as the map prints it: "2b", "go 2b", "go to 2b", "go to 2b (Shop)".
  const place = /^(?:travel:|go(?: to)? )?(\d+[a-z])(?: \([^()]*\))?$/i.exec(s.replace(/\s+/g, " "));
  if (place !== null) {
    const hit = named.find((n) => n.legal.action.t === "travel" && n.legal.action.stop === place[1]!.toLowerCase());
    if (hit !== undefined) return { ok: true, legal: hit.legal };
    const map = obs?.run.map;
    if (map?.stops.some((x) => x.id === place[1]!.toLowerCase()) === true) {
      // Regression (a test player of Mothlight's, 2026-12-25): "no path leads there from where you stand (go to 6a, 6b)" refused 6b
      // while a choice of the stop was still open.
      const open = map.next.includes(place[1]!.toLowerCase());
      if (open) return { ok: false, error: `"${s}" cannot be done yet: what is on the screen comes first. The way there is open after it` };
      return { ok: false, error: `"${s}" cannot be done now: no path leads there from where you stand (${map.next.length === 0 ? "none" : `go to ${map.next.join(", ")}`})` };
    }
  }
  const scry = obs === undefined ? null : scryAnswer(s, obs);
  if (scry !== null) return scry;
  // An end of the turn typed as its key, with a payload the defining module takes though the list leaves it out (core
  // mechanic.ts EndTurnPayloads.menu): `step` checks it, as it checks a scry's answer.
  if (key.startsWith("endTurn:") && obs?.screen.view === "encounter" && obs.screen.pending === null) {
    const action: Action = (game === undefined ? null : endTurnKeyed(game, key)) ?? { t: "endTurn", payload: key.slice("endTurn:".length) };
    return { ok: true, legal: { key: actionKey(action), action } };
  }
  // A play or an act of a fight typed as its key, though the list leaves it out (core step.ts `legalAction`).
  const keyed = obs?.screen.view === "encounter" ? actionKeyed(key) : null;
  if (keyed !== null) return { ok: true, legal: { key: actionKey(keyed), action: keyed } };
  // Case and spacing are loose, and so is the order of spent cards (rule 27: the order never matters).
  // A target may be typed as its row shows it, the kind after a cast name included: "the Ragman's yard man (Mugger) 4"
  // for "the Ragman's yard man 4" (tune-midcheck, 2026-12-06).
  const canon = (name: string) => {
    const t = name.toLowerCase().replace(/\s+/g, " ").trim().replace(/ -> (.+?) \([^()]*\) (\d+)$/, " -> $1 $2");
    const m = /^spend (.*?)(, optional step first)?$/.exec(t);
    if (m === null) return t;
    return `spend ${m[1]!.split(" + ").map((p) => p.trim()).sort().join(" + ")}${m[2] ?? ""}`;
  };
  const want = canon(targetNumbered(s, obs));
  // "skip the card" is the skip whether or not its name goes on to say what it pays.
  const loose = named.filter((n) => canon(n.name) === want || (n.legal.action.t === "skipCard" && canon(n.name).startsWith(`${want} for `)));
  if (loose.length === 1) return { ok: true, legal: loose[0]!.legal };
  // A card of a look, a shop or a bench is named without its number and its price: "take Bosun", "buy Dog-Ear", "remove
  // Bosun #7". Of two alike it is the first.
  const bare = named.find((n) => {
    if (!SHORTENED.has(n.legal.action.t)) return false;
    const unpriced = canon(n.name).replace(/ for \d+$/, "");
    return unpriced === want || unpriced.replace(/ #\d+$/, "") === want;
  });
  if (bare !== undefined) return { ok: true, legal: bare.legal };
  // One listed with what it comes to after a ":" is named by what stands before it, and without its number where no other
  // is alike. Regression (test players of Only Skating and Moult, 2026-12-25): "Land on Wright" and "moult" were unknown
  // commands beside "Land on Wright: 9 × 2.25 = 20. Fells Wright." and "moult: 7 Shell for 1 Might".
  const head = (n: NamedAction): string => canon(n.name.replace(/: .*$/, ""));
  const begun = /^end( turn)?$/.test(want) ? [] : named.filter((n) => n.name.includes(": ") && (head(n) === want || head(n).replace(/ #?\d+$/, "") === want));
  if (begun.length === 1) return { ok: true, legal: begun[0]!.legal };
  if (begun.length > 1) return { ok: false, error: `"${s}" names more than one: ${begun.map((n) => n.name).join("; ")}` };
  // Between fights a card is named alone, as a shop's list of those it takes out spells it, where one thing is done with it
  // there. Regression (a test player of Last Train, 2026-12-25): "Headbutt #2" was an unknown command.
  const alone = obs === undefined || obs.screen.view === "encounter" ? [] : named.filter((n) => SHORTENED.has(n.legal.action.t) && canon(n.name).replace(/^\S+ /, "").replace(/ for \D?\d+$/, "") === want);
  if (alone.length === 1) return { ok: true, legal: alone[0]!.legal };
  // A play or an act of a fight in its module's words, listed or not: `step` checks it and says why it refuses.
  const own = obs === undefined || game === undefined ? null : typedPlay(s, obs, game);
  if (own !== null && "refused" in own) return { ok: false, error: `"${s}" cannot be done now: ${own.refused}` };
  if (own !== null) {
    // A card that asks for a foe, typed with none while one foe alone can be named, goes at that one.
    const play = own.action;
    const ways = play.t !== "play" || play.target !== null ? [] : named.filter(({ legal: { action: a } }) => a.t === "play" && a.card === play.card && a.how === play.how);
    return { ok: true, legal: ways.length === 1 ? ways[0]!.legal : own };
  }
  const hub = hubShort(s, named);
  if (hub !== null) return hub;
  // "end" where every end listed says more than that is the first of them, where it is the only one or the module says the screen has it ready.
  if (/^end( turn)?$/i.test(s)) {
    const ends = named.filter((n) => n.legal.action.t === "endTurn");
    if (ends.length === 1 || (ends.length > 1 && game?.rules.mechanics.defining.endTurn?.ready === true)) return { ok: true, legal: ends[0]!.legal };
  }
  // A turn of several cards typed in the action list's words (T5 r1 finding F6): `step` checks it, and a row it refuses
  // says why in the module's words.
  const typed = obs === undefined || game === undefined ? null : typedEndTurn(s, obs, game);
  if (typed !== null && "refused" in typed) return { ok: false, error: `"${s}" cannot be done now: ${typed.refused}` };
  if (typed !== null) {
    // A module reads its words loosely: "Land on Bailiff 1 for 75" was read as the listed "Land on Bailiff 1 for 55", and
    // "Land on Long Mask 2 for 26" as "Land on Long Mask for 26" (ask only-skating T5-land-match). A typed number the
    // listed end of the same payload does not say (a sum, a foe's number) is refused with the ends offered.
    const listed = named.find((n) => n.legal.key === typed.key);
    const numbers = (t: string): ReadonlySet<string> => new Set(t.match(/\d+/g) ?? []);
    const stray = listed === undefined ? [] : [...numbers(s)].filter((x) => !numbers(listed.name).has(x));
    if (listed !== undefined && stray.length > 0) {
      const ends = named.filter((n) => n.legal.action.t === "endTurn").map((n) => n.name);
      return { ok: false, error: `"${s}" is not offered now: its ${stray.join(" and ")} ${stray.length === 1 ? "is" : "are"} not in "${listed.name}". Offered: ${ends.join("; ")}` };
    }
    return { ok: true, legal: typed };
  }
  const byName = obs === undefined ? null : playByName(targetNumbered(s, obs), obs, named);
  if (byName !== null) return { ok: true, legal: byName };
  const why = obs === undefined ? null : whyNot(targetNumbered(s, obs), obs);
  if (why !== null) return { ok: false, error: `"${s}" cannot be done now: ${why}` };
  return { ok: false, error: `unknown command "${s}": type an action's number, its name, or its key` };
}
