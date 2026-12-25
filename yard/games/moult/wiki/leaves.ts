// The leaves of the bestiary: what such a book says of each beast, of the places and of the moult. By the foe's id
// (content/foes), a paragraph a string. What a leaf says of the animal is true, and what it advises fits the fight as it
// is built: where a beast's rule changes, its leaf changes with it.

export const LEAVES: Readonly<Record<string, readonly string[]>> = {
  // ---- Hanger Wood ----
  watchman: [
    "The Watchman is a dor beetle and flies at dusk, looking for dung. What it is lousy with are mites, which do it no harm and ride on it to the next heap. It is strong and steers badly. When it lifts its wing-cases it is coming straight at you.",
    "Stand still in a thick shell. A beetle stopped dead goes over on its back, where it neither smells nor strikes. Break it then, or moult.",
  ],
  trapjaw: [
    "Between the open jaws of this ant stand a few long hairs, and whatever touches them is bitten before it knows it has touched anything. A catch holds the jaws back. Once shut they are no use until the ant has drawn them open again, and it stings while it does so.",
    "Your first blow is what sets them off. Several people have lost an arm by undressing before they struck.",
  ],
  corpse_carrier: [
    "Commonly mistaken for a heap of dead ants, which is what it is wearing. The bug underneath drinks an ant dry and glues the husk to its back, and spiders that would eat it walk past. A spider that does take hold is left with an armful of dead ants, and the bug is gone.",
    "A great blow knocks off one body and so does a slight one. Use slight ones until you see the animal, which is small, and then hit it hard.",
  ],
  bombardier: [
    "This beetle keeps two waters apart in its belly and mixes them when it is annoyed. What comes out is boiling, and the tail can point it at you wherever you stand. Every knock makes it worse.",
    "While it is charged, hit it once and hard or leave it alone. When it has fired it must make more, and can be beaten then like any other beetle, but not by somebody who chooses that moment to climb out. It kicks.",
  ],
  sexton: [
    "He smells a dead animal from a great way off. With his wife he digs the ground from under it until it sinks, strips it, rolls it into a ball and raises grubs on it.",
    "Kill whatever stands beside him and he will start to bury it in front of you. Moult next to the grave and he leaves off digging and comes for you, but afterwards he goes back to it. Kill him while his head is down.",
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
    "A fly, flat as a lentil, that looks for one warm animal and never needs another. When it has landed and bitten, its wings come off, and it stays there for good, drinking, and bears its young one at a time.",
    "A sound shell stops the bite. Once it is in under the plates no thickness of shell is any help. Moult, and it goes with the old one, still holding on.",
  ],
  pismire: [
    "The wood ant is called pismire from the stink of its nest. The stink is acid, which it sprays into the place it has bitten, and any ant of the same nest that smells it comes to bite there too.",
    "The usual mistake is to kill the nearest and feel better, for the rest smell that as well and bite harder. Hurt them all alike first, and then finish them together.",
  ],
  snail_hunter: [
    "The front of this beetle seems to belong to a thinner animal. Head and jaws are drawn out long, so that it can follow a snail to the back of its shell and eat it there.",
    "It goes about people in the same way, but it squeaks beforehand. The day after, it reaches in, and what you are wearing makes no difference. That is the day to moult. Do it sooner, while it is squeaking, and you are bitten twice.",
  ],
  squire: [
    "A grown man born without plate, who lives by standing near people who are about to moult. Hermit crabs have the same habit, and gather round one that is changing its shell.",
    "He carries a boathook and is not strong. But leave an old shell on the ground and he will be inside it, hitting much harder than he did in his shirt. Find a use for it yourself, or see to him before you undress.",
  ],
  antlion: [
    "The ant-lion is a grub. It ploughs out a pit in dry sand, walking backwards, and lies at the bottom with only its jaws showing. Whatever slips on the edge is pelted with sand until it slides down. It has no vent, and saves its dung until it is grown.",
    "You will hit it best from close by, where it also bites. Go down as far as you dare, and climb out of your shell before the last step.",
  ],
  slater: [
    "The Slater, or woodlouse, moults in two halves, the back first and the front some days later, so nobody has ever found one soft all over. Then it eats the old shell for the lime. It will eat yours as well, if you leave it lying.",
    "All the plate it throws off goes into its weight, and it leans on people. Break the plate while it is still on the beast.",
  ],
  annis: [
    "A breaker opens dead beasts for the dealers and is paid by the pound. This one has a blunt claw that cracks shell and a narrow quick one for what is inside. She settles which you need, and holds it up where you can see it.",
    "Dress or undress accordingly, for the blow changes with what you have on, and the better choice is not the same twice running. You may safely moult in front of her.",
  ],
  stag: [
    "Those horns are his jaws, and too weak to do much harm by biting; his wife, who has short ones, can bite to the blood. He uses them to get underneath another male and throw him out of the tree.",
    "What he throws comes down with the full weight of its shell, and that is what kills. If you are out of yours he throws that at you, so have something on. Then dress quickly, because he comes down after you.",
  ],
  wallfish: [
    "Every snail is male and female at once, and before two of them pair, one drives a chalk dart into the other. The great white one of the beechwoods does it to people too. It is always short of lime, and rasps it off other shells to thicken its own.",
    "Badly hurt, it goes in, shuts a door of chalk, and mends. It cannot smell you through that. Moult then, and break the door down before it is well.",
  ],
  dor: [
    "Most dors dig a hole under the dung and are content. The large ones roll it home, sometimes for a whole night, and will not let go of it for anybody. What is in the way is rolled over.",
    "Whatever you do to it, the ball does with you: strike it and the ball goes back. Leave off for a turn and it is on you, heavier than before.",
  ],
  forty_legs: [
    "Nobody who has counted them got to forty. It has fifteen pairs, as all of its kind in these woods have, and sheds a leg to get out of any grip as easily as another beast lets go of a leaf.",
    "One great blow costs it one pair, and so does a pinch. It grows a few back when it casts its skin, and does nothing else that turn.",
  ],
  hornet: [
    "She lives on sap and windfalls herself. The hunting is for her children, who eat meat. Of what she catches she wants only the middle, and bites off the rest because it is awkward to carry.",
    "She takes an arm each time she gets through your plate, until she can lift what is left. Moult, and they grow again, and she puts you down.",
  ],

  // ---- Hasp ----
  victuallers_man: [
    "A soft crab is worth nothing once it begins to harden, so those who sell them look into the tanks every few hours, day and night. The Victualler’s men go round Hasp for the same reason.",
    "While you have a shell on, he stands and sharpens. If you mean to undress in front of him, do it early, before the knife is good. When he tires of waiting, or another of them is killed, he opens you as you are.",
  ],
  sabre_wasp: [
    "She feels over a tree trunk with her feelers for the grub that lives inside it. Then she drills through the wood with a needle longer than herself and lays an egg on it, and what hatches eats the grub.",
    "A person in thick plate is timber to her. Go thin: the needle hurts, but she leaves nothing behind. If she has laid, the young one wakes and bites under the shell. Moult, and throw it out.",
  ],
  chinch: [
    "Chinch is the old name for a bedbug. It can go a year without a meal, and is then so flat that no blow does it much harm. Full, it is round and tight, splits at a knock, and wants only to lie still.",
    "The way to kill one is therefore to let it bite you. People put this off, and it grows hungrier.",
  ],
  dubber: [
    "A small man who picks locks for a living and makes no distinction between a door and a person. He works on his knees, with a bodkin, and undoes one strap after another. After each of them your shell hangs looser and will hold less.",
    "He is careful, because he is paid for goods without a scratch. A new shell has all its straps done up. Use what you are wearing before it drops off, and then moult.",
  ],
  spitter: [
    "A small pale spider that lives behind warm chimneys and is too slow to chase anything. It spits from both fangs at once, and the glue falls in two crooked lines, shrinks, and pins down whatever it has crossed. Then it walks up, taking its time, and bites.",
    "What gets glued is what you were keeping in your hand for later, so keep nothing you will want. The glue is on the shell. Climb out and your hands are free.",
  ],
  long_legs: [
    "The spider of the cellar ceiling, all leg, with a body like a bean. It is thought to be feeble. It goes visiting in other spiders’ webs and eats the owners.",
    "When it is struck it swings round on its feet so fast that there is nothing to see, and the next blow goes through the place where it was. Then it hangs still again. Every other blow is wasted, so waste a small one.",
  ],
  blackbeetle: [
    "The cockroach has wits in the rest of its body as well as in its head, and with the head off it can stand and walk for days. It eats anything, and is quickest of all to somebody who has just moulted.",
    "Killed, it gets up without the head and kicks whatever it walks into, and nothing hurts it. Take the head off while there are others in the room for the body to walk into.",
  ],
  chucker_out: [
    "He keeps the door of a lodging house, and one of his claws is as big as the rest of him. A fiddler crab that loses such a claw grows another as large but with little strength in it, and waves it as before. Other crabs cannot tell by looking.",
    "Where two men keep a door, one of them is bluffing. Hit him hard, once, and listen to the claw.",
  ],
  earwig: [
    "It does not go into ears. The mother sits on her eggs for weeks and licks them clean, and without her they go mouldy and die. She takes no notice of people until one of them strikes her, or moults in the same room, and then the pincers come over from behind.",
    "Until the eggs hatch, the time is yours. Dress, and make ready, and then kill her in a hurry. If she dies first they never hatch.",
  ],
  earwig_young: [
    "The mother brings up her own food for them, and guards them until they have moulted twice.",
    "One of them is nothing, but they are never one, and all of them bite. A wide blow clears them, but look to the mother, who has nothing left to sit on and has got up. Nobody has to meet them at all who does not dawdle over the eggs.",
  ],
  thumb_splitter: [
    "Named by fishermen, who should have left it alone. It is a mantis shrimp. The fist goes out so fast that the water behind it boils, and when the water closes again there is a second blow, sometimes worse than the first.",
    "A little armour is worse than none here, because the fist breaks it and the second blow finds you among the pieces. Wear enough to stand both, though it will be cracked afterwards, or nothing at all. Once the arm is folded back it does not wait for the evening: the first thing you do brings it down.",
  ],
  queue_1: [
    "Hermit crabs will stand in a line beside an empty shell, in order of size, and when the largest gets into it all the others move up one. In Hasp four men born without plate do it with armour.",
    "The first has the best suit and hits hardest, so people kill him first. The second is inside the suit before it has fallen, and the third inside his, all of them quite fresh. Leave him until the end.",
  ],
  queue_2: [
    "The second man looks at nothing but the back of the first, whose suit he wants. He looks for dents in it. A hermit crab goes over a shell in the same way, with its claws, inside and out, before it will move.",
    "He hits about half as hard as the man he is waiting for. Kill him while there is anybody behind him and you have only made room.",
  ],
  queue_3: [
    "A hermit crab in too small a shell grows slowly until it finds a bigger one. So with the third man, who stands in a tight suit behind two others and is not very dangerous yet.",
    "Deal with the man behind him, then with him, before you go near the front. Those who prefer to begin with the big one have it all to do again.",
  ],
  queue_4: [
    "The last man is in his shirt and has only his fists. He is the one to begin with, since nobody is behind him to take his place. Mostly he is overlooked, and is next seen in armour.",
    "He also moves up when somebody moults, whether or not anybody has died, so finish with him before you undress.",
  ],
  death_watch: [
    "It knocks on the beam with its head, and another of its kind knocks back. People sitting up at night with the dying heard it and gave it the name. As a grub it eats the timber for ten years; as a beetle it eats nothing, and is dead in weeks.",
    "It answers any knock, and everything you do is one. After enough of them the ceiling comes down on you both. Keep count, and be in your shell for the last.",
  ],
  number_nine: [
    "In every big lodging house there is a room that is never let. The trapdoor spider digs one burrow, hangs a lid on it, and may live forty years behind the same lid, with lines laid over the floor outside to tell her who is walking there.",
    "With the door shut nothing hurts her, and she comes out the harder for everything you did meanwhile. Do little. Or moult, which she cannot resist, and she will open the door herself.",
  ],
  robber: [
    "This is a hermit crab that has outgrown every shell there was and made its own plate instead. It climbs well, and comes down by letting go, which does it no harm. It will carry off anything left lying, an empty shell with the rest.",
    "From your hand it takes the last thing you used, and pinches harder for each thing it has. Finish with what you can spare. Hurt it badly, all at once, and it drops the lot.",
  ],
  upholsterer: [
    "A leaf-cutter bee lines a bed for each of her children with pieces of leaf, and cuts them by eye, oval for the sides and round for the lid. She has never been seen to measure, and they fit.",
    "She does it with you. Too much Shell and what stands over comes off, too little and she makes up the difference out of you. She tells you a turn before what she wants.",
  ],
  porter: [
    "The Porter carries what is left at the inn, and it has been a good year. He takes what you have on you at the door, very civilly, and hangs it on himself, and there is a hook for everything.",
    "He gives nothing back for asking. Hurt him, and something comes off its hook, and he lets you say what. When he is down it is all yours again.",
  ],
  victualler: [
    "The red is in a lobster’s shell from the beginning, under the blue, and heat lets it out. This man has cooked for three kings and tells by the red when a person is done.",
    "Thick plate reddens faster than thin. Moult, and all the red goes with the old shell; but he puts more wood on, and the next will be done sooner. Put it off, therefore, but not until you are red to the neck.",
  ],

  // ---- the King ----
  vinegaroon: [
    "A whip scorpion has no sting. It has a gland at the root of its tail, and sprays a vinegar that goes through the wax on a shell and into the plate. They are kept about the King’s seams to loosen them.",
    "Hit it and it sprays, and the plate you wear that evening is soured: it is worth no more the next day than when it was new. When its tail is up it does so without being hit. Moult on such a day, while there is something to shed, or kill this one before the others.",
  ],
  seam_louse: [
    "The louse that lives in a lobster’s gills gets in when the shell is new and soft, and never needs to come out. The gentlemen of the King’s seams have been there since he last moulted, and have titles.",
    "They hang in a row and drink. One that is left in peace for a day comes back fatter and hits harder, but any blow puts him off his dinner, however slight. Give each of them something.",
  ],
  courser: [
    "This is a tiger beetle, and the King hunts with them. It runs faster than it can see. In the middle of a chase it goes blind, and has to stop, find you, and run again.",
    "While it stands and looks you may moult under its nose. Only be in good plate again before it has finished looking, or hit it hard enough to turn its head. What it sees with too little on, it runs down twice as hard.",
  ],
  doorhead: [
    "In some ants’ nests the door is a soldier. Her head is flat and round and the size of the hole, and she stands in it until a nestmate taps in the right way.",
    "Shut, she lets nothing past, and what you knock off her grows back. But she must open to strike, and then you can reach whoever is behind her. One hard hit shuts her again, which spares you her three knocks that day and spares whoever is behind her too. They come the day after.",
  ],
  master_gunner: [
    "A pistol shrimp cocks its one great claw and holds it so, and the snap stuns whatever it was pointed at. If the claw is lost, the small one on the other side grows into the gun.",
    "The King’s gunner is deaf from his. Every day he loads some more, and when it is full he fires. He is not particular what he loads, and an old shell left lying about will do. He also fires if anybody moults, with whatever is in it. Set it off early, therefore, and he has to begin again. On the day he means to fire he does it dead or alive.",
  ],
  barber_surgeon: [
    "The banded shrimp keeps a stall, waves its long white feelers to show that it is open, and picks lice and dead flesh off its customers.",
    "He takes an arm off you, very neatly, and sews it on himself, and then he has a hand more to work with. The next day he takes another. When none can be spared he picks up the razor. The first plate he finds on you of an evening he sews shut, and your next moult tears the stitches. Make it a small one, or moult before he has threaded the needle.",
  ],
  taster: [
    "There is a creature that lives on the lips of lobsters and nowhere else, and eats what falls when the lobster does. The Taster has sat at the King’s mouth for thirty years on the same terms.",
    "He tries everything. The first thing you do each day he has had, and there is nothing left in it, so begin with something small. A moult he lets go by. If all you have is large, kill him before the others.",
  ],
  headsman: [
    "A mantis rocks on its legs like a leaf in the wind, and then it is already holding you. It eats its catch alive and mostly begins at the neck, which is why the King keeps one.",
    "People who are well get over the blow. The badly hurt do not, if it reaches the flesh, and the longer they stay in the room the less hurt they need to be. As it sways it cuts whoever in the room is hurt the worst, and that need not be you. Wear thick plate when it has swayed, and be quick.",
  ],
  petitioner: [
    "A fat pale grub that sits in a passage and waves. Whatever comes to eat it snaps at it, misses, and is eaten itself, nearly every time.",
    "It is mistaken for somebody who wants help. Left alone it does nothing but get fatter. Strike it without killing it, moult beside it, or end a day in very thick plate, and it has you by the arm and drinks deeper every day, and no moult takes it off. Leave it until you can kill it at one go.",
  ],
  sir_aubrey: [
    "There is a barnacle that enters a crab at a joint, grows roots all through it, and puts out a bag where the eggs would be. The crab, male or female, cleans the bag and fans it, and never moults again.",
    "This knight has one, and fights for it one-handed, harder the longer it lives. Do not kill him first. It would want another body, and yours is near. When the bag dies he puts down his sword.",
  ],
  sac: [
    "The bag is the outside of the barnacle. The rest is roots, and those are in the knight. It has no limbs and no gut, and is waited on.",
    "Break it, but not at once: green, it bursts over whoever did it, and the riper it is the less there is in it to burst. If the knight dies first it is in you. Then you cannot moult, and any plate you put on goes on the bag.",
  ],
  bet_hannaway: [
    "The boxer crab holds a live anemone in each claw and dabs with it. She keeps them small by taking their food. If she loses one, she tears the other in half and in a few days has two again.",
    "The King’s boxer does all this, faster. While she holds one, your blows reach her at half strength. To take one from her is work for nothing. Wear both down and kill them together. After that she only slaps.",
  ],
  stinger: [
    "An anemone has neither head nor shell. It is a mouth with fingers round it, and the fingers sting. Torn in half it becomes two, both quite well, and this is the whole difficulty with it.",
    "It does nothing by itself. Somebody is holding it. Hurt the one in the left hand as much as the one in the right, and finish them together, or you will be killing them for the rest of your life.",
  ],
  lord_left: [
    "The hooks this louse has for feet were made for holding on, and he has held on to the King’s left seam since before most of the court was born. He pours vinegar into it. Some of that will be for you, and takes the plate off your back.",
    "On the day the King scratches he only pours, so the leg is not for him unless you moult and he comes for you. The day after it he strikes his hardest, and so does his neighbour on the right. Dress for that one.",
  ],
  lord_right: [
    "This louse is a small body slung between two swollen lobes, each larger than itself. The Lord of the Right Seam is the busiest of the three. He hooks at you every day, two at a time, and never stops for a drink.",
    "He does not stop for anything else either, so a moult will not bring him down on you. He has a great blow too, and keeps it for the day after the King has scratched.",
  ],
  lord_nape: [
    "An animal that cleans itself cannot clean the back of its own neck so well as the rest, and the best lodgings are there. This lord does little but drink, and it mends him.",
    "He is left till last because he hits so lightly, and by then he is quite well. Mostly it is he who has the King’s leg come down on him, and until it has come down once you will not finish him. After that, kill him in one go, or moult while he is at his dinner: he will leave it and come for you, but he mends nothing that day.",
  ],
  kings_leg: [
    "Shrimps and crayfish keep a leg for cleaning, with a brush or a little claw at the end of it, and go over their own backs. The King has one as thick as an oak. It cannot be hurt.",
    "You will see it coming a day ahead. It comes down on whoever strikes hardest. Strike softly that day, and it will scrape a louse for you. If you must strike hard, be very well dressed.",
  ],
  kings_tongue: [
    "This louse gets into a mouth, drinks from the tongue until it withers and drops off, holds on to the stump, and is the tongue from then on. The King’s has been there twenty years, and gives his orders.",
    "There is one a day, and each stands for two days. Break one and the guards come, though they come only once in a day. Some cost more to keep than to break.",
  ],
  dowager_1: [
    "A lobster never stops growing. Each moult costs it more than the last, and one of them kills it. The King’s mother is ninety and has not finished.",
    "Break her, and she climbs out a size larger. On that day she is soft and does nothing, and the empty one stands in front of her. Knock that down and give her your best blow. Many people have spent it the day before, on a shell she was leaving anyway.",
  ],
  dowager_2: [
    "A lobster fresh from its shell swells itself out with water, so that the new plate will set with room in it. The Dowager is up a size in a day, and her stick with her.",
    "When she draws herself up she is putting on plate, and will leave off to strike anybody who moults. She has one more size to come, and that one will not fall before it has struck you. Break this one when you have something ready for it.",
  ],
  dowager_3: [
    "Of the old lobsters a good many die in moulting, because there is by then too much to get out. This is the Dowager’s last size. She does not fit in the room.",
    "Nobody climbs out of this one, and she will have hit you once before she falls, whatever you deal her. The stick now goes through ordinary plate. Whatever you have been keeping, keep it for that.",
  ],
  dowager_empty_1: [
    "An old shell is whole. It has the feelers, the skin of the eyes and the lining of the stomach, and it stands as she stood.",
    "There is nobody in it and it will not strike, but there is no way round it either. Knock it over with small blows, and keep the great one, because she is behind it with nothing hard on and will not be so for long.",
  ],
  dowager_empty_2: [
    "Most animals eat what they have shed, for the lime. The Dowager leaves hers standing. This is the second, wider than the first, and it takes more breaking.",
    "People swing at it because it is large and looks like her. All that time the lady is behind it, soft, and looking for her stick. A broad blow will not reach her past it. Be quick.",
  ],
  king_at_nineteen: [
    "The shell the King shed at nineteen is forty feet high. An old shell is a fair likeness, down to the eyes, and gets taken for the animal. This one goes in processions, with three lords inside it at the levers.",
    "While its plate holds, nobody can touch them. Moult in front of it and all three pull at once. That hurts, so put something on. Then it goes down on its knees, and may be opened.",
  ],
  lord_claw: [
    "The crusher is the heaviest limb a lobster has. This lord has the King’s, empty, on a lever. It takes him one day to lift it and the next to let it fall, and he has never been asked to do anything else.",
    "Once it is up it comes down, even if the rest of the suit is on its knees, and nobody finishes him before it has come down once. Be well covered for that one. When it goes up again, kill him while it is in the air.",
  ],
  lord_legs: [
    "A lobster walks on eight legs and does not think about it. The lord at the legs has to think about each, and tramples a great deal. He never has a quiet day.",
    "None of it is heavy. It wears your plate away, a little at each step, and then the claw comes down on what is left. If you cannot keep yourself covered, he is the one to put out.",
  ],
  lord_head: [
    "A lobster’s stomach is in its head, and has teeth in it. The lord in the head sits about there. He works the jaw, whose bite cracks plate, and he works the visor.",
    "Each time he shuts the visor the whole suit is mended, and the others are out of your reach again. He is overlooked, because the claw hits harder. While he lives you are breaking the same plate over and over. Kill him first.",
  ],

  // ---- the last fight ----
  loy_king: [
    "The hermit crab grows no plate behind, and lives in the shells of others. Perkin Loy was born with none anywhere and does the same. This one was the King’s. He works it with ropes, from a slit in the breast.",
    "It takes him a day to lift the arm, and once it is up it will come down. Have everything on when it does. When you break the shell he falls out of it and it comes down on you, so keep some plate on for that, and the day after he runs for the next.",
  ],
  loy_number_nine: [
    "A trapdoor spider’s shell, with the door still on it. Loy sits behind that as she did. Nothing reaches him there, and he comes out the harder for all you have done in the meantime.",
    "So do little while it is shut, or moult, and he will come out for you at once. He has the fangs too, and they follow. The spider kept one door all her life. He leaves by it as soon as the shell breaks.",
  ],
  loy_robber: [
    "The robber crab is the one hermit crab that has done with borrowed shells, and Loy has borrowed it. He takes the last thing you used, every day, and hits harder for each. No blow will shake them out of him. You get them back when the shell breaks.",
    "Finish with something you can spare. When he climbs, an old shell on the floor goes up with him, and then he comes down on you.",
  ],
  loy_victualler: [
    "The cook’s plate, with the cook’s fire. A lobster is blue only until it is heated, and you are no different. Loy rakes the coals as the old man did, and he will sit down to eat as well.",
    "Thick plate reddens fastest. Moult before it reaches the neck, and the red is left in the old shell. He builds up the fire each time, so do not moult for any smaller reason.",
  ],
  loy_stag: [
    "A hermit crab holds on inside its shell with its two last pairs of legs, which are small and good for nothing else. Loy has to hold on in the same way in this one, since the horns weigh more than he does.",
    "He goes straight to the throw. You fall with the weight of all you are wearing, so be out of it while you are in the air, and have something on again before he lands.",
  ],
  loy_wallfish: [
    "Most hermit crabs live in the shells of snails, and this is the largest snail there was. Loy rasps the lime off you as it did, and wears it.",
    "He has no door to shut, so he cannot go in and mend. Wear little when he comes to rasp. When he has drawn back the dart, wear all you can, for it will come whether you moult or not.",
  ],
  loy_hornet: [
    "Loy wants this one for the wings. The hornet took off arms because she had children to feed. He has none, and takes them just as she did, one each time he gets through your plate.",
    "When you have no more to spare he picks you up, and only a moult will make him let go. Moult before that, on a day when he is biting, and he has to begin again.",
  ],
  loy_dor: [
    "Loy has found the ball as well, or made one. He rolls it with his feet, walking backwards, as the beetle did, and cannot see what is behind him.",
    "It is a bigger ball than the first, and comes further. Hit him hard enough each day, and he is the one it goes over.",
  ],
  loy_forty_legs: [
    "Fifteen pairs of legs, and a man who can hardly manage two. He has hung them on himself like a coat of keys, and runs, and all of them come after.",
    "They come off as easily as they did before. Strike often, however lightly, and he has nothing left to run on.",
  ],
  loy_upholsterer: [
    "Loy has the leaf over his arm and the shears over his eyes, and holds up the one against you to see how much of you there is to cover.",
    "He is no judge of it. Have on what he asks for, or as near as you can come, and he has cut a whole piece for nothing.",
  ],
  loy_porter: [
    "Loy has the hooks on his back now, and your things on the hooks. He has always wanted to see how they would look on him.",
    "Every good blow shakes one loose, and you may say which. What is still on him when the shell breaks falls off with it.",
  ],
  loy_her: [
    "Dame Gunnora Tull shed this shell eleven years ago, and Perkin Loy has been her in it ever since. The left side was weak and he has mended that, so the first blow each day is half wasted. Let it be a small one.",
    "He fights as she did, and moults standing up. What he had on over the shell goes into the next blow. Knock it off him before then. There is no shell after this one.",
  ],
  loy_cast: [
    "A hermit crab in need takes the nearest shell, and looks for a better one afterwards. You left yours on the floor. Loy is in it, with all the plate it still had, poking at you with a boathook.",
    "Now he has to be broken out of that as well, and the one he was running for is still waiting for him. Put an old shell to some use, or do not moult where he can reach it.",
  ],
  loy_open: [
    "A hermit crab between two shells is never out for longer than it can help. Loy has nothing on. The shell he fell out of comes down on you that day, but he does not strike.",
    "Whatever you do to him here is done already to the shell he is running for, down to a quarter of it. Hit him as hard as you can. Leave no shell of your own lying, and do not moult in front of him, because he takes yours first and has the boathook out the same day.",
  ],
  loy: [
    "A small man of forty-odd in a shirt, with a gauntlet on his left hand. He was born without plate, as some people are, and carried a knight’s armour for a living until he put it on.",
    "The rest of what is told of him in this book is shells. They were the King’s, and a knight’s, and those of whatever large beasts had been broken for him. None of them grew on him.",
  ],
};

export const PLACES: Readonly<Record<"wood" | "hasp" | "king" | "moult", readonly string[]>> = {
  wood: [
    "Hanger Wood is beech, on a hill too steep to plough. The hill is chalk, and that is why the beasts are so large and many: shell is made of it, and they lick it out of the banks.",
    "Dealers send carts for the plate. The ground is deep in old leaves, and most of what lives in the wood is under them. Go in dressed. Anything dead that you find belongs to somebody, who will be back for it.",
  ],
  hasp: [
    "Hasp has four hundred rooms, let by the three days to people who need to moult. The walls are thick, and what you pay for is the lock. Everything that eats soft people has moved there too, and lives in the panelling or has a trade.",
    "In the wood they run at you. Here most of them wait until you have undressed, or until you are busy.",
  ],
  king: [
    "The King is the largest animal there is, and still growing. The palace is built over him. By the second floor you are walking on his back, and people own acres of it.",
    "A lobster has its lodgers too, in the gills and round the mouth, and they are the same sort that live here. When he moults they all go with the old shell, so few of them are in any hurry for it.",
  ],
  moult: [
    "Plate does not stretch. A person who has outgrown it splits down the back, climbs out, and is soft for three days until the new plate is hard. Most people do it nine times in a life, and hit harder after each.",
    "The old shell keeps everything that was outside, down to the skin of the eyes, and whatever had hold of it. Lost limbs come back with the new one. Beasts smell it, and come.",
  ],
};
