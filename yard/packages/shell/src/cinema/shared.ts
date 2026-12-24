// Shapes and pictures that several figures use at once (one file's, for three of a kind), counted by their users: the
// graphics card gives one back when the last user leaves it, and no earlier (scene.tsx `release`).

const USERS = new WeakMap<object, number>();

/** One more uses it. */
export function join<T extends object>(resource: T): T {
  USERS.set(resource, (USERS.get(resource) ?? 0) + 1);
  return resource;
}
export const isShared = (resource: object): boolean => USERS.has(resource);
/** One of its users goes; true where nobody is left, or where it never was shared. */
export function leave(resource: object): boolean {
  const left = (USERS.get(resource) ?? 1) - 1;
  if (USERS.has(resource)) USERS.set(resource, left);
  return left <= 0;
}
