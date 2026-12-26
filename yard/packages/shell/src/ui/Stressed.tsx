// A game's sentence as it is meant to be read: a word between two stars (`*somebody*`) is stressed, and the stars are never
// seen. Every page that shows `words.hook` draws it by this.

export function Stressed({ line }: { readonly line: string }) {
  return line.split(/(\*[^*]+\*)/g).map((part, i) => (i % 2 ? <em key={i}>{part.slice(1, -1)}</em> : part));
}
