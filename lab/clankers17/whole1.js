const out = []
for (const [size, seed, name, deck, foe] of [ARGS]) { const p = await S.scene(size, seed, deck, foe, { shot: false }); await S.film(p, `c-${size}-${seed}`); out.push(name, await S.run(p, name)); await wait(3600); out.push(await S.cut(p), p.wrong.splice(0)) }
return out
