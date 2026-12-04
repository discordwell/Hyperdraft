// The rows the art tools paint: the client's catalog (packages/client/src/
// shared/assets/catalog.ts), which content decides, and what the art makes
// ahead of it. Encounter v2 (design-v2/encounter-v2.md §2.6, §7) stages
// bystanders, gives the detective a ninth pose for forcing doors, and wants
// pictures for cases the client still stages on their district's plate; the
// art is painted now and drops in under the same keys and files when the
// client lists them. So the catalog (jobs.ts) and the finals (finals.ts)
// both work from these rows:
//
// - every client row, except that a background the style paints a picture
//   of its own for (a case the client stages on its district) is shown from
//   that picture rather than its parent's;
// - the detective's poses in EXTRA_AUGIE_POSES the client does not list yet;
// - one `person/<id>` row per bystander (people.ts) the client does not list yet.

import type { AssetKind, CatalogRow } from "../../packages/client/src/shared/assets/catalog.ts";
import { PEOPLE } from "./people.ts";

/** What an art row draws: a client asset kind, or a bystander's figure. */
export type ArtKind = AssetKind | "person";
export type ArtRow = Omit<CatalogRow, "kind"> & { readonly kind: ArtKind };

/** The detective's poses the art paints beyond the client's AUGIE_POSES: `force`, a shoulder driven into a door (encounter v2 §7). */
export const EXTRA_AUGIE_POSES = ["force"] as const;

const BACKGROUND: ReadonlySet<ArtKind> = new Set(["bgCase", "bgDistrict", "bgAct"]);

/**
 * `ownPicture` says whether the style paints a background its own picture: the catalog asks whether the packet has a
 * scene for it (scenes.ts), the finals whether its raw image exists.
 */
export function artRows(rows: readonly CatalogRow[], ownPicture: (row: CatalogRow) => boolean): ArtRow[] {
  const have = new Set(rows.map((r) => r.key));
  const out: ArtRow[] = rows.map((r) => (BACKGROUND.has(r.kind) && r.parent !== null && ownPicture(r) ? { ...r, parent: null } : r));
  const lastAugie = out.map((r) => r.contentId === "augie" && r.kind === "char").lastIndexOf(true);
  const poses: ArtRow[] = EXTRA_AUGIE_POSES.filter((p) => !have.has(`char/augie/${p}`)).map((pose) => ({
    key: `char/augie/${pose}`,
    kind: "char",
    contentId: "augie",
    pose,
    file: `char.augie.${pose}`,
    parent: null,
    standin: null,
    facing: "right",
    standinFacing: "right",
    poseScale: 1,
    role: null,
    act: null,
  }));
  out.splice(lastAugie + 1, 0, ...poses);
  for (const [id, p] of Object.entries(PEOPLE)) {
    if (have.has(`person/${id}`)) continue;
    out.push({ key: `person/${id}`, kind: "person", contentId: id, pose: null, file: `person.${id}`, parent: null, standin: null, facing: p.facing, standinFacing: p.facing, poseScale: 1, role: null, act: null });
  }
  return out;
}
