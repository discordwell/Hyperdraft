const Y="~/w/sound/yard/"; const {game}=await import(Y+"games/mothlight/content/index.ts");
const c:any=game.content; console.log(Object.keys(c)); const L=(x:any)=>Array.isArray(x)?x:x instanceof Map?[...x.values()]:Object.values(x);
console.log("enemies",L(c.enemies).map((e:any)=>e.id+":"+(e.tier??e.kind??"")+":"+(e.hp?.toString?.()??"")).join(" "));
console.log("cards",L(c.cards).map((e:any)=>e.id+":"+e.type).join(" ").slice(0,3500));
