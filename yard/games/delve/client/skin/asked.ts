// Which card's picture is drawn next: what the page shows, then what the next one offers, then the rest. The page's own
// drawing (stills.ts) and the worker's (still-worker.ts) each keep one of these.

/** When a picture is wanted: on the page now, on the one after it, or some time. */
export type When = "now" | "next" | "later";
export const ORDER: readonly When[] = ["now", "next", "later"];
export const sooner = (a: When, b: When): boolean => ORDER.indexOf(a) < ORDER.indexOf(b);

export type Ask = { readonly key: string; readonly when: When };

export class Asked {
  private readonly asks: Record<When, string[]> = { now: [], next: [], later: [] };

  /** One asked for sooner than before moves up; one asked for later stays where it is. */
  add({ key, when }: Ask): void {
    const was = ORDER.find((w) => this.asks[w].includes(key));
    if (was !== undefined && !sooner(when, was)) return;
    if (was !== undefined) this.asks[was].splice(this.asks[was].indexOf(key), 1);
    this.asks[when].push(key);
  }

  /** When the next one is wanted, of those wanted by `until`; null for none. */
  soonest(until: When = "later"): When | null {
    return ORDER.slice(0, ORDER.indexOf(until) + 1).find((w) => this.asks[w].length > 0) ?? null;
  }

  take(until: When = "later"): Ask | null {
    const when = this.soonest(until);
    return when === null ? null : { key: this.asks[when].shift()!, when };
  }
}
