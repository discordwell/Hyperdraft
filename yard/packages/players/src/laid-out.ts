/** Data on lines of its own, with whatever is short enough on one of them, so that a person or a model can read it too. */
export function laidOut(x: unknown, indent = ""): string {
  const flat = JSON.stringify(x), inner = `${indent} `;
  if (typeof x !== "object" || x === null || flat.length + indent.length <= 200) return flat;
  const [open, close, parts] = Array.isArray(x) ? ["[", "]", x.map((y) => laidOut(y, inner))] : ["{", "}", Object.entries(x).filter(([, y]) => y !== undefined).map(([k, y]) => `${JSON.stringify(k)}:${laidOut(y, inner)}`)];
  return `${open}\n${parts.map((p) => `${inner}${p}`).join(",\n")}\n${indent}${close}`;
}
