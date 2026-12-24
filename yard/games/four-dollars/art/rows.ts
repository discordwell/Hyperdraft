// The rows the art tools paint: the client's catalog (packages/client/src/
// shared/assets/catalog.ts), which content decides, and what the art makes
// ahead of it. Encounter v2 (design-v2/encounter-v2.md §2.6, §7) stages
// bystanders, gives the detective a ninth pose for forcing doors, and wants
// pictures for cases the client still stages on their district's plate; the
// written cases (top-up 2) add a card, voices whose lines show a face, and
// the detective facing left where the subject of his step is at his left.
// The art is painted now and drops in under the same keys and files when the
// client lists them. So the catalog (jobs.ts) and the finals (finals.ts)
// both work from these rows:
//
// - every client row, except that a background the style paints a picture
//   of its own for (a case the client stages on its district) is shown from
//   that picture rather than its parent's;
// - the detective's poses in EXTRA_AUGIE_POSES the client does not list yet;
// - one `bust/<id>` row per person in people.ts with a bust the client does not list yet;
// - one `card/<id>` row per card in EXTRA_CARDS the client does not list yet;
// - one `person/<id>` row per bystander (people.ts) the client does not list yet;
// - the Debtors as people (debtors.ts, top-up 3): `char/<figure>/<pose>` for each figure's idle, attack and hit,
//   after the Debtor's own rows;
// - Study's tile on the board of leads (top-up 3): `duty/study`, a square cut-out as the Rest and Fence tiles'
//   busts are (yard-screen run/Board.tsx OffDuty: `bust/doc`, `bust/rosa`).
// - Acts 2 and 3 (art-acts, 2026-12-05; acts.ts): `char/<id>/<pose>` for each enemy, elite and boss of the two acts,
//   `bg/case/<id>` for their 15 new plates (with the act), `panel/<id>` for Act 3's five ending panels, the two
//   overlays `fx/mirror_door` and `scene/landlord`, and `bust/<id>` for the voices (people.ts VOICES).
// - The screens between cases (art-hub, 2026-12-06; hub.ts): `map/<id>`, `office/<id>`, `shop/<id>`, `dayoff/<id>`
//   and `panel/intro/<id>`, each filed under its key with dots for slashes.
// - Story v3 (2026-12-08): no row for a client row in RETIRED.

import type { AssetKind, CatalogRow, Facing } from "../../../packages/client/src/shared/assets/catalog.ts";
import { ACT_FIGURES, ACT_PLATES, OVERLAYS, posesOf } from "./acts.ts";
import { DEBTOR_FIGURES, DEBTOR_POSES } from "./debtors.ts";
import { PEOPLE, VOICES } from "./people.ts";
import type { HubKind } from "./hub.ts";
import { HUB, hubFile } from "./hub.ts";
import { ENEMY_NAMES, EXTRA_POSES, OWN_SKINS } from "./skins.ts";
import { WORDS } from "./words.ts";

/** What an art row draws: a client asset kind, a bystander's figure, or an off-duty tile's picture on the board of leads. */
export type ArtKind = AssetKind | "person" | "duty" | "fx" | HubKind;
export type ArtRow = Omit<CatalogRow, "kind"> & { readonly kind: ArtKind };

/**
 * The detective's poses the art paints beyond the client's AUGIE_POSES, with the way each faces: `force`, a shoulder
 * driven into a door (encounter v2 §7); and three poses painted facing left, never mirrored, for a step whose subject
 * is at his left (the screen's ask 4, 2026-12-04: ui-v2 D14): `lips.left` (the wine cellar's Calm her, Bridget at his
 * left), `force.left` (Somebody's Been in Her Room's Down the stairs, the doorway at the left edge, which content
 * stages as a force step) and `boot.left` (asked by the screen for that step when it was a boot step). Top-up 3
 * (2026-12-05): `book.left` (the screen's ask 5: The Gray Homburg's bill of lading, the crate at his left) and
 * `lens.left`, the crouch facing left; and `look` with `look.left`, a man standing and watching something across the
 * room, for the lens steps that watch people rather than search the floor (spot the dips, watch the shells, the payday
 * crowd), which drew the crouch on ten of the 27 first turns.
 */
export const EXTRA_AUGIE_POSES: Readonly<Record<string, Facing>> = {
  force: "right",
  "lips.left": "left",
  "force.left": "left",
  "boot.left": "left",
  "book.left": "left",
  "lens.left": "left",
  look: "right",
  "look.left": "left",
  // Top-up 4 (2026-12-07; yard-anim motion-design.md §4.12): a guard for every blocked hit and Block card, and a stagger
  // to one knee for a hit of 15 or more and the loss's last frame.
  guard: "right",
  stagger: "right",
  // Top-up 5 (2026-12-07; yard-anim motion-look.md defect 7): halfway from the hurt pose back to rest, so the cut back
  // does not move his head 30 px in one frame.
  recover: "right",
};

/** The off-duty tiles the art paints a picture for (top-up 3): Study's, where Rest and the Fence show a bust. */
export const DUTY_TILES = ["study"] as const;

/** Act 3's ending panels (act3-staged §3.10, §8 Panels), painted at `panel.ball`'s size with no text. */
export const ACT_PANELS = ["ledger", "doorstep_home", "doorstep_shut", "last_image", "last_image_alone"] as const;

/**
 * Story v2's panels (docs/yard/noir/story-v2/art-list.md A2 to A4, 2026-12-07), painted ahead of its build from their
 * scenes (scenes.ts PANEL_SCENES), each in the act its scene names.
 */
export const STORY_PANELS = ["a1.book", "a1.pages", "a1.lighter", "a1.hill", "a2.home", "a2.office", "a2.pithead", "a2.under", "a2.dawn", "a2.dawn_walt", "a3.office", "a3.carbon", "a3.clerk", "a3.road", "mirror_open", "end.windows", "end.court"] as const;

const OLD_HOOK = "with the old hook (story v3, Her Mark, 2026-12-08)";
const ONE_LOOK = "as one person's second look (story v2 C12, Her Mark 4d)";

/** Cards the written cases give that this worktree's content does not list yet (yard-core2, game2-drink 2026-12-04: the Jungle Buzzard's Sneaky Pete). A brief in subjects/cards.json paints each. */
// Top-up 4 (2026-12-07): the six cards yard-join's content added with no picture (the spikes and multiply designs,
// 2026-12-06): Airtight Case, Dead to Rights, Method, Take a Few More, Rub Salt In, Throw the Book at Him.
export const EXTRA_CARDS = ["sneaky_pete", "airtight_case", "dead_to_rights", "method", "on_the_payroll", "rub_salt_in", "throw_the_book"] as const;

/**
 * Pictures painted no more, each by the key that took its place and why. Story v3 (Her Mark, docs/yard/noir/story-v3/
 * art-list.md, 2026-12-08): the old hook's, which content and the client renamed, so no row asks for them. Her Mark 4d
 * (story v2 C12, one person, one look): three people's own figures that no picture draws, since each stands only on a
 * pose painted from it. The catalog names each among the skipped with why (tables.ts), so its file that stays in final/B
 * is accounted for (finals.ts removes only a file a row names). A client that still lists one is not asked to paint it.
 */
export const RETIRED: Readonly<Record<string, { readonly kind: string; readonly by: string; readonly why: string }>> = {
  "relic/four_dollars": { kind: "relic", by: "relic/float", why: OLD_HOOK },
  "panel/intro/four_dollars": { kind: "panel", by: "panel/intro/desk", why: OLD_HOOK },
  "panel/intro/stairs": { kind: "panel", by: "panel/intro/stove", why: OLD_HOOK },
  "office/prop/dollars": { kind: "office", by: "office/prop/blotter", why: OLD_HOOK },
  // Alderman Ashworth stands only at the Ball's lectern, and his face beside his lines there is cut from that figure.
  "person/ashworth": { kind: "person", by: "person/ashworth_lectern", why: ONE_LOOK },
  // Matt Gorski stands only in the rally's chair, and his face is his bust.
  "person/chairman": { kind: "person", by: "person/chairman_seated", why: ONE_LOOK },
  // The old miner (content's old_sandhog) stands on the old miner's painting, his own figure since Her Mark 4d.
  "person/old_sandhog": { kind: "person", by: "person/old_miner", why: ONE_LOOK },
};

const BACKGROUND: ReadonlySet<ArtKind> = new Set(["bgCase", "bgDistrict", "bgAct"]);

const ahead = (key: string, kind: ArtKind, contentId: string, file: string, facing: Facing, pose: string | null = null, act: number | null = null): ArtRow => ({
  key,
  kind,
  contentId,
  pose,
  file,
  parent: null,
  standin: null,
  facing,
  standinFacing: facing,
  poseScale: 1,
  role: null,
  act,
});

/**
 * `ownPicture` says whether the style paints a background its own picture: the catalog asks whether the packet has a
 * scene for it (scenes.ts), the finals whether its raw image exists.
 */
export function artRows(rows: readonly CatalogRow[], ownPicture: (row: CatalogRow) => boolean): ArtRow[] {
  const have = new Set(rows.map((r) => r.key));
  // A background the style paints its own picture of, and (top-up 4) an enemy content draws on another's painting that the
  // art paints a figure of its own (skins.ts OWN_SKINS: the Runner, the Debtor), is shown from its own once it exists.
  const own = (r: CatalogRow): boolean => (BACKGROUND.has(r.kind) || (r.kind === "char" && OWN_SKINS[r.contentId] !== undefined)) && r.parent !== null && ownPicture(r);
  // M2 (2026-12-07): three rules for a client that lags the art (the trunk's client, before it takes top-up 4). A person the
  // art paints a figure of (people.ts PEOPLE: the two sandhogs) is shown from that figure, not from the enemy's idle the
  // client stands in its place (cast.ts DRAWN_AS_ENEMY); an enemy the art paints under a person's id (skins.ts ENEMY_NAMES:
  // Benny Lusk is Benny, one face) shows that person's poses, so the catalog never asks for a second face; and a picture
  // between cases keeps the kind the art paints it as (hub.ts), where the client files them all as "hub".
  const mine = (r: CatalogRow): ArtRow => {
    if (r.kind === "person" && r.parent !== null && PEOPLE[r.contentId] !== undefined) return { ...r, parent: null };
    const as = ENEMY_NAMES[r.contentId];
    if (r.kind === "char" && as !== undefined && r.parent === null) return { ...r, parent: `char/${as}/${r.pose ?? "idle"}` };
    // Her Mark 4c (W13): a pose the client reads from another pose's painting (catalog.ts POSE_FILE: Ashworth, painted as
    // an elite, strikes first as the boss in his attack painting) shows that pose, so the painting has one job.
    const painted = r.file.slice(r.file.lastIndexOf(".") + 1);
    if (r.kind === "char" && r.parent === null && r.pose !== null && painted !== r.pose) return { ...r, parent: `char/${r.contentId}/${painted}` };
    const hub = HUB[r.key];
    if (r.kind === "hub" && hub !== undefined) return { ...r, kind: hub.kind };
    return own(r) ? { ...r, parent: null } : r;
  };
  const out: ArtRow[] = rows.filter((r) => RETIRED[r.key] === undefined).map(mine);
  const after = (pred: (r: ArtRow) => boolean, add: readonly ArtRow[]): void => {
    const fresh = add.filter((r) => !have.has(r.key));
    const at = out.map(pred).lastIndexOf(true);
    out.splice(at < 0 ? out.length : at + 1, 0, ...fresh);
  };
  after(
    (r) => r.contentId === "augie" && r.kind === "char",
    Object.entries(EXTRA_AUGIE_POSES).map(([pose, facing]) => ahead(`char/augie/${pose}`, "char", "augie", `char.augie.${pose}`, facing, pose)),
  );
  after(
    (r) => r.kind === "bust",
    Object.entries(PEOPLE)
      .filter(([, p]) => p.bust !== undefined)
      .map(([id]) => ahead(`bust/${id}`, "bust", id, `bust.${id}`, "right")),
  );
  after(
    (r) => r.kind === "card",
    EXTRA_CARDS.map((id) => ahead(`card/${id}`, "card", id, `card.${id}`, "right")),
  );
  after(
    (r) => r.contentId === "debtor" && r.kind === "char",
    Object.keys(DEBTOR_FIGURES).flatMap((id) => DEBTOR_POSES.map((pose) => ahead(`char/${id}/${pose}`, "char", id, `char.${id}.${pose}`, "left", pose))),
  );
  after(
    (r) => r.kind === "bust",
    Object.keys(VOICES).map((id) => ahead(`bust/${id}`, "bust", id, `bust.${id}`, "right")),
  );
  for (const [id, p] of Object.entries(PEOPLE)) if (!have.has(`person/${id}`) && RETIRED[`person/${id}`] === undefined) out.push(ahead(`person/${id}`, "person", id, `person.${id}`, p.facing));
  for (const id of DUTY_TILES) if (!have.has(`duty/${id}`)) out.push(ahead(`duty/${id}`, "duty", id, `duty.${id}`, "right"));
  // Acts 2 and 3: the figures, the plates, the panels and the overlays, each only while the client does not list it.
  const push = (r: ArtRow): void => void (have.has(r.key) ? undefined : out.push(r));
  for (const [id, f] of Object.entries(ACT_FIGURES)) for (const pose of posesOf(f)) push(ahead(`char/${id}/${pose}`, "char", id, `char.${id}.${pose}`, "left", pose, f.act));
  for (const [id, act] of Object.entries(ACT_PLATES)) push(ahead(`bg/case/${id}`, "bgCase", id, `bg.case.${id}`, "right", null, act));
  for (const id of ACT_PANELS) push(ahead(`panel/${id}`, "panel", id, `panel.${id}`, "right", null, 3));
  for (const id of STORY_PANELS) push(ahead(`panel/${id}`, "panel", id, `panel.${id}`, "right", null, null));
  for (const [id, o] of Object.entries(OVERLAYS)) push(ahead(`${o.kind}/${id}`, o.kind, id, `${o.kind}.${id}`, "right", null, o.act ?? 3));
  // The screens between cases (art-hub, 2026-12-06; hub.ts): the map, the office, the shops, the library, the intro panels.
  for (const [key, h] of Object.entries(HUB)) push(ahead(key, h.kind, key, hubFile(key), "right", null, h.act));
  // Words-art (2026-12-09; words.ts): the closes, the lead cards' pictures and the day-off closes the new words need, each a
  // full picture finished as a panel is, under BUILD-WORDS.md §4's keys.
  for (const [key, w] of Object.entries(WORDS)) push(ahead(key, "panel", key, hubFile(key), "right", null, w.act));
  // Top-up 4 (2026-12-07; skins.ts EXTRA_POSES): the contact frames and the falls the motion study asks for, each a pose of
  // a character already painted, so it faces as that character's other poses do.
  for (const [id, poses] of Object.entries(EXTRA_POSES)) {
    const facing = out.find((r) => r.kind === "char" && r.contentId === id)?.facing;
    if (facing === undefined) throw new Error(`skins.ts EXTRA_POSES: ${id} has no poses in the art's rows`);
    for (const pose of Object.keys(poses)) push(ahead(`char/${id}/${pose}`, "char", id, `char.${id}.${pose}`, facing, pose, ACT_FIGURES[id]?.act ?? null));
  }
  return out;
}
