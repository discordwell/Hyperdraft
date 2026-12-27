const out = []
for (const [size, seed, name, deck, foe] of [["desk", 17003, "Joybomb", "mirth", "bulwark"], ["phone", 17002, "Swarm Surge", "mirth", "bulwark"], ["phone", 17004, "Repair Subroutine", "bulwark", "forge"]]) { const p = await S.scene(size, seed, deck, foe, { shot: false }); await S.film(p, `c-${size}-${seed}`); out.push(name, await S.run(p, name)); await wait(2400); out.push(await S.cut(p), p.wrong.splice(0)) }
return out
