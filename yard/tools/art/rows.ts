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

import type { AssetKind, CatalogRow, Facing } from "../../packages/client/src/shared/assets/catalog.ts";
import { DEBTOR_FIGURES, DEBTOR_POSES } from "./debtors.ts";
import { PEOPLE } from "./people.ts";

/** What an art row draws: a client asset kind, a bystander's figure, or an off-duty tile's picture on the board of leads. */
export type ArtKind = AssetKind | "person" | "duty";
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
};

/** The off-duty tiles the art paints a picture for (top-up 3): Study's, where Rest and the Fence show a bust. */
export const DUTY_TILES = ["study"] as const;

/** Cards the written cases give that this worktree's content does not list yet (yard-core2, game2-drink 2026-12-04: the Jungle Buzzard's Sneaky Pete). A brief in subjects/cards.json paints each. */
export const EXTRA_CARDS = ["sneaky_pete"] as const;

const BACKGROUND: ReadonlySet<ArtKind> = new Set(["bgCase", "bgDistrict", "bgAct"]);

const ahead = (key: string, kind: ArtKind, contentId: string, file: string, facing: Facing, pose: string | null = null): ArtRow => ({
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
  act: null,
});

/**
 * `ownPicture` says whether the style paints a background its own picture: the catalog asks whether the packet has a
 * scene for it (scenes.ts), the finals whether its raw image exists.
 */
export function artRows(rows: readonly CatalogRow[], ownPicture: (row: CatalogRow) => boolean): ArtRow[] {
  const have = new Set(rows.map((r) => r.key));
  const out: ArtRow[] = rows.map((r) => (BACKGROUND.has(r.kind) && r.parent !== null && ownPicture(r) ? { ...r, parent: null } : r));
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
  for (const [id, p] of Object.entries(PEOPLE)) if (!have.has(`person/${id}`)) out.push(ahead(`person/${id}`, "person", id, `person.${id}`, p.facing));
  for (const id of DUTY_TILES) if (!have.has(`duty/${id}`)) out.push(ahead(`duty/${id}`, "duty", id, `duty.${id}`, "right"));
  return out;
}
