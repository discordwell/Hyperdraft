// The fixture game's art tables as data (tools/art/catalog.ts GameArt): the hero beyond the content, one foe's look, a
// place the tables paint ahead of the content, the intro's panel and the title's logo.

export const art = {
  world: "a potters' town",
  game: "a deckbuilder of a potter",
  cast: {
    potter: { name: "Wren", kind: "the potter, a woman", look: "clay to the elbows, a leather apron", hero: true, poses: { idle: "standing by her wheel, facing screen-right", attack: "swinging a long paddle, facing screen-right" } },
    ash_wraith: { name: "Ash Wraith", kind: "a wraith of ash", look: "grey smoke in a man's shape, ember eyes" },
  },
  places: { "bg/yard/ground": { act: 1, scene: "a clay yard at dusk, kilns along the wall" } },
  panels: { intro_one: { act: 1, scene: "a cold kiln in the rain" } },
  logos: { kiln: { name: "Kiln", subject: "the word KILN in heavy slab letters over one small flame" } },
};
