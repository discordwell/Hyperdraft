/** The shaders of a scene are made while the page goes on, and each is asked its first questions here. three asks them when a thing is first drawn, and waits until the card has done all it has to do: a plate torn off a hull and a ship seen through another held the first turn up for half a second on a machine without a card. */
const asked = new WeakSet()
export async function compiled(R, scene, cam) {
  const made = R.compile(scene, cam) // and not compileAsync: when a thing was thrown away meanwhile, that one stopped with an error in the page and never answered (24 December 2026)
  for (;;) { for (const m of made) { const p = R.properties.get(m).currentProgram; if (!p || p.isReady()) made.delete(m) } if (!made.size) break; await new Promise((go) => setTimeout(go, 10)) }
  for (const p of [...R.info.programs]) if (!asked.has(p) && p.usedTimes > 0 && p.isReady()) { asked.add(p); p.getUniforms(); await new Promise((go) => setTimeout(go)) } // one at a time, and the page answers between two
}
