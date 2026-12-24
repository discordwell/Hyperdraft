// Her hands on what they hold: one that is brought to something closes, and only then does it count; as the turn ends all of a ship's draw together on it, and
// the hull gives. The last grip that catches a ship is the same once more and harder. Where each palm is follows from this; the fingers are the arms' own.

/** Of the time a ship is dragged past one bay in, so much is gone as it is over the rib. */
export const CROSSES = 0.6;
/** Seconds until the fingers are shut, and between two notches of a ring as it fills. */
export const SHUTS = 0.15; const NOTCH = 0.035;
/** Seconds after the hull has given until nothing of it is left to be seen; and for how long everything stays pressed before it springs back. */
const EASES = 0.7, HOLDS = 0.08;
/** Before they clench, the hands open: for this share of the time until the hull gives, and so far of the way they will come. */
const BREATH = 0.38, OUT = 0.3;

type Press = { /** When the hull gives. */ readonly at: number; /** For so long before that the hands open and clench. */ readonly lead: number; /** 1 a squeeze that takes a good part of the hull, less a weak one, more a catch. */ readonly how: number; /** For so long after it everything stays pressed: one hand of several until the ship gives to all of them. */ readonly holds: number };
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
  /** All hands on it, or this one hand, open and clench at once, and it gives in `lead` seconds. */
  press(id: string, now: number, lead: number, how = 1, holds = HOLDS): void { this.presses.set(id, { at: now + lead, lead: Math.max(0.001, lead), how, holds }); }
  /** Whether it is pressed by itself. */
  alone(hand: string): boolean { return this.presses.has(hand); }
  /** How hard it is pressed now: less than nothing while the hands open, most as it gives; then it springs back, a little too far at first. `hands`: how far they have come, which ease off slowly. One that is quick turns to where it goes, and would let go. */
  pull(id: string, now: number, hands = false): number {
    const p = this.presses.get(id); if (p === undefined) return 0; const t = now - p.at, on = 1 + t / p.lead, ends = EASES - HOLDS + p.holds; if (t > ends) { this.presses.delete(id); return 0; }
    // There is no time to open first where it goes at once.
    if (t < 0 && p.lead < 0.1) return p.how * on * on;
    if (t < 0) return on < BREATH ? -OUT * p.how * Math.sin((Math.PI / 2) * (on / BREATH)) : p.how * (-OUT + (1 + OUT) * ((on - BREATH) / (1 - BREATH)) ** 3);
    const back = Math.max(0, t - p.holds); if (hands) { const off = clamp(back / (EASES - HOLDS)); return p.how * (1 - off * off * (3 - 2 * off)); }
    return p.how * Math.exp(-6 * back) * Math.cos(11 * back) * (1 - clamp((t - ends + 0.15) / 0.15));
  }
  /** It gives now, whatever it was told before. How hard it was pressed. */
  gives(id: string, now: number): number { const p = this.presses.get(id); if (p === undefined) return 0; this.presses.set(id, { ...p, at: now, holds: HOLDS }); return p.how; }
  /** How fresh the dents are: only since the hull has given. */
  dents(id: string, now: number): number { const p = this.presses.get(id), t = p === undefined ? -1 : now - p.at; return p === undefined || t < 0 ? 0 : p.how * (1 - clamp(t / EASES)); }
  /** Those that are pressed. */
  pressed(): readonly string[] { return [...this.presses.keys()]; }
  /** How many notches of a ring are lit, on the way to `grip`: it fills one by one, and is emptied at once. */
  ring(id: string, grip: number, dt: number, still: boolean): number { const was = this.rings.get(id) ?? grip, now = still || grip < was ? grip : Math.min(grip, was + dt / NOTCH); this.rings.set(id, now); return now; }
  clear(): void { this.closing.clear(); this.presses.clear(); this.rings.clear(); }
}
