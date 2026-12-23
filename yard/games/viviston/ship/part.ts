// What she is told of a part. By itself, so that what needs no page (plan.ts, the tests) can be read without one.
export type Origin = 'cargo' | 'grown' | 'taken';
export type Part = {
  /** unique on her */
  id: string;
  /** a name in KINDS; or 'way', which is no thing on her: its size, 0 to 1, says how far of the way she has come */
  kind: string;
  /** 0 the bow, 1 the stern; missing: a good free place, the same one each time for the same id */
  at?: number;
  /** -1 port, 0 the back, 1 starboard, 2 the belly */
  around?: number;
  /** a part that joined her: which seat on her strip its piece has, 0 at her tail (`seatsOf`) */
  berth?: number;
  /** 1 is ordinary */
  size?: number;
  /** upgrades: 0, 1, 2 */
  level?: number;
  origin?: Origin;
  /** 0 whole .. 1 gone (a scar where it was) */
  hurt?: number;
  /** 0..1: ready, chosen, hovered */
  lit?: number;
  /** which card, person or arm it is, by its id: two of one kind are then drawn as the two things they are */
  what?: string;
  /** the way it was upgraded: her own (bone, and light through the skin) or metal (black steel on it) */
  way?: 'own' | 'metal';
};
