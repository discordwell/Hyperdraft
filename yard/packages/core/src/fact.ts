/**
 * What is true for good of a thing of the content (a face, a move, a card): `of`, worked out once for each. The content is
 * never changed, and a search asks the same of the same few hundred faces at every step.
 */
export function fact<K extends object, V extends NonNullable<unknown>>(of: (k: K) => V): (k: K) => V {
  const known = new WeakMap<K, V>();
  return (k) => {
    let v = known.get(k);
    if (v === undefined) known.set(k, (v = of(k)));
    return v;
  };
}
