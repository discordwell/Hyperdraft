const out = []
for (const [size, seed, name, deck, foe] of [["desk", 17002, "Swarm Surge", "mirth", "bulwark"], ["desk", 17003, "Joybomb", "mirth", "bulwark"], ["desk", 17004, "Burnout Protocol", "bulwark", "forge"], ["desk", 17006, "Subroutine Cascade", "ethos", "mirth"], ["phone", 17002, "Swarm Surge", "mirth", "bulwark"]]) { const p = await S.scene(size, seed, deck, foe, { shot: false }); await S.film(p, `c-${size}-${seed}`); out.push(name, await S.run(p, name)); await wait(3600); out.push(await S.cut(p), p.wrong.splice(0)) }
return out
