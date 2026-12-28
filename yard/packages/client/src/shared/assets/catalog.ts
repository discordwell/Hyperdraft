// The asset catalog (SPEC §10): every content id mapped to one image key, a
// flat file name, a stand-in and a facing. The client asks for a key and never
// builds a path; real art drops into `public/art/<skin>/` by file name.
//
// The rows are a pure function of content (catalog.gen.ts is this function's
// output, checked by a test), and which files exist is read from disk by
// scripts/sync-art.ts into `public/art/<skin>/status.json`, which the page
// loads at start-up. A key with no file is drawn in code (draw/).

import type { AugiePose, Content, EnemyDef } from "@yard/core";
import { KIT_KINDS } from "@yard/core";
import { leadBringers, leadCorners, leadPictures, noirStory } from "@yard/content-noir";
import { ALT_FIGURES, ASLEEP_IN, BUST_OF, CAST_AS, CAST_FIGURES, DRAWN_AS_ENEMY, DRESSED_IN, DRAWN_FACING, FIGURE_FILE, FIGURES, PEOPLE, SPEAKERS, WAITING_FIGURES, WEARS } from "../../assets/cast.ts";
import { looks } from "../../assets/acts/index.ts";
import { DISTRICTS, settingOf } from "../../assets/settings.ts";
import { AUGIE_POSES } from "../theme/poses.ts";
import { HUB_ART } from "./hub-art.ts";
import { KNOWN } from "./known.ts";
import { pageStory } from "../told.ts";

/**
 * `person`: a bystander's full figure (rule 184), one image, standing in the picture and never in the fight. `duty`: an
 * off-duty tile's picture on the board (art top-up 3: Study's desk, as Rest and the Fence show a bust).
 */
export type AssetKind = "char" | "person" | "bust" | "bgDistrict" | "bgCase" | "bgAct" | "scene" | "card" | "relic" | "panel" | "duty" | "fx" | "hub";

export type Facing = "left" | "right";

export type CatalogRow = {
  readonly key: string;
  readonly kind: AssetKind;
  /** The content id it depicts: an enemy, card, relic or case id, an act number, a character's name. */
  readonly contentId: string;
  /** A character's pose, or null. */
  readonly pose: string | null;
  /** Its file name in `public/art/<skin>/`, without the extension (PNG or WebP; WebP wins). */
  readonly file: string;
  /**
   * A key whose real art this one shows until its own exists, and which no image
   * is made for: a case staged on its district plate, the Debtor on the
   * Mugger's sprite (story §10, §13).
   */
  readonly parent: string | null;
  /** The stand-in's file name in `public/art/<skin>/standin/`, without extension, or null for none. */
  readonly standin: string | null;
  /** Which way the drawing must face on screen (Augie right, enemies left). */
  readonly facing: Facing;
  /**
   * Which way the stand-in faces. Nothing is mirrored: a stand-in that faces the wrong way is drawn in code instead.
   * The maintainer's ruling, 2026-12-03: B's light comes from the upper left in screen space, so every pose is
   * painted facing the way it is shown.
   */
  readonly standinFacing: Facing;
  /** Scale on top of the character's idle constant (packet A measured the examine pose's head 16% large). */
  readonly poseScale: number;
  /** For an enemy: its role and act, which pick the drawn silhouette. */
  readonly role: string | null;
  readonly act: number | null;
};

export { AUGIE_POSES };
export const ENEMY_POSES = ["idle", "attack", "hit"] as const;
/** What of the detective is painted in a dress he wears for one fight (cast.ts DRESSED_IN): his other poses are his standing body's. */
export const DRESSED_POSES = ["idle", "boot", "force", "hurt"] as const;
export const BOSS_POSES = ["idle", "attack1", "attack2", "hit", "defeat"] as const;
/** The story's speaking characters with a bust (SPEC §10, story §13). */
export const BUSTS = PEOPLE;
// end.court: the ending's court, before the doorstep (story v3 7.4; Her Mark stage 1's look, defect 3).
// The cutscenes between acts (rule 186; story v3 7.2, 7.3): Act 1's closing, Act 2's opening and closing (the ledger is
// above; Walt's dawn is painted for C4), Act 3's opening. All painted in final/B (top-up 4 and A8).
export const SEAM_PANELS = ["a1.book", "a1.pages", "a1.lighter", "a1.hill", "a2.home", "a2.office", "a2.pithead", "a2.under", "a2.dawn", "a2.dawn_walt", "a3.office", "a3.carbon", "a3.clerk", "a3.road"] as const;
/** Room 9's scenes, one thing on the table each (BUILD-WORDS W10 and W13, 2026-12-09; Room9.tsx `Room9Thing`). */
export const ROOM9_THINGS = ["room9.coffee", "room9.tag", "room9.statement", "room9.face_down", "room9.last_page"] as const;
export const PANELS = ["room9", "ball", "ending", "ledger", "end.court", "doorstep_home", "doorstep_shut", "last_image", "last_image_alone", ...SEAM_PANELS, ...ROOM9_THINGS] as const;
/**
 * Things the stage lays over a plate that its painting lacks (look.ts PLATE_PROPS), each drawn in code until the art run
 * paints it (draw/stage-props.ts): Dunne's green hat on the water by Sluice Gate Nine's wheel (Her Mark 4d, item 5).
 */
export const STAGE_PROPS = [{ key: "fx/dunnes_hat", kind: "fx", id: "dunnes_hat", act: 2 }] as const;
/** Act 3's overlays laid over a plate (art-acts; act3-staged §8): `fx/mirror_door` in a mirror way, `scene/landlord` behind the chamber's mirror. */
export const OVERLAYS = [
  { key: "fx/mirror_door", kind: "fx", id: "mirror_door" },
  { key: "scene/landlord", kind: "scene", id: "landlord" },
] as const;

/** The name somebody's own paintings go by, where it is not his id (assets/acts/ `painted`). */
const PAINTED: Readonly<Record<string, string | readonly string[]>> = Object.assign({}, ...looks.map((l) => l.painted ?? {}));
/** The name a fight's own room goes by, where it is not the case's id (assets/acts/ `rooms`). */
const ROOM_OF: Readonly<Record<string, string>> = Object.assign({}, ...looks.map((l) => l.rooms ?? {}));
/** Whose paintings a kind goes by: one person's, or several people's who are one of it in turn. */
export const namesOf = (id: string): readonly string[] => [PAINTED[id] ?? id].flat();
const paintingOf = (id: string): string => namesOf(id)[0]!;
/** The one pose somebody is ever seen in, where it is not his rest: under a towel in a barber's chair (assets/acts/ `keeps`). */
const KEEPS: Readonly<Record<string, string>> = Object.assign({}, ...looks.map((l) => l.keeps ?? {}));
/** Whether somebody is ever seen in one pose, and so in what he sits in: a row of barber's chairs. */
export const keepsPose = (id: string): boolean => KEEPS[id] !== undefined;
const { bodies: bodied, faces: faced } = KNOWN;

/** Whether somebody of the new fights is painted, so his face is his own wherever a face is shown. */
export const hasOwnFace = (id: string): boolean => KEEPS[id] === undefined && faced.has(paintingOf(id));

/** The painting somebody of the new fights stands in, once he is painted: a fighter's rest, or the one of a person who stands by; null before. */
export function ownPainting(id: string): string | null {
  const name = paintingOf(id);
  return KNOWN.poses[name] !== undefined ? `char.${name}.idle` : KNOWN.people.has(name) ? `person.${name}` : null;
}

/** Whether an enemy fights in a body made from his own painting: until then he borrows another's (`ART_OF`). */
export const standsAsHimself = (id: string): boolean => bodied.has(`char.${paintingOf(id)}.${KEEPS[id] ?? "idle"}`);

/** Of a kind painted as more than one person, those who have a body of their own; nobody for any other kind. */
export const selvesOf = (id: string): readonly string[] => (namesOf(id).length < 2 ? [] : namesOf(id).filter(standsAsHimself));

/** The others painted for a trade, by the picture the first of them is (assets/acts/ `mates`). */
const MATES: Readonly<Record<string, readonly string[]>> = Object.assign({}, ...looks.map((l) => l.mates ?? {}));

/** Everybody a kind is drawn as, in the order they come in: the people it is painted as, or the one in its picture and the others of his trade. */
export const peopleOf = (id: string): readonly string[] => (selvesOf(id).length > 0 ? selvesOf(id) : [artIdOf(id), ...(MATES[artIdOf(id)] ?? []).filter(standsAsHimself)]);

/** The first of the trade somebody was painted for beside him (`mates`), or null for anybody else. */
export const firstOf = (id: string): string | null => Object.keys(MATES).find((first) => MATES[first]!.includes(id)) ?? null;

/** Everybody who is one of a kind and has paintings of his own: by the name on his plate, or by his place in the row. */
const SELVES: readonly string[] = [...Object.values(CAST_AS), ...Object.keys(PAINTED).flatMap((id) => (namesOf(id).length < 2 ? [] : namesOf(id))), ...Object.values(MATES).flat()];

/** An enemy drawn in another's paintings: each act says whose, in its own file (assets/acts/). */
export const ART_OF: Readonly<Record<string, string>> = Object.assign({}, ...looks.map((l) => l.paintedAs));

/**
 * A boss's pose painted under another pose's name (Her Mark 4c, C10): Ashworth was painted as an elite, his first blow
 * `char.ashworth.attack`; as the boss (and his Reflection, drawn on him) that painting is his `attack1`.
 */
const POSE_FILE: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  ashworth: { attack1: "attack" },
  // Captain Royce, a boss in the Flatfoot's paintings, which are an ordinary man's.
  flatfoot: { attack1: "attack", attack2: "attack", defeat: "hit" },
  // The detective in his diving dress: one painted blow for his fist and his shoulder.
  augie_diver: { boot: "attack", force: "attack" },
};

/** A painted figure's id in the finals' manifest (`characters`), for an enemy painted under another id. */
export const artIdOf = (id: string): string => (standsAsHimself(id) ? paintingOf(id) : (ART_OF[id] ?? id));

/** The painting of an enemy in a pose, without its ending. A boss painted with one blow gives it both times. */
export function enemyFile(id: string, pose: string): string {
  const art = artIdOf(id);
  if (bodied.has(`char.${art}.${KEEPS[id]}`)) return `char.${art}.${KEEPS[id]}`;
  const blow = /^attack\d$/.test(pose) && !bodied.has(`char.${art}.${pose}`) && bodied.has(`char.${art}.attack`) ? "attack" : undefined;
  return `char.${art}.${POSE_FILE[art]?.[pose] ?? blow ?? pose}`;
}

/** The painting of a person who stands by in another's until his own has a body (cast.ts WEARS, DRAWN_AS_ENEMY): his own, or null. */
function standingBy(who: string): { readonly file: string; readonly facing: Facing } | null {
  const own = ownPainting(who);
  return own === null || !bodied.has(own) ? null : { file: own, facing: own.startsWith("char.") ? "left" : "right" };
}

/** A plate content names that is another plate's picture (the build's ask 12: Ashworth's gate is the Act 3 painting). */
const PLATE_ALIAS: Readonly<Record<string, string>> = { "bg/case/ashworths_gate": "bg/act/3" };
/**
 * Busts the city's stations and pins need that no case's line has given a face (office-and-city.md §10.1: the vendor on
 * Ninth), and the office's one speaker: the road kid from Tuesday's fire at the door's glass on Act 1's day 9 (W4).
 */
export const HUB_BUSTS = ["vendor", "road_kid"] as const;
/**
 * The plates' portraits under the period names (BUILD-WORDS section 4's chrome; W13, 2026-12-09): a kind's bust by its
 * id, so the picture says what the name means and no line has to (EnemyPlate.tsx `KindFace`). Strand squaring the typed
 * statement heads a won run's summary (W10).
 */
export const PLATE_BUSTS = ["jungle_buzzard", "mack", "yard_bull", "nightbird", "torpedo", "flatfoot", "precinct_dick", "sandhog"] as const;
export const SUMMARY_BUSTS = ["strand_statement"] as const;
/**
 * The faces of the people who bring a lead or open a case (content story `speaker`) that W13 painted and no list above
 * holds: the map's pins and the district's stations show them. Regression (the words build's graphics loop, 2026-12-09):
 * Big Sal's and the pour man's pins asked for `bust/big_sal` and `bust/pour_man`, keys the catalog did not know.
 */
export const SPEAKER_BUSTS = ["big_sal", "foreman", "fulton_kid", "graves", "harbor_cop", "night_man", "peacoat", "pit_miner", "pour_man", "ragman", "stevedore", "truck_driver", "vail", "yard_man"] as const;
/** Who stands in the office of a morning with something to offer (content `Callers`) and is met nowhere else. */
export const CALLER_BUSTS = ["carmine", "company_doctor", "irma_krantz", "telegram_boy"] as const;
/**
 * Full figures the district stations stand beside their doorways (office-and-city.md §3.4, §10.1), with the way each is
 * painted (the finals' manifest `people[<id>].facing`): shown only where painted, the bust otherwise.
 */
// The voices painted whole as well (the brakeman, the desk sergeant, the housekeeper, the motorman, the super) stand
// beside their leads' doorways too. Regression (hub look, defect 11): their figures were painted but had no row here,
// so the brakeman stood as a coin-sized bust in the doorway's corner.
export const HUB_FIGURES: Readonly<Record<"doc" | "ida" | "vendor" | "brakeman" | "desk_sergeant" | "housekeeper" | "motorman" | "super", Facing>> = {
  doc: "left",
  ida: "left",
  vendor: "left",
  brakeman: "left",
  desk_sergeant: "left",
  housekeeper: "right",
  motorman: "left",
  super: "right",
};

/** The off-duty tiles with a picture of their own (Rest and the Fence show `bust/doc` and `bust/rosa`). */
export const DUTIES = ["study"] as const;

/** Skin A's stand-ins for Augie's poses (SPEC §8.2). */
const AUGIE_STANDIN: { readonly [P in AugiePose]: string } = {
  idle: "detective_idle",
  boot: "detective_punch",
  force: "detective_punch",
  lens: "detective_examine",
  look: "detective_idle",
  lips: "detective_idle",
  key: "detective_examine",
  book: "detective_examine",
  drink: "detective_idle",
  hurt: "detective_idle",
};

/** Skin A's act plates. */
const ACT_PLATE: Readonly<Record<number, string>> = { 1: "bg_alley", 2: "bg_alley_red", 3: "bg_lodge" };

/** Cards with their own stand-in art, by act recolour (SPEC §10: Haymaker and Shot of Rye only). */
const CARD_STANDIN: Readonly<Record<string, string>> = { haymaker: "card_haymaker", shot_of_rye: "card_rye" };

/** Cards not painted yet: each shows the painted moment nearest its own, of a card no run is offered any more, until its picture comes. */
const CARD_FROM: Readonly<Record<string, string>> = { drunk_and_disorderly: "last_call", crack_wise: "red_eye", come_on_in: "plant_a_tail", pin_it_on_him: "sweat_him", sleep_on_it: "same_time_tomorrow", every_man_has_his_price: "spare_no_expense", work_the_body: "kidney_punch" };

/** Things not painted yet, the same: a painted object of the office stands for each until its own comes. */
const RELIC_FROM: Readonly<Record<string, string>> = { late_city_final: "office/prop/paper" };

function standinFacing(name: string | null): Facing {
  return name !== null && name.startsWith("detective") ? "right" : "left";
}

/**
 * Packet A's sample sprites stand in only for the one kind each fits, so every
 * other kind keeps its own drawn figure: the hoodlum (hunched, a lead pipe) is
 * the Mugger, the cultist the Act 3 robed singers, the summoned thing a summon.
 * A character with a stand-in keeps it for every pose.
 */
function enemyStandin(def: EnemyDef, pose: string): string | null {
  if (def.id === "mugger") return pose === "attack" || pose === "attack1" || pose === "attack2" ? "hoodlum_attack" : "hoodlum_idle";
  if (def.role === "summon") return "summoned_idle";
  if (def.id === "chorister") return "cultist_idle";
  return null;
}

/**
 * The enemy whose art a derived enemy falls back to where its own is not on disk (story §10: the Debtor on the Mugger,
 * "a yard man"; encounter v2: the runner on the Pickpocket). Since art top-up 4 (the late notes, 2026-12-07 22:55) both
 * have their own figures (`char.runner.*`, `char.debtor.*`), which a row shows first (its own file before its parent's,
 * resolve.ts), so these stand only for an art set without them; the art tools here make no job for them.
 */
export const DERIVED_ENEMY: Readonly<Record<string, string>> = { debtor: "mugger", runner: "pickpocket" };

const row = (r: Omit<CatalogRow, "standinFacing" | "pose" | "parent"> & { readonly standinFacing?: Facing; readonly pose?: string; readonly parent?: string | null }): CatalogRow => ({
  ...r,
  pose: r.pose ?? null,
  parent: r.parent ?? null,
  // Only a figure faces a way; a plate, card or bust stand-in is shown as it is.
  standinFacing: r.standinFacing ?? (r.kind === "char" ? standinFacing(r.standin) : r.facing),
});

/** Which way each bystander's figure faces, as painted (the finals' manifest `people[<id>].facing`; tools/art/people.ts). */
const FIGURE_FACING: { readonly [P in (typeof FIGURES)[number] | (typeof ALT_FIGURES)[number]]: Facing } = {
  bridget: "right",
  landlady: "right",
  lottie: "left",
  june: "left",
  tuesday: "right",
  sorkin: "left",
  drifter: "right",
  driver: "left",
  dot: "right",
  rosa: "right",
  inspector: "right",
  men_in_the_forms: "right",
  hale: "left",
  dot_vault: "left",
  dot_cage: "left",
  dot_loft: "left",
  landlady_word: "right",
  foreman: "right",
  // Act 2's people and figures (Her Mark 4b, W13), as the finals' manifest paints them.
  strand: "right",
  nell: "right",
  dunne: "left",
  strikers: "left",
  company_guard: "right",
  coffee_wagon: "left",
  chairman_seated: "right",
  dot_clerk: "right",
  old_miner: "left",
  // The old miner's own figure is the old miner's painting (cast.ts FIGURE_FILE; Her Mark 4d), and faces as it does.
  old_sandhog: "left",
  // Act 3's people and figures (Her Mark 4c, W13), as the finals' manifest paints them.
  hale_crepe: "left",
  laundry_driver: "left",
  marked_man: "left",
  black_candle: "left",
  ashworth_lectern: "left",
  dot_ledgers: "right",
};

/** Packet A's alley stands in for a case played out on a street; every other place is drawn (assets/plates.ts). */
function casePlateStandin(caseId: string, act: number): string | null {
  return settingOf(caseId, act).place === "street" ? (ACT_PLATE[act] ?? null) : null;
}

/** Every row the content needs, in a stable order. */
export function buildCatalog(content: Content): CatalogRow[] {
  const rows: CatalogRow[] = [];
  for (const pose of AUGIE_POSES) {
    rows.push(row({ key: `char/augie/${pose}`, kind: "char", contentId: "augie", pose, file: `char.augie.${pose}`, standin: AUGIE_STANDIN[pose], facing: "right", poseScale: AUGIE_STANDIN[pose] === "detective_examine" ? 0.86 : 1, role: null, act: null }));
  }
  // As he is dressed for one fight (cast.ts DRESSED_IN): he stands, strikes and is hurt; the rest his standing body does.
  for (const dress of new Set(Object.values(DRESSED_IN))) for (const pose of DRESSED_POSES) rows.push(row({ key: `char/${dress}/${pose}`, kind: "char", contentId: dress, pose, file: enemyFile(dress, pose), standin: null, facing: "right", poseScale: 1, role: null, act: null }));
  const enemies = Object.values(content.enemies).sort((a, b) => (a.id < b.id ? -1 : 1));
  for (const def of enemies) {
    const poses = def.role === "boss" ? BOSS_POSES : ENEMY_POSES;
    for (const pose of poses) {
      const from = DERIVED_ENEMY[def.id];
      const art = standsAsHimself(def.id) ? undefined : ART_OF[def.id];
      const file = enemyFile(def.id, pose);
      rows.push(row({ key: `char/${def.id}/${pose}`, kind: "char", contentId: def.id, pose, file, parent: from !== undefined ? `char/${from}/${pose}` : art !== undefined ? `char/${art}/${pose}` : null, standin: enemyStandin(def, pose), facing: "left", poseScale: 1, role: def.role, act: def.acts[0] ?? 1 }));
    }
    // The Debtor's own figures, one per person it is shown as (cast.ts CAST_FIGURES; art top-up 3), drawn only where
    // their art is on disk (stage/casting.ts); with none, the Debtor wears the Mugger's art as before.
    if (def.id === "debtor") for (const fig of CAST_FIGURES) for (const pose of ENEMY_POSES) rows.push(row({ key: `char/${fig}/${pose}`, kind: "char", contentId: fig, pose, file: `char.${fig}.${pose}`, standin: null, facing: "left", poseScale: 1, role: null, act: null }));
  }
  for (const p of [...FIGURES, ...ALT_FIGURES]) rows.push(row({ key: `person/${p}`, kind: "person", contentId: p, file: `person.${FIGURE_FILE[p as (typeof FIGURES)[number]] ?? p}`, standin: null, facing: FIGURE_FACING[p], poseScale: 1, role: null, act: null }));
  // A cast enemy's figure while its wave waits (cast.ts WAITING_FIGURES: the Forty-First), drawn only where painted.
  for (const { figure, facing } of Object.values(WAITING_FIGURES)) rows.push(row({ key: `person/${figure}`, kind: "person", contentId: figure, file: `person.${figure}`, standin: null, facing, poseScale: 1, role: null, act: 3 }));
  for (const [p, facing] of Object.entries(HUB_FIGURES)) rows.push(row({ key: `person/${p}`, kind: "person", contentId: p, file: `person.${p}`, standin: null, facing, poseScale: 1, role: null, act: null }));
  // A person who falls back on an enemy's idle at bystander scale (Benny at the Bell's door): their own figure first,
  // else that idle's art (art top-up 4 painted the two sandhogs; Benny has none of his own).
  for (const [p, enemy] of Object.entries(DRAWN_AS_ENEMY)) {
    const own = standingBy(p);
    // Painted and with no body yet, he stands in the enemy's all the same: nobody is a flat painting in a fight.
    const file = own?.file ?? (ownPainting(p) === null ? `person.${p}` : enemyFile(enemy, "idle"));
    rows.push(row({ key: `person/${p}`, kind: "person", contentId: p, file, parent: own === null ? `char/${enemy}/idle` : null, standin: null, facing: own?.facing ?? DRAWN_FACING[p] ?? "left", poseScale: 1, role: null, act: null }));
  }
  for (const [p, worn] of Object.entries(WEARS)) {
    const own = standingBy(p);
    rows.push(row({ key: `person/${p}`, kind: "person", contentId: p, file: own?.file ?? `person.${worn}`, standin: null, facing: own?.facing ?? "right", poseScale: 1, role: null, act: null }));
  }
  // Old Tuesday with his stick and his bundle, for a place with no fire to stand at (figure-in.ts).
  rows.push(row({ key: "person/tuesday_afoot", kind: "person", contentId: "tuesday_afoot", file: "char.tuesday.idle", standin: null, facing: "right", poseScale: 1, role: null, act: null }));
  // The sleepers of a fight, each in his own painting of it (cast.ts ASLEEP_IN).
  for (const p of Object.values(ASLEEP_IN).flatMap((l) => Object.values(l))) rows.push(row({ key: `person/${p}`, kind: "person", contentId: p, file: `person.${p}`, standin: null, facing: "right", poseScale: 1, role: null, act: null }));
  // Whoever stands by in a body of his own needs nobody to stand in for him (Frankie, Mr. Laszlo).
  const standing = new Set(rows.map((r) => r.key));
  for (const p of Object.keys(content.people).sort()) {
    const own = standingBy(p);
    if (own !== null && !standing.has(`person/${p}`)) rows.push(row({ key: `person/${p}`, kind: "person", contentId: p, file: own.file, standin: null, facing: own.facing, poseScale: 1, role: null, act: null }));
  }
  // Two of one kind who are two people: each his own man once he has a body. One who goes by another kind's paintings has them there.
  for (const fig of SELVES) if (standsAsHimself(fig) && !enemies.some((e) => e.id === fig)) for (const pose of ENEMY_POSES) rows.push(row({ key: `char/${fig}/${pose}`, kind: "char", contentId: fig, pose, file: enemyFile(fig, pose), standin: null, facing: "left", poseScale: 1, role: null, act: null }));
  // Everybody of the new fights as his own painting shows him, whoever's body he still stands in: the wiki's page of him.
  const everybody = [...new Set([...enemies.map((e) => e.id as string), ...Object.keys(content.people), ...SELVES])];
  for (const id of everybody) {
    const own = ownPainting(id);
    if (own !== null) rows.push(row({ key: `own/${id}`, kind: "person", contentId: id, file: own, standin: null, facing: own.startsWith("char.") ? "left" : "right", poseScale: 1, role: null, act: null }));
  }
  for (const b of [...BUSTS, ...SPEAKERS, ...HUB_BUSTS, ...PLATE_BUSTS, ...SUMMARY_BUSTS, ...SPEAKER_BUSTS, ...CALLER_BUSTS]) rows.push(row({ key: `bust/${b}`, kind: "bust", contentId: b, file: `bust.${b}`, standin: null, facing: "right", poseScale: 1, role: null, act: null }));
  // The faces of the new fights' people, cut from their own paintings or painted.
  const faces = everybody.filter((id) => hasOwnFace(id) && !(BUSTS as readonly string[]).includes(id));
  for (const id of faces) rows.push(row({ key: `bust/${id}`, kind: "bust", contentId: id, file: `bust.${paintingOf(id)}`, standin: null, facing: "right", poseScale: 1, role: null, act: null }));
  for (const [p, b] of Object.entries(BUST_OF)) if (!faces.includes(p)) rows.push(row({ key: `bust/${p}`, kind: "bust", contentId: p, file: `bust.${b}`, parent: `bust/${b}`, standin: null, facing: "right", poseScale: 1, role: null, act: null }));
  for (const d of DISTRICTS) rows.push(row({ key: `bg/district/${d}`, kind: "bgDistrict", contentId: d, file: `bg.district.${d}`, standin: null, facing: "right", poseScale: 1, role: null, act: null }));
  const cases = Object.values(content.cases).sort((a, b) => (a.id < b.id ? -1 : 1));
  const own = new Set(cases.map((c) => `bg/case/${c.id}`));
  for (const c of cases) {
    const s = settingOf(c.id, c.act);
    // Acts 2 and 3 stage a case on the plate content names (a district, an Act 1 picture reused, the Bell for Benny's
    // envelope): its picture is that plate's. Act 1 keeps its settings, where a district case has a picture of its own.
    const named = PLATE_ALIAS[c.place.plate] ?? c.place.plate;
    const parent = c.act > 1 ? (named === `bg/case/${c.id}` ? null : named) : s.place === "district" ? `bg/district/${s.district}` : named.startsWith("bg/case/") && named !== `bg/case/${c.id}` ? named : null;
    rows.push(row({ key: `bg/case/${c.id}`, kind: "bgCase", contentId: c.id, file: `bg.case.${ROOM_OF[c.id] ?? c.id}`, parent, standin: casePlateStandin(c.id, c.act), facing: "right", poseScale: 1, role: null, act: c.act }));
  }
  // The plates content names that are no case's own (Under Crown Hill, both its forms'; Ashworth's gate, the Act 3 painting).
  const named = [...new Set(cases.filter((c) => c.act > 1 && !own.has(c.place.plate) && c.place.plate.startsWith("bg/case/")).map((c) => [c.place.plate, c.act] as const).map(([k, a]) => `${k}@${a}`))].sort();
  for (const n of named) {
    const [key, act] = n.split("@") as [string, string];
    const id = key.slice("bg/case/".length);
    rows.push(row({ key, kind: "bgCase", contentId: id, file: `bg.case.${id}`, parent: PLATE_ALIAS[key] ?? null, standin: null, facing: "right", poseScale: 1, role: null, act: Number(act) }));
  }
  for (const a of [1, 2, 3]) rows.push(row({ key: `bg/act/${a}`, kind: "bgAct", contentId: String(a), file: `bg.act.${a}`, standin: ACT_PLATE[a] ?? null, facing: "right", poseScale: 1, role: null, act: a }));
  for (const c of cases) rows.push(row({ key: `scene/${c.id}`, kind: "scene", contentId: c.id, file: `scene.${c.id}`, standin: null, facing: "left", poseScale: 1, role: null, act: c.act }));
  for (const o of OVERLAYS) rows.push(row({ key: o.key, kind: o.kind, contentId: o.id, file: `${o.kind}.${o.id}`, standin: null, facing: "right", poseScale: 1, role: null, act: 3 }));
  for (const o of STAGE_PROPS) rows.push(row({ key: o.key, kind: o.kind, contentId: o.id, file: `${o.kind}.${o.id}`, standin: null, facing: "right", poseScale: 1, role: null, act: o.act }));
  const cards = Object.values(content.cards).sort((a, b) => (a.id < b.id ? -1 : 1));
  for (const c of cards) rows.push(row({ key: `card/${c.id}`, kind: "card", contentId: c.id, file: `card.${c.id}`, parent: CARD_FROM[c.id] === undefined ? null : `card/${CARD_FROM[c.id]}`, standin: CARD_STANDIN[c.id] ?? null, facing: "right", poseScale: 1, role: null, act: null }));
  const relics = Object.values(content.relics).sort((a, b) => (a.id < b.id ? -1 : 1));
  for (const r of relics) rows.push(row({ key: `relic/${r.id}`, kind: "relic", contentId: r.id, file: `relic.${r.id}`, parent: RELIC_FROM[r.id] ?? null, standin: null, facing: "right", poseScale: 1, role: null, act: null }));
  for (const p of PANELS) rows.push(row({ key: `panel/${p}`, kind: "panel", contentId: p, file: `panel.${p}`, standin: null, facing: "right", poseScale: 1, role: null, act: null }));
  // A beat's wordless panel content names (rule 183's `BeatDef.panel`) that the list above lacks: the Ashworth House's
  // glass opening (`panel.mirror_open`, Her Mark 4c). Regression: with no row the beat opened on a blank screen.
  const panels = new Set<string>(PANELS);
  for (const c of cases) for (const b of c.beats) if (b.panel !== undefined) {
    const p = b.panel.slice("panel.".length);
    if (panels.has(p)) continue;
    panels.add(p);
    rows.push(row({ key: `panel/${p}`, kind: "panel", contentId: p, file: `panel.${p}`, standin: null, facing: "right", poseScale: 1, role: null, act: c.act }));
  }
  for (const d of DUTIES) rows.push(row({ key: `duty/${d}`, kind: "duty", contentId: d, file: `duty.${d}`, standin: null, facing: "right", poseScale: 1, role: null, act: null }));
  // The pictures between cases (office-and-city.md §10.1): drawn in code (draw/hub.ts) until the art run paints them.
  for (const k of HUB_ART) rows.push(row({ key: k, kind: "hub", contentId: k, file: k.replaceAll("/", "."), standin: null, facing: "right", poseScale: 1, role: null, act: null }));
  // The last act's ritual pieces (rules 189-193; Her Mark 4c, K4 and W13): each kind's `piece/<kind>`, and every picture
  // a find or a carried piece names (the book's find is page one's picture; the taper, the tallow, Tuesday's chalk and
  // the trolley bell their own), for the run bar, the blotter, a lead's find, the receipt and the mirror's steps.
  for (const k of pieceArt(content)) rows.push(row({ key: k, kind: "hub", contentId: k, file: k.replaceAll("/", "."), standin: null, facing: "right", poseScale: 1, role: null, act: 3 }));
  const listed = new Set(rows.map((r) => r.key));
  for (const k of storyArt()) {
    if (listed.has(k)) continue;
    const bust = k.startsWith("bust/");
    rows.push(row({ key: k, kind: bust ? "bust" : "hub", contentId: bust ? k.slice("bust/".length) : k, file: k.replaceAll("/", "."), standin: null, facing: "right", poseScale: 1, role: null, act: null }));
  }
  return rows;
}

/** Rules 189-193: every piece picture content can put in the kit, sorted: each kind's, and each find's and carried piece's own. */
export function pieceArt(content: Content): string[] {
  const keys = new Set<string>(["book", ...KIT_KINDS].map((k) => `piece/${k}`));
  for (const c of Object.values(content.cases)) if (c.find !== undefined) keys.add(c.find.picture ?? `piece/${c.find.kind}`);
  for (const a of content.acts) for (const c of a.carried ?? []) keys.add(c.find.picture ?? `piece/${c.find.kind}`);
  return [...keys].sort();
}

/**
 * The pictures the story names beside its words (BUILD-WORDS W5, W6; W13 painted them): every face that says a close, an
 * intro line or brings a lead, a receipt's head, a close's found thing, a lead card's own picture and its corner's
 * thing, sorted.
 */
export function storyArt(): string[] {
  const keys = new Set<string>();
  const face = (s: string | undefined) => {
    if (s !== undefined && s !== "augie") keys.add(s);
  };
  for (const c of pageStory.cases) {
    face(c.speaker);
    face(c.hands?.by);
    face(c.head);
    for (const k of [c.picture?.cracked, c.picture?.passed, ...(c.picture?.when ?? []).map((w) => w.then)]) face(k);
  }
  for (const d of noirStory.daysOff) face(d.speaker);
  // The intro's faces beside its lines (Ida's, and Augie's in 1931 on panel 4).
  for (const p of noirStory.intro) {
    face(p.by);
    face(p.then?.by);
  }
  for (const ch of noirStory.channels) face(ch.bringer);
  for (const k of [...Object.values(leadBringers), ...Object.values(leadPictures), ...Object.values(leadCorners)]) face(k);
  return [...keys].sort();
}

/**
 * catalog.gen.ts's text for a list of rows. A list for each kind, for TypeScript gives up on one of some eleven hundred
 * (TS2590), and git keeps both sides' lines of this file (.gitattributes): a list cut by count moved its cut with every
 * row, and a merge then held it twice.
 */
export function catalogSource(rows: readonly CatalogRow[]): string {
  const parts = [...new Set(rows.map((r) => r.kind))].map((kind) => ({ name: `${kind.toUpperCase()}_ROWS`, rows: rows.filter((r) => r.kind === kind) }));
  return [
    "// Generated by scripts/sync-art.ts from content (SPEC §10). Do not edit; run `pnpm client:art`.",
    "// test/shared/assets.test.ts fails when this file is stale.",
    "",
    'import type { CatalogRow } from "./catalog.ts";',
    "",
    ...parts.map((part) => [`const ${part.name}: readonly CatalogRow[] = [`, ...part.rows.map((r) => `  ${JSON.stringify(r)},`), "];", ""].join("\n")),
    `export const CATALOG: readonly CatalogRow[] = [${parts.map((part) => `...${part.name}`).join(", ")}];`,
    "",
  ].join("\n");
}

/** What an art style's folder holds, written by scripts/sync-art.ts and loaded by the page. */
export type ArtStatus = {
  /** The art style (`public/art/<style>/`). */
  readonly style: string;
  /** The finals folder the real art came from, relative to the repository, or null when there was none. */
  readonly source: string | null;
  /** Real art present, file name (without extension) to its file with extension. */
  readonly real: Readonly<Record<string, string>>;
  /** Stand-ins present, by stand-in name, with the act recolours (`_red`, `_green`) as their own names. */
  readonly standins: Readonly<Record<string, string>>;
  /** Each real file's name in a build: a hash of the painting it was made from and how (scripts/pictures.ts). The build's alone. */
  readonly made?: Readonly<Record<string, string>>;
};

/** A character's entry in the finals' manifest.json (tools/art/finals.ts `CharacterEntry`). */
export type ManifestCharacter = {
  /** Where the face is on the idle's canvas, where the art measured it: its middle's x as a share of the width, its y and its disc's radius as shares of the height. */
  readonly head?: readonly [number, number, number];
  /** The idle figure's height in stage units (a unit is the background's height). */
  readonly height: number;
  /** Every pose file's size in pixels. */
  readonly canvas: readonly [number, number];
  /** The canvas row where every pose's feet end. */
  readonly baseline: number;
  /** The canvas column under the middle of the feet in every pose. */
  readonly anchor: number;
  readonly poses: readonly string[];
};

/** A bystander's entry in the finals' manifest.json: one image, measured as a character's idle is. */
export type ManifestPerson = Omit<ManifestCharacter, "poses">;

/** The parts of tools/art/finals.ts's manifest.json the client reads. */
export type ArtManifest = {
  /** A sprite's pixels per stage unit: a canvas is drawn at (the background's height on screen / this). */
  readonly spritePxPerUnit: number;
  readonly characters: Readonly<Record<string, ManifestCharacter>>;
  /** The bystanders' figures by person id (rule 184); empty in a manifest from before they were painted. */
  readonly people: Readonly<Record<string, ManifestPerson>>;
  /** Background key (`bg/case/<id>`, `bg/district/<id>`, `bg/act/<n>`) to whether it rains there. */
  readonly raining: Readonly<Record<string, boolean>>;
  /**
   * Background key to its occluders: the plate's own foreground cut as polygons (the bed, the barrels, the desk), each a
   * list of [x, y] shares of the unmirrored plate, which bystanders and waiting figures stand behind (ui-v2 D15; audit
   * 5.5's cuts). Empty until the art cuts them.
   */
  readonly occluders: Readonly<Record<string, readonly Polygon[]>>;
  /**
   * Background key to its ways' openings by way id (the window's glass, the drain's gap, the cab's window), each a
   * polygon in shares of the unmirrored plate, a wave's figures drawn inside it (ui-v2 D12; the screen's ask 1, painted by
   * art top-up 2). Empty for a plate with none.
   */
  readonly ways: Readonly<Record<string, Readonly<Record<string, Polygon>>>>;
  /**
   * The figures a cast enemy is drawn as (art top-up 3): enemy kind to cast name to figure ids, in the order the screen
   * takes them (resolve.ts `castFigure`).
   */
  readonly casts: Readonly<Record<string, Readonly<Record<string, readonly string[]>>>>;
  /** The pictures between cases as the art measured them (tools/art/hubspots.ts); empty before they were painted. */
  readonly hub: HubManifest;
};

/** A box as shares of a picture: left, top, width, height. */
export type ShareBox = readonly [x: number, y: number, w: number, h: number];

/** The painted map's measurements (`hub["map/harrow"]`): every polygon a share of the map picture. */
export type HubMap = {
  readonly districts: Readonly<Record<string, Polygon>>;
  /** The days off's buildings, each its painted sign or front. */
  readonly buildings: Readonly<Record<string, Polygon>>;
  /** Cases' pins the art moved onto their painted landmarks. */
  readonly where: Readonly<Record<string, { readonly district: string; readonly spot: readonly [number, number] }>>;
};

/** The painted office's measurements (`hub["office/base"]`): shares of the office picture. */
export type HubOffice = {
  readonly hotspots: Readonly<Record<string, Polygon>>;
  /** The box the act's window view is drawn in, behind the painting (its panes are clear). */
  readonly window: ShareBox;
  /** The door's frosted pane, where visitors' silhouettes stand and the lettering is drawn. */
  readonly doorGlass: ShareBox;
  /** The wall map's paper, where the day's pins are drawn in miniature. */
  readonly wallMap: Polygon;
  /** Where each arrival prop lands (its middle) and how tall it is drawn. */
  readonly props: Readonly<Record<string, { readonly at: readonly [number, number]; readonly height: number }>>;
};

/** A shop's measurements (`hub["shop/pawnshop"]`, `hub["shop/gilded_bell"]`): shares of the shop's picture. */
export type HubShop = {
  /** The counter's front, drawn again over the host. */
  readonly counter: Polygon;
  /** Where the wares lie. */
  readonly top: Polygon;
  /** The removal's place: Sorkin's ticket spike, Rosa's slate. */
  readonly removal: Polygon;
  /** The host's figure: the middle of the feet at x, the baseline at `feet`, `height` the figure's height. */
  readonly host: { readonly person: string; readonly x: number; readonly feet: number; readonly height: number };
};

export type HubManifest = {
  readonly map: HubMap | null;
  readonly office: HubOffice | null;
  readonly shops: Readonly<Record<string, HubShop>>;
};

/** A polygon on a plate: [x, y] shares of the unmirrored picture. */
export type Polygon = readonly (readonly [number, number])[];

const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/** A figure's height, canvas, baseline and anchor, or null when one is missing. */
function measuredOf(c: Record<string, unknown>): ManifestPerson | null {
  const canvas = c["canvas"] as unknown[];
  if (!num(c["height"]) || !Array.isArray(canvas) || !num(canvas[0]) || !num(canvas[1]) || !num(c["baseline"]) || !num(c["anchor"])) return null;
  const head = c["head"] as unknown[] | undefined;
  const measured = { height: c["height"], canvas: [canvas[0], canvas[1]] as const, baseline: c["baseline"], anchor: c["anchor"] };
  return Array.isArray(head) && num(head[0]) && num(head[1]) && num(head[2]) ? { ...measured, head: [head[0], head[1], head[2]] } : measured;
}

/** Reads a manifest.json, or null when it is not one (the page then draws every figure's height from its role). */
export function parseManifest(data: unknown): ArtManifest | null {
  if (data === null || typeof data !== "object") return null;
  const d = data as Record<string, unknown>;
  const stage = d["stage"] as Record<string, unknown> | undefined;
  const chars = d["characters"] as Record<string, Record<string, unknown>> | undefined;
  const bgs = d["backgrounds"] as Record<string, Record<string, unknown>> | undefined;
  if (stage === undefined || !num(stage["spritePxPerUnit"]) || chars === undefined || bgs === undefined) return null;
  const characters: Record<string, ManifestCharacter> = {};
  for (const [id, c] of Object.entries(chars)) {
    const m = measuredOf(c);
    if (m === null) return null;
    characters[id] = { ...m, poses: Array.isArray(c["poses"]) ? (c["poses"] as string[]) : [] };
  }
  const people: Record<string, ManifestPerson> = {};
  for (const [id, c] of Object.entries((d["people"] as Record<string, Record<string, unknown>> | undefined) ?? {})) {
    const m = measuredOf(c);
    if (m === null) return null;
    people[id] = m;
  }
  const raining: Record<string, boolean> = {};
  const occluders: Record<string, Polygon[]> = {};
  const ways: Record<string, Record<string, Polygon>> = {};
  for (const [k, b] of Object.entries(bgs)) {
    raining[k] = b["raining"] === true;
    const polys = (Array.isArray(b["occluders"]) ? (b["occluders"] as unknown[]) : []).map(polygonOf).filter((p) => p !== null);
    if (polys.length > 0) occluders[k] = polys;
    const w = b["ways"];
    if (w !== null && typeof w === "object")
      for (const [id, p] of Object.entries(w as Record<string, unknown>)) {
        const poly = polygonOf(p);
        if (poly !== null) (ways[k] ??= {})[id] = poly;
      }
  }
  const casts: Record<string, Record<string, string[]>> = {};
  const c = d["casts"];
  if (c !== null && typeof c === "object")
    for (const [enemy, names] of Object.entries(c as Record<string, unknown>))
      if (names !== null && typeof names === "object")
        for (const [name, figs] of Object.entries(names as Record<string, unknown>))
          if (Array.isArray(figs) && figs.every((f) => typeof f === "string" && f in characters)) (casts[enemy] ??= {})[name] = figs as string[];
  return { spritePxPerUnit: stage["spritePxPerUnit"], characters, people, raining, occluders, ways, casts, hub: hubOf(d["hub"]) };
}

const polys = (v: unknown): Record<string, Polygon> => {
  const out: Record<string, Polygon> = {};
  if (v !== null && typeof v === "object") for (const [k, p] of Object.entries(v as Record<string, unknown>)) { const q = polygonOf(p); if (q !== null) out[k] = q; }
  return out;
};
const pt = (v: unknown): readonly [number, number] | null => (Array.isArray(v) && num(v[0]) && num(v[1]) ? [v[0], v[1]] : null);
const shareBox = (v: unknown): ShareBox | null => {
  if (!Array.isArray(v) || v.length !== 4) return null;
  const [x, y, w, h] = v as unknown[];
  return num(x) && num(y) && num(w) && num(h) ? [x, y, w, h] : null;
};
const obj = (v: unknown): Record<string, unknown> | null => (v !== null && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null);

/** The manifest's `hub`, each picture's part read only when it is whole (a part with a field missing is left out). */
function hubOf(v: unknown): HubManifest {
  const h = obj(v) ?? {};
  const m = obj(h["map/harrow"]);
  const where: Record<string, { district: string; spot: readonly [number, number] }> = {};
  for (const [c, w] of Object.entries(obj(m?.["where"]) ?? {})) {
    const e = obj(w);
    const spot = pt(e?.["spot"]);
    if (e !== null && typeof e["district"] === "string" && spot !== null) where[c] = { district: e["district"], spot };
  }
  const map: HubMap | null = m === null ? null : { districts: polys(m["districts"]), buildings: polys(m["buildings"]), where };
  const o = obj(h["office/base"]);
  const win = shareBox(o?.["window"]);
  const glass = shareBox(o?.["doorGlass"]);
  const wall = polygonOf(o?.["wallMap"]);
  const props: Record<string, { at: readonly [number, number]; height: number }> = {};
  for (const [k, p] of Object.entries(obj(o?.["props"]) ?? {})) {
    const e = obj(p);
    const at = pt(e?.["at"]);
    if (at !== null && num(e?.["height"])) props[k] = { at, height: e["height"] };
  }
  const office: HubOffice | null = o === null || win === null || glass === null || wall === null ? null : { hotspots: polys(o["hotspots"]), window: win, doorGlass: glass, wallMap: wall, props };
  const shops: Record<string, HubShop> = {};
  for (const k of ["shop/pawnshop", "shop/gilded_bell"]) {
    const s = obj(h[k]);
    const host = obj(s?.["host"]);
    const counter = polygonOf(s?.["counter"]);
    const top = polygonOf(s?.["top"]);
    const removal = polygonOf(s?.["removal"]);
    if (s === null || host === null || counter === null || top === null || removal === null || typeof host["person"] !== "string" || !num(host["x"]) || !num(host["feet"]) || !num(host["height"])) continue;
    shops[k] = { counter, top, removal, host: { person: host["person"], x: host["x"], feet: host["feet"], height: host["height"] } };
  }
  return { map, office, shops };
}

/** A polygon of three or more [x, y] points, or null. */
function polygonOf(p: unknown): Polygon | null {
  if (!Array.isArray(p) || p.length < 3 || !p.every((q) => Array.isArray(q) && num(q[0]) && num(q[1]))) return null;
  return (p as [number, number][]).map(([x, y]) => [x, y] as const);
}
