# B3 pulp: the cast and the places, recoloured

Packet B's colour lines (`docs/yard/noir/style/packet-B.md`, "Character colours") dressed about 12 of the 16 characters in tan, orange, red or brown, and lit them all with an orange light. This file recasts those lines in the colour rules of `blocks.md` (round 4: strong, print-fresh colour; darks in the place's own saturated colour). It changes only colours, and Augie's idle stance. Each character keeps the story's look (`docs/yard/noir/bible/02-story.md` §2, §7 and §10, which the catalog quotes first in every prompt), its silhouette, its props and which hand holds what.

## How the colours were chosen

The rule comes from the 40 reference covers (measured, `../measure/ref/covers_art.json`):

- A cover's colour sits in local colour: a face, one garment or two, and one strong ground. The light is white or cream.
- Round 4 takes the covers as printed, not as scanned today: the greyed cools and brown blacks of the scans are ninety years of yellowed paper and faded ink (coordinator, after the owner's "I love the vibrancy of B" and "keep the style of B"), so cool local colours here are clear and strong.
- Men's clothes on the covers are mostly dark suits, tan or brown coats, grey suits and white shirts. A strong colour goes on a woman's dress or coat, one man's coat or suit, a tie or a hat.

So each character below gets one main colour family, worn on the largest piece of clothing, and neutrals for the rest. Legs and shoes are chosen against the bands: every band is a deep, saturated colour of its place, and every character's legs and shoes must differ from every band they can stand on in Act 1. `../scripts/bandcheck.py` checks that from the two tables below and the story's pairings; cleared's detective lost 9 to 15% of his outline where his navy trousers met the band, and round 3's dark-legged enemies lost 15 to 25% on a greyed band.

**Shared screens in Act 1** (story §5 and §8, `yard/packages/client/src/assets/settings.ts`). Augie is on every screen, so no enemy wears his family (pale dusty tan) as its main colour. The others meet like this:

| Screen | Characters |
|---|---|
| Night Court (cold open) | Nightbird, Pickpocket, Mack |
| Fulton Street, Ninth Street | Pickpocket, Mugger |
| The Jungle (midpoint), Water Tower | Jungle Buzzard, Yard Bull |
| Sorkin Writes Everything Down | Ragpicker, Pickpocket |
| Big Sal's Back Office | Big Sal, Goon |
| Twelve Dollars and a Watch | the Peacoat, Goon |
| The School on Cable Street | the Professor, Pickpocket |
| The Ragman's Loft (boss) | the Ragman with up to two Debtors drawn on other Act 1 sprites (Mack for Leon, Goon for Haller, Mugger for "a yard man", likely Pickpocket for Stanley and Nightbird for June) |
| Wine Cellar, Gray Homburg | Sewer Rats |
| Somebody's Been in Her Room, A Clean Pair of Hands | Ragpickers |
| Ashworth Study | the Butler |
| Closing Time at the Anchor | Goons |

No two characters in one row share a main family, as written. Two pairs share a family but never a screen: the Nightbird's clear red and Big Sal's wine-red suit, and Mack's slate blue and the Peacoat's cobalt. One clash came from the probe, not the table: the pickpocket's green was painted olive (#767D42), the Ragpicker's family, and the two meet in Sorkin Writes Everything Down. The pickpocket's line below asks for a bluer green; that wording is untested.

## The 16 characters

"Kept" lists the story's and the packet's binding details that the new line keeps word for word or in substance. "Main" is the family of the largest garment.

| Character | Old colours (packet B) | New colours | Main | Kept |
|---|---|---|---|---|
| **Augie Sloane** (detective) | trench-tan coat, umber hat, cream shirt, raw-umber trousers, blue-violet stubble | a warm golden-khaki overcoat, plainly a colour and not beige, leaning to yellow, never orange or brown; a rumpled light dove-grey suit under it; off-white shirt; dried-blood red tie (story, Act 1); dark brown felt fedora with a wide cream hatband; dark oxblood-brown shoes; grey stubble. Idle: upright as far as his stoop allows, ready, both hands in view, facing screen-right | golden khaki (came back yellow-gold) | dusty tan overcoat a size too big worn open (the khaki is its tan made plain); one mismatched brass police button, top of the row on his right front edge, plain, no star; dark brown fedora, crushed crown; left knuckles taped white, right hand bare; broken nose; stoop and long arms; the act's tie colour |
| **Sewer Rat** | umber fur, ultramarine shadow, cream shine | wet slate-grey and grey-brown fur in a few broad clumps, a pale wet shine along the back, pink belly, tail and feet, small black eyes | grey | animal on all fours, no clothes; fat, low and wide; long bare tail |
| **Pickpocket** | cadmium-orange coat, umber cap and trousers, teal scarf | bottle-green overcoat in a clear, light, blue-leaning green, never olive (the probe's "like a green glass bottle held up to the light" came back olive, #767D42; this wording is untested); grey tweed newsboy cap; off-white shirt; pale lemon-yellow scarf; mid-grey trousers; black shoes | green | wiry, early twenties; newsboy cap; too-long coat past the knees, sleeves over the wrists; one arm reaching with a lifted brass pocket watch on its chain, the other hand in the coat pocket |
| **Mugger** | oxblood knit cap, harbour-teal jacket, umber trousers | short greyed-teal wool jacket, buttoned, collar up; mustard knit cap pulled to the eyebrows; off-white undershirt at the collar; mid-grey trousers rolled at the ankle; black work boots | teal | heavy brow, flattened nose, dark unshaven jaw; knit cap to the eyebrows; hunched; lead pipe raised high in the left hand |
| **Goon** | ultramarine cap, cream undershirt, red braces, umber trousers | collarless white undershirt, sleeves rolled to the elbow; slate-grey flat cap; red braces; mid-grey trousers; black boots | white | big, thick-necked; flat cap; upright wide stance; bare forearms; both fists planted on the hips (a triangle) |
| **Nightbird** | plum cloche, auburn bob, russet fox, cadmium-red coat, brown shoes, cream clutch | clear red wool coat; silver fox stole, pale grey and white with dark tips; pale dove-grey felt cloche; short black bob; black heeled shoes; white clutch | red | adult, thirties, tall and poised, coat closed to the throat; fox stole; cloche; dark red lipstick; cigarette high in the left hand with no smoke; clutch low in the right |
| **Mack** | oxblood suit, cream pinstripes, chrome-yellow tie | double-breasted slate-blue suit with thin white pinstripes; white shirt; narrow lemon-yellow tie; two-tone white-and-black shoes; black hair with one flat white shine | blue | lean, thirties; pinstripes; pomade with one shine shape; one shoulder forward; folding straight razor low in the left hand, steel blade open |
| **Jungle Buzzard** | rags in tan, umber, orange and teal, oxblood blanket | rags in faded blue-grey, light grey and dirty off-white; a torn, faded red blanket round his shoulders; grey-and-white beard and hair | blue-grey | old hobo, grown man, long bushy beard and wild hair; a heap of rags; crouched; brown glass bottle broken at the neck in the left hand |
| **Yard Bull** | mustard-yellow slicker, ultramarine cap, umber boots and club | long sea-green oilskin slicker to the shins, buttoned (round 4: Augie's golden-khaki coat came back yellow-gold, so the bull leaves yellow); Prussian-blue peaked railroad cap; black boots; brass lantern with flat pale glass and no glow in the left hand; short dark wooden club in the right | sea green | heavy-set railroad policeman; long slicker; peaked cap; lantern in one hand, club in the other |
| **Ragpicker** | patched cadmium-orange coat, umber cap and trousers, cream sack | long patched coat of faded denim blue; grey cap; light grey trousers; boots wrapped in pale grey rags; huge bulging sack of patched off-white canvas | denim blue (round 3 had olive, which the pickpocket's green came back as; they meet in Sorkin's case) | stooped old man; the sack rising above his head; long wooden pole with a steel hook in the left hand (a hump and a hook) |
| **The Butler** | burnt-umber tailcoat, cream front, gloves | black tailcoat whose shoulders catch the light in a soft grey; white shirt front, waistcoat and bow tie; dove-grey striped trousers; black shoes; white gloves; silver tray of white papers | black, with white | tall, thin old man with white hair; white-gloved; tray of papers held out in both hands |
| **Big Sal** | pale camel coat, burnt-umber suit, red tie, cream fedora | pale camel-hair overcoat, nearly cream, draped over his shoulders like a cape, sleeves hanging empty; deep wine-red three-piece suit; white shirt; slate-blue tie; pearl-grey fedora with a black band; gold watch chain and gold rings | cream camel and wine | huge, jowled, clean-shaven, fifties; camel coat over the shoulders (story §10); gold watch chain; gold rings |
| **The Peacoat** | ultramarine pea coat, cream sweater, red cap, cream trousers | mid cobalt-blue pea coat, lighter than the band, worn open, big round dark buttons; white cable-knit roll-neck; red knit watch cap; off-white canvas bell-bottoms; black boots | blue | giant sailor half again Augie's height; laughing, mouth wide open; pea coat open; big bare fists |
| **The Professor** | scarlet gown, plum mortarboard, yellow tassel | long faded dusty-violet academic gown, moth-eaten with small ragged holes; black mortarboard with a lemon-yellow tassel; light grey suit and white wing collar under the gown | violet | frail, thin and bent; white hair and side-whiskers; round wire spectacles; mortarboard; moth-eaten gown; thin wooden pointer raised in the left hand |
| **The Ragman** | patches of tan, umber, orange, oxblood, mustard and teal | patches of faded blue, bottle green, mustard, grey, off-white, dusty violet and brick red, no two neighbours alike; dirty grey wool cap; ledger bound in oxblood leather | patchwork (many) | broad, squat, wider than tall; a coat of fifty coats; narrow, sly, pale face with stubble; ledger chained to his left wrist by a steel chain; hooked pole in his right hand |
| **Chorister** (Act 3) | bone surplice, plum cassock, corpse-pink skin, mauve hymnal | unchanged: Act 3 keeps packet B's weird palette | bone and plum | a pale column; open mouth; hymnal held high in both hands |

Big Sal is the one compromise. The story gives him a camel coat and Augie a dusty tan one. Round 4 makes Augie's a golden khaki and Sal's a near-cream camel over a deep wine-red suit, so they part by colour and value. They meet in one case, Big Sal's Back Office.

## The busts (packet B gives these eight people clothes)

| Person | Old | New | Kept |
|---|---|---|---|
| **Dot Pruitt** | cadmium orange-red hair, raw-umber tweed coat | hacked-short red hair (the one strong colour); a boy's grey herringbone tweed coat, too big at the shoulders | red hair, self-hacked short; a boy's tweed coat |
| **Ida Pruitt** | faded ultramarine housedress, raw-umber cardigan | faded slate-blue housedress under a man's grey cardigan; hands red and cracked | blue housedress, man's cardigan, cracked red hands, knotted handkerchief |
| **Old Tuesday** | raw-umber greatcoat, burnt-umber eyepatch, chrome-yellow chalk | olive-drab army greatcoat with newspaper showing off-white at the collar; black eyepatch; lemon-yellow chalk behind his ear | eyepatch; army greatcoat over newspaper; yellow chalk behind the ear |
| **Lt. Abel Strand** | ultramarine suit, cream shirt, oxblood pen | mid-grey suit (the story says gray), white shirt, one white highlight on rimless spectacles, a black fountain pen | narrow; gray suit; rimless spectacles; fountain pen |
| **Rosa Quill** | auburn waves, harbour-teal beaded dress, cream apron and towel | dark auburn Marcel waves; emerald-green beaded dress (the story says green), beads as a few flat highlights; white apron and bar towel | Marcel waves; green beaded dress; barman's apron; towel on one shoulder |
| **Doc Lyle Hennessy** | oxblood rubber apron, cream shirt, white hair | black rubber apron with a grey sheen over a white shirt; thin white hair; a dented flask | round; rubber apron; the flask |
| **Sgt. Benny Lusk** | ultramarine uniform, brass buttons, gold tooth, cream envelope | police-blue uniform a size too tight, brass buttons; one gold tooth; a white envelope half out of his pocket | thick neck; tight uniform; gold tooth; the envelope |
| **Mayor Ambrose Hale** | pale cream hair, cadmium-red sash, umber evening coat, cream carnation | silver hair with soft grey shadows; red sash over a black evening coat; white carnation | silver hair; perfect teeth; the sash; white carnation |

`raw/B` also holds busts of June, Leon, Lottie, Stanley, Sorkin, Bridget, Haller and Augie. Packet B gives none of them a colour line, so nothing here changes them; the catalog shows them on another sprite or in the story's words.


## Legs and shoes (checked against the bands)

`../scripts/bandcheck.py` reads this table and the band table below. A colour is the garment's mean colour in light and shade together, as written in the character's line. The hoodlum is B2's sample, kept as the probe's control; the Chorister is Act 3 only.

| Character | Legs | Legs colour | Shoes | Shoes colour |
|---|---|---|---|---|
| Augie Sloane | light dove-grey suit trousers | `#A6A6A0` | dark oxblood-brown shoes | `#4A2822` |
| Sewer Rat | wet slate-grey fur (the whole low body) | `#6E7072` | pink feet | `#D59A92` |
| Pickpocket | mid-grey trousers | `#7E7A74` | black shoes | `#1C1A1A` |
| Mugger | mid-grey trousers rolled at the ankle | `#8A8984` | black work boots | `#1E1C1B` |
| Goon | mid-grey trousers | `#7F7E78` | black boots | `#1E1C1B` |
| Nightbird | dark stockings | `#3A2F2E` | black heels | `#161414` |
| Mack | slate-blue pinstripe trousers | `#5D7190` | white-and-black two-tone shoes | `#D8D4CA` |
| Jungle Buzzard | blue-grey rags | `#7D8694` | feet wrapped in light grey rags | `#9C9A94` |
| Yard Bull | sea-green oilskin slicker to the shins | `#3E8A6E` | black boots | `#1D1B1A` |
| Ragpicker | light grey trousers | `#9A9790` | boots wrapped in pale grey rags | `#A8A59E` |
| The Butler | dove-grey striped trousers | `#9C9C97` | black shoes | `#151414` |
| Big Sal | wine-red suit trousers | `#7A2633` | black shoes | `#171515` |
| The Peacoat | off-white canvas bell-bottoms | `#E6E0D0` | black boots | `#1E1C1B` |
| The Professor | dusty-violet gown to the ankle | `#6E5A80` | black shoes | `#171515` |
| The Ragman | patched light-grey trousers under the heap of coats | `#8E8B85` | black boots | `#1E1C1B` |
| Hoodlum (probe only) | brown canvas trousers | `#6B4A30` | dark brown work boots | `#3A2A20` |

## Ground and band colours: districts

One ground colour carries each plate: the large areas above the band (sky, upper walls) are painted in it, clear and strong. The band below, where the figures stand, is a deep, saturated colour of the same place, never black, grey, slate or brown-black, and violet in no more than two places.

| District | Acts | Ground | Band | Band colour |
|---|---|---|---|---|
| The Flats | 1 | smoky lemon-ochre night sky over the viaduct, lit by the city | deep Prussian blue | `#1C4470` |
| The Narrows | 1, 2 | sea-green harbour fog | deep teal | `#145A55` |
| Lantern Row | 2 | red: the neon and marquee glow on the sky and upper walls | deep wine (warm: against "cooler" in the stage line; to settle before Act 2) | `#6A1E33` |
| The Cut | 2 | pale cream arc-lamp haze over the trench | deep indigo | `#2A2E78` |
| Crown Hill | 3 | pallid lilac (Act 3 keeps packet B's weird palette) | bruised plum | `#4B2C4E` |

## Ground and band colours: Act 1 case places

In the order a run is likely to meet them (cold opens, then leads by chain, then the boss variants, then street cases, whose order the story does not fix). Raining places are marked. They are outdoor night places only: four of the 23 Act 1 plates (22 case plates and the Flats district plate), about one in six. Five cases share the Flats plate; `bandcheck.py` gives them its band. The alley is the probe's stand-in, not an Act 1 place.

| Place | Case | Kind | Ground | Band | Band colour | Raining |
|---|---|---|---|---|---|---|
| Somebody's Been in Her Room | somebodys_been_in_her_room | room, night | faded rose wallpaper | deep plum | `#5A2453` | dry |
| Night Court | night_court | room, night | strong institutional green plaster | deep bottle green | `#1D5A34` | dry |
| Fulton Street at Dawn | fulton_street_at_dawn | street, dawn | warm cadmium-yellow dawn sky | deep peacock blue | `#0B5A6E` | dry (dawn, not night) |
| Down in the Wine Cellar | wine_cellar | cellar | cream lamplight on the brick vault | deep wine (warm; see Lantern Row) | `#6A1E33` | dry |
| Closing Time at the Anchor | closing_time_at_the_anchor | room | lamp-yellow bar wall | deep bottle green | `#1D5A34` | dry |
| The Ashworth Study | ashworth_study | room | peacock-teal walls | deep Prussian blue | `#1C4470` | dry |
| The Gray Homburg (warehouse) | the_gray_homburg | room | pale cream warehouse wall | deep indigo | `#2A2E78` | dry |
| A Clean Pair of Hands (morgue) | a_clean_pair_of_hands | room | white tile with a green cast | deep sea-green | `#1C5E48` | dry |
| Smoke over Tar Street | smoke_over_tar_street | burning room | the fire's orange-yellow, the one orange ground in the act | deep Prussian blue | `#1C4470` | dry |
| Sorkin Writes Everything Down (pawnshop) | sorkin_writes_everything_down | room | old yellowed wallpaper, lemon-mustard | deep bottle green | `#1D5A34` | dry |
| Big Sal's Back Office | big_sals_back_office | room | plum wallpaper | deep indigo | `#2A2E78` | dry |
| The School on Cable Street | the_school_on_cable_street | cellar | chalk-dust blue | deep teal | `#145A55` | dry |
| The Roofs (boss) | the_roofs | roof, night | cobalt night sky with a cream moon | deep indigo | `#2A2E78` | **raining** |
| Sorkin's Vault (boss) | sorkins_vault | loft | cream loft light on steel | deep teal | `#145A55` | dry |
| The Ledger Cage (boss) | the_ledger_cage | loft | brick red | deep plum | `#5A2453` | dry |
| Shell Game | shell_game_act1 | street, night | magenta-violet neon night | deep indigo | `#2A2E78` | dry |
| Rats in the Coal Cellar | rats_in_the_coal_cellar_act1 | cellar | cold blue-green light from the street hatch | deep Prussian blue | `#1C4470` | dry |
| A Truck off Pier Nine | a_truck_off_pier_nine_act1 | pier, night | peacock-blue harbour night | deep teal | `#145A55` | **raining** |
| Two Drunks Swinging (outside the Anchor) | two_drunks_swinging_act1 | street, night | sea-green lamplight on the bar front | deep bottle green | `#1D5A34` | **raining** |
| The Paddy Wagon | the_paddy_wagon_act1 | street, night | cobalt tenement night | deep Prussian blue | `#1C4470` | **raining** |
| The Ragman's Cart | the_ragmans_cart_act1 | pier, night | cream harbour fog | deep indigo | `#2A2E78` | dry |
| A Trolley Stop | dips_on_the_trolley_act1 | street, night | red stop-sign glow on brick | deep plum | `#5A2453` | dry |
| The alley (probe only) | alley | street, night | Prussian-blue night, cream lamp pool | deep Prussian blue | `#1C4470` | the probe made both |

Why these four are raining: they are the outdoor night places where rain changes nothing in the story and suits it (a drunk fight in the street, a paddy wagon, a pier's end, a chase over wet roofs). The story fixes no order for street cases, so two of them could still fall back to back; no spine case, no chain lead and no district plate is raining, so the likely path (cold open, chains, midpoint, boss) has at most one raining place, the Roofs, at its end. The Flats district plate stays dry because five cases share it.

## The check

`python3 -I ../scripts/bandcheck.py` reads the story (`docs/yard/noir/bible/02-story.md` §5 and §8) for which enemies each Act 1 case puts on screen, `yard/packages/client/src/assets/settings.ts` for which plate each case is played on (a district case on its district's plate), and the two tables above. The detective stands on every plate; the Ragman's Debtors are drawn on other Act 1 sprites (Mack, Goon, Mugger, Pickpocket, Nightbird); a street case, whose enemies the story does not yet name, is checked against every regular Act 1 enemy. A pair passes when the legs' and the shoes' colour each differ from the band's by a CIELAB ΔE of 20 or more (the screens' outline measure calls an edge lost under 15). Its report is `../measure/bandcheck.txt`.
