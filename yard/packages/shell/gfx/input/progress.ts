// How an input spec plays a fight to its end by the page's own controls, knowing nothing of the game (play.spec.ts "a
// run recorded as a player's page records it"). It presses the first enabled action that does not undo, and that it did
// not press in its last two. A key undoes when pressing it once put the page's controls back as they stood before the
// press before it: the third game's door has two settings, `door:shut` and `door:hold`, the turn's end carries the
// setting (`endTurn:hold`, `endTurn:shut`), and `door:hold` pressed after `door:shut` undoes it. Ask beast T7-record-progress (2026-12-12): with "not in the last
// two" alone the keys ran door:shut, door:hold, endTurn:hold every turn, the pen was held and never shut, and at 200
// clicks the first fight had not ended (181 bars, 93 days on the door).

export type Progress = {
  /** The page's controls before each of the last two presses and after the last, as `signature` writes them, oldest first. */
  readonly stood: string[];
  /** Keys that put the controls back as they stood before the press before. */
  readonly back: Set<string>;
  /** The last two keys pressed. */
  readonly recent: string[];
};

/** A control as the page shows it: its action's key, and whether it can be pressed. */
export type Control = { readonly key: string; readonly enabled: boolean };

export const signature = (controls: readonly Control[]): string => controls.map((c) => `${c.enabled ? "+" : "-"}${c.key}`).join("|");

/** Before the first press, on the page as it stands. */
export const start = (controls: readonly Control[]): Progress => ({ stood: [signature(controls)], back: new Set(), recent: [] });

/** A turn's end is never an undo: a hand dealt the same cards again shows the same controls. */
const endsTurn = (key: string): boolean => key.startsWith("endTurn");

/** The key to press: the first enabled one that does not undo and was not among the last two; else the first that does not undo; else the first. */
export function pick(p: Progress, controls: readonly Control[]): string | null {
  const keys = controls.filter((c) => c.enabled).map((c) => c.key);
  if (keys.length === 0) return null;
  const forward = keys.filter((k) => !p.back.has(k));
  const from = forward.length > 0 ? forward : keys;
  return from.find((k) => !p.recent.includes(k)) ?? from[0]!;
}

/** After `key` was pressed and the page settled on `controls`. */
export function pressed(p: Progress, key: string, controls: readonly Control[]): void {
  const sig = signature(controls);
  const [before, last] = p.stood.length < 2 ? [undefined, p.stood[0]] : [p.stood[p.stood.length - 2], p.stood[p.stood.length - 1]];
  if (sig === before && sig !== last && !endsTurn(key)) p.back.add(key);
  p.stood.push(sig);
  if (p.stood.length > 2) p.stood.shift();
  p.recent.push(key);
  if (p.recent.length > 2) p.recent.shift();
}
