// A body the T4 architect left for a unit (round 1, 2026-12-19). Each stub's signature is the contract; its unit
// replaces the body. The integrator deletes this file when no stub calls it.

export function unbuilt(unit: string, what: string): never {
  throw new Error(`not built: ${what} (T4 unit ${unit})`);
}
