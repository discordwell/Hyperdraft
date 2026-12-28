// A finger on something that is pressed and has words: a tap presses, and the words open when the finger stays. Which of the two it was the finger itself says as it is
// lifted, by the times of its own events. A timer cannot say it: on a slow machine it runs when the lift has been made and is not heard yet, and a tap opened the words
// and pressed nothing (a film by finger, 2026-12-23).

/** What opens for a finger that stays, and what shuts it again if it did not. */
export type Words = { open(): void; shut(): void };
export class Finger {
  private readonly hold: number;
  private down: { readonly at: number; readonly words: Words } | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private opened = false;
  /** `hold`: so long a finger stays that wants to read, in ms. */
  constructor(hold: number) { this.hold = hold; }
  /** It came down at `at`, by its event's own time; `now` is the time on the same clock. */
  lands(at: number, now: number, words: Words | null): void {
    this.leaves(); this.opened = false;
    if (words === null) return;
    this.down = { at, words };
    this.timer = setTimeout(() => this.opens(), Math.max(0, this.hold - (now - at)));
  }
  /** It moved away, or the browser took it: it is neither. */
  leaves(): void { clearTimeout(this.timer); this.down = null; }
  /** It was lifted at `at`. */
  lifts(at: number): void {
    const { down, opened } = this;
    this.leaves();
    if (down === null) return;
    const stayed = at - down.at >= this.hold;
    if (stayed && !opened) { this.opened = true; down.words.open(); }
    if (!stayed && opened) { this.opened = false; down.words.shut(); }
  }
  /** The click after it: true where the finger read and did not mean to press. Asked once. */
  read(): boolean { const was = this.opened; this.opened = false; return was; }
  private opens(): void { if (this.down === null) return; this.opened = true; this.down.words.open(); }
}
