// Her hands on what they hold: one that is brought to something closes, and only then does it count; as the turn ends all of a ship's draw together on it, and
// the hull gives. The last grip that catches a ship is the same once more and harder. Where each palm is follows from this; the fingers are the arms' own.

/** Seconds until the fingers are shut, and between two notches of a ring as it fills. */
const SHUTS = 0.15, NOTCH = 0.035;
/** Seconds after the hull has given until nothing of it is left to be seen. */
const EASES = 0.6;

type Press = { /** When the hull gives. */ readonly at: number; /** For so long before that the hands draw together. */ readonly lead: number; /** 1 a squeeze, more a catch. */ readonly how: number };
const clamp = (x: number): number => Math.max(0, Math.min(1, x));

export class Clasps {
  private readonly closing = new Map<string, { readonly on: string; readonly since: number }>(); private readonly presses = new Map<string, Press>(); private readonly rings = new Map<string, number>();
  /** A hand has just been brought to this. */
  closes(hand: string, on: string, now: number): void { this.closing.set(hand, { on, since: now }); }
  /** Those that have shut since this was last asked. */
  shut(now: number): readonly { readonly hand: string; readonly on: string }[] { return [...this.closing].flatMap(([hand, { on, since }]) => { if (now - since < SHUTS) return []; this.closing.delete(hand); return [{ hand, on }]; }); }
  /** How far its fingers are shut, or null: it is not closing now. They are quickest at the end. */
  how(hand: string, now: number): number | null { const c = this.closing.get(hand); return c === undefined ? null : clamp((now - c.since) / SHUTS) ** 2; }
  /** Hands that do not count yet. */
  open(): readonly string[] { return [...this.closing.keys()]; }
  /** All hands on it draw together, and it gives in `lead` seconds. */
  press(id: string, now: number, lead: number, how = 1): void { this.presses.set(id, { at: now + lead, lead: Math.max(0.03, lead), how }); }
  /** How hard it is pressed now: ever harder until it gives, then a little further at once, and the hands ease off. */
  pull(id: string, now: number): number {
    const p = this.presses.get(id); if (p === undefined) return 0; const t = now - p.at; if (t > EASES) { this.presses.delete(id); return 0; }
    return p.how * (t < 0 ? 0.6 * (1 + t / p.lead) ** 2 : (0.6 + 0.4 * clamp(t / 0.03)) * Math.exp(-Math.max(0, t - 0.06) * 8));
  }
  /** Those that are pressed. */
  pressed(): readonly string[] { return [...this.presses.keys()]; }
  /** How many notches of a ring are lit, on the way to `grip`: it fills one by one, and is emptied at once. */
  ring(id: string, grip: number, dt: number, still: boolean): number { const was = this.rings.get(id) ?? grip, now = still || grip < was ? grip : Math.min(grip, was + dt / NOTCH); this.rings.set(id, now); return now; }
  clear(): void { this.closing.clear(); this.presses.clear(); this.rings.clear(); }
}
