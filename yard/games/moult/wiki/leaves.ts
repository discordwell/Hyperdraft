// The leaves of the bestiary: what such a book says of each beast, of the places and of the moult. By the foe's id
// (content/foes), a paragraph a string. What a leaf says of the animal is true, and what it advises fits the fight as it
// is built: where a beast's rule changes, its leaf changes with it.

export const LEAVES: Readonly<Record<string, readonly string[]>> = {
  // ---- Hanger Wood ----
  watchman: [
    "The Watchman is a dor beetle and flies at dusk, looking for dung. What it is lousy with are mites, which do it no harm and ride on it to the next heap. It is strong and steers badly. When it lifts its wing-cases it is coming straight at you.",
    "Stand still in a thick shell. A beetle stopped dead goes over on its back, where it neither smells nor strikes. Break it then, or cast.",
  ],
  trapjaw: [
    "Between the open jaws of this ant stand a few long hairs, and whatever touches them is bitten before it knows it has touched anything. A catch holds the jaws back. Once shut they are no use until the ant has drawn them open again, and it stings while it does so.",
    "Your first blow is what sets them off. Several people have lost an arm by undressing before they struck.",
  ],
  corpse_carrier: [
    "Commonly mistaken for a heap of dead ants, which is what it is wearing. The bug underneath drinks an ant dry and glues the husk to its back, and spiders that would eat it walk past.",
    "A great blow knocks off one body and so does a slight one. Use slight ones until you see the animal, which is small, and then hit it hard. A man who shows you all his dead has something behind them.",
  ],
  bombardier: [
    "This beetle keeps two waters apart in its belly and mixes them when it is annoyed. What comes out is boiling, and the tail can point it at you wherever you stand. Every knock makes it worse.",
    "While it is charged, hit it once and hard or leave it alone. When it has fired it must make more, and can be beaten then like any other beetle, but not by somebody who chooses that moment to climb out. It kicks.",
  ],
  sexton: [
    "He smells a dead animal from a great way off. With his wife he digs the ground from under it until it sinks, strips it, rolls it into a ball and raises grubs on it.",
    "Kill whatever stands beside him and he will start to bury it in front of you. Cast next to the grave and he leaves off digging and comes for you, but afterwards he goes back to it. Kill him while his head is down.",
  ],
  sexton_hen: [
    "The hen does the same work as the cock and can do the whole of it alone. She feeds the grubs from her own mouth when they beg, and if there are more of them than the meat will keep, she eats some.",
    "To widow her settles nothing: she buries her husband and brings up a family on him. Whoever meets the pair should wear both of them down before finishing either.",
  ],
  grub: [
    "The Sexton’s young come up out of the grave together, hungry, and beg from whatever is standing over them. A parent would put chewed meat in their mouths. From a stranger they take it unchewed.",
    "They are soft, and one wide blow does for them all. The parent is the greater trouble, because it bites much harder once it has grubs to feed.",
  ],
  ked: [
    "A fly, flat as a coin, that looks for one warm animal and never needs another. When it has landed and bitten, its wings come off, and it stays there for good, drinking, and bears its young one at a time.",
    "A sound shell stops the bite. Once it is in under the plates no thickness of shell is any help. Cast, and it goes with the old one, still holding on.",
  ],
  pismire: [
    "The wood ant is called pismire from the stink of its nest. The stink is acid, which it sprays into the place it has bitten, and any ant of the same nest that smells it comes to bite there too.",
    "The usual mistake is to kill the nearest and feel better, for the rest smell that as well and bite harder. Hurt them all alike first, and then finish them together.",
  ],
  snail_hunter: [
    "The front of this beetle seems to belong to a thinner animal. Head and jaws are drawn out long, so that it can follow a snail to the back of its shell and eat it there.",
    "It goes about people in the same way, but it squeaks beforehand. After that no thickness of plate will help. Climb out when you hear it, and it only snaps, which new plate will stop. Snails cannot do this and are found empty.",
  ],
  squire: [
    "A grown man born without plate, who lives by standing near people who are about to cast. Hermit crabs have the same habit, and gather round one that is changing its shell.",
    "He carries a boathook and is not strong. But leave an old shell on the ground and he will be inside it, hitting much harder than he did in his shirt. Find a use for it yourself, or see to him before you undress.",
  ],
  antlion: [
    "The ant-lion is a grub. It ploughs out a pit in dry sand, walking backwards, and lies at the bottom with only its jaws showing. Whatever slips on the edge is pelted with sand until it slides down. It has no vent, and saves its dung until it is grown.",
    "You will hit it best from close by, where it also bites. Go down as far as you dare, and climb out of your shell before the last step.",
  ],
  slater: [
    "The Slater, or woodlouse, casts in two halves, the back first and the front some days later, so nobody has ever found one soft all over. Then it eats the cast for the lime. It will eat yours as well, if you leave it lying.",
    "All the plate it throws off goes into its weight, and it leans on people. Break the plate while it is still on the beast. Those who waited for it to undress were flattened.",
  ],
  annis: [
    "A breaker opens dead beasts for the dealers and is paid by the pound. This one has a blunt claw that cracks shell and a narrow quick one for what is inside. She settles which you need, and holds it up where you can see it.",
    "Dress or undress accordingly, for the blow changes with what you have on, and the better choice is not the same twice running. You may safely cast in front of her.",
  ],
  stag: [
    "Those horns are his jaws, and too weak to do much harm by biting; his wife, who has short ones, can bite to the blood. He uses them to get underneath another male and throw him out of the tree.",
    "What he throws comes down with the full weight of its shell, and that is what kills. Be out of yours before you land. Then dress quickly, because he comes down after you.",
  ],
  wallfish: [
    "Every snail is male and female at once, and before two of them pair, one drives a chalk dart into the other. The great white one of the beechwoods does it to people too. It is always short of lime, and rasps it off other shells to thicken its own.",
    "Badly hurt, it goes in, shuts a door of chalk, and mends. It cannot smell you through that. Cast then, and break the door down before it is well.",
  ],
  hornet: [
    "She lives on sap and windfalls herself. The hunting is for her children, who eat meat. Of what she catches she wants only the middle, and bites off the rest because it is awkward to carry.",
    "To lose an arm to her is therefore the first step of a journey. She takes another each time she gets through your plate, until she can lift what is left. Cast, and they grow again, and she puts you down.",
  ],
};

export const PLACES: Readonly<Record<"wood" | "hasp" | "king" | "moult", readonly string[]>> = {
  wood: [
    "Hanger Wood is beech, on a hill too steep to plough. The hill is chalk, and that is why the beasts are so large and many: shell is made of it, and they lick it out of the banks.",
    "Dealers send carts for the plate. The ground is deep in old leaves, and most of what lives in the wood is under them. Go in dressed. Anything dead that you find belongs to somebody, who will be back for it.",
  ],
  hasp: [
    "Hasp has four hundred rooms, let by the three days to people who need to cast. The walls are thick, and what you pay for is the lock. Everything that eats soft people has moved there too, and lives in the panelling or has a trade.",
    "In the wood they run at you. Here most of them wait until you have undressed, or until you are busy. Look behind the door before you lock it.",
  ],
  king: [
    "The King is the largest animal there is, and still growing. The palace is built over him. By the second floor you are walking on his back, and people own acres of it.",
    "A lobster has its lodgers too, in the gills and round the mouth, and they are the same sort that live here. When he casts they all go with the old shell, so few of them are in any hurry for it. Keep off the seams.",
  ],
  moult: [
    "Plate does not stretch. A person who has outgrown it splits down the back, climbs out, and is soft for three days until the new plate is hard. Most people do it nine times in a life, and hit harder after each.",
    "The old shell keeps everything that was outside, down to the skin of the eyes, and whatever had hold of it. Lost limbs come back with the new one. Beasts smell it, and come. Lock the door.",
  ],
};
