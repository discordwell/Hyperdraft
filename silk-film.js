await open("?hooks=1&seed=5");
await state("silk-held");
await shot("held-start");
await does("endTurn:");
await roll("held", 2600, 80);
await shot("held-end");

await open("?hooks=1&seed=5");
await state("silk-torn");
await shot("torn-start");
await does("endTurn:");
await roll("torn", 2800, 80);
await shot("torn-end");

await open("?hooks=1&seed=5");
await state("silk-bare");
await shot("bare-start");
await does("endTurn:");
await roll("bare", 2200, 80);
await shot("bare-end");
