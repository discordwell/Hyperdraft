// Whether the new look is on: it is, but for `?her=old`, which shows the game as it was. By itself, so that a page that only wants a picture of the look does not have to load all that draws her.
export const wanted = new URLSearchParams(globalThis.location?.search ?? '').get('her') !== 'old';
