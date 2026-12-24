// Branded identifiers. Content ids are strings written by authors; instance
// ids are integers handed out by the engine. Each kind gets its own brand so a
// card id can never be passed where an enemy id is expected.

export type Brand<T, B extends string> = T & { readonly __brand: B };

/** A card definition in content, such as `jab`. */
export type CardId = Brand<string, "CardId">;
export type RelicId = Brand<string, "RelicId">;
export type EnemyId = Brand<string, "EnemyId">;
export type CaseId = Brand<string, "CaseId">;
export type LeadId = Brand<string, "LeadId">;
export type FavorId = Brand<string, "FavorId">;
/** A kind of lead (content `JobDef`). */
export type JobId = Brand<string, "JobId">;
export type FlagId = Brand<string, "FlagId">;
/** A step of a case, unique within the case. A Rewrite keeps the key. */
export type StepKey = Brand<string, "StepKey">;
/** An action in an enemy or Scene pattern, unique within the pattern. */
export type ActionId = Brand<string, "ActionId">;
/** A bystander or a voice (rule 184), such as `landlady`. */
export type PersonId = Brand<string, "PersonId">;
/** A way into a picture (a window, a door), unique within its place. */
export type WayId = Brand<string, "WayId">;

/** One card in the player's deck. Unique for the whole run. */
export type CardUid = Brand<number, "CardUid">;
/** One enemy on the board. Unique within an encounter, 1 for the first to appear. */
export type EnemyUid = Brand<number, "EnemyUid">;

/**
 * Rule 129: where a card came from, the name its shuffle rolls read
 * (engine/lookup.ts createCard). A uid counts every card made before it, so
 * an unrelated gain or skip earlier would move it; this does not.
 */
export type CardOrigin = Brand<string, "CardOrigin">;
/** Rule 129: where an enemy came from, the name its intent and cast rolls read (engine/encounter.ts newEnemy). */
export type EnemyOrigin = Brand<string, "EnemyOrigin">;

/** The run seed, an unsigned 32-bit integer. */
export type Seed = Brand<number, "Seed">;

/** Lowercase letters, digits and underscores, starting with a letter. */
export function isContentId(s: string): boolean {
  if (s.length === 0) return false;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    const lower = c >= 97 && c <= 122;
    const digit = c >= 48 && c <= 57;
    const underscore = c === 95;
    if (i === 0 ? !lower : !(lower || digit || underscore)) return false;
  }
  return true;
}

function contentId<B extends string>(kind: B) {
  return (s: string): Brand<string, B> => {
    if (!isContentId(s)) throw new Error(`invalid ${kind}: ${JSON.stringify(s)}`);
    return s as Brand<string, B>;
  };
}

function uint<B extends string>(kind: B, min: number) {
  return (n: number): Brand<number, B> => {
    if (!Number.isSafeInteger(n) || n < min) throw new Error(`invalid ${kind}: ${n}`);
    return n as Brand<number, B>;
  };
}

export const cardId = contentId("CardId");
export const relicId = contentId("RelicId");
export const enemyId = contentId("EnemyId");
export const caseId = contentId("CaseId");
export const leadId = contentId("LeadId");
export const favorId = contentId("FavorId");
export const jobId = contentId("JobId");
export const flagId = contentId("FlagId");
export const stepKey = contentId("StepKey");
export const actionId = contentId("ActionId");
export const personId = contentId("PersonId");
export const wayId = contentId("WayId");

export const cardUid = uint("CardUid", 1);
export const enemyUid = uint("EnemyUid", 1);

export function seed(n: number): Seed {
  if (!Number.isSafeInteger(n) || n < 0 || n > 0xffffffff) throw new Error(`invalid Seed: ${n}`);
  return n as Seed;
}
