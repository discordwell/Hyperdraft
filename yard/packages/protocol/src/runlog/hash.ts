// A state's hash for the run log (BRIEF 5.13): 64 bits over canonical JSON (object keys sorted, absent and undefined
// fields alike), so it depends on the state's values only, never on the order its fields were built in or on a JSON
// round trip (a save read back from the browser hashes as the live state did). Pure: the browser, the sim and the
// reading tool compute the same value with no Node or DOM.

/** JSON with every object's keys sorted and undefined fields left out, as JSON.stringify leaves them out. */
export function canonicalJson(v: unknown): string {
  if (v === null || typeof v !== "object") return JSON.stringify(v) ?? "null";
  if (Array.isArray(v)) return `[${v.map((x) => (x === undefined ? "null" : canonicalJson(x))).join(",")}]`;
  const o = v as Record<string, unknown>;
  const keys = Object.keys(o)
    .filter((k) => o[k] !== undefined)
    .sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(o[k])}`).join(",")}}`;
}

function fmix32(h: number): number {
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/** Two independent 32-bit lanes (FNV-1a and a multiply-rotate) over the text's UTF-16 units, each finished with a mix: 16 hex digits. */
export function hash64(text: string): string {
  let a = 0x811c9dc5;
  let b = 0x9e3779b9 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193);
    b = Math.imul(b ^ c, 0x5bd1e995);
    b = (b << 13) | (b >>> 19);
  }
  return fmix32(a).toString(16).padStart(8, "0") + fmix32(b ^ a).toString(16).padStart(8, "0");
}

/** The run log's hash of a state (or of any plain JSON value). */
export function stateHash(state: unknown): string {
  return hash64(canonicalJson(state));
}
