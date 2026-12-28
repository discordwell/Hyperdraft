"""Every creature, charm, crystal and place of Kindling, as data. ``words.py`` puts each into words."""
from __future__ import annotations

from src.engine.kindling_core import ALL, ANY, CHARM, KIN, MIRROR, PLACE, Attack, Book, Card, Do, Haunt, Per, Power

CARDS: dict[str, Card] = {}
E, R, L, S, M = "ember", "rain", "leaf", "sun", "moon"


def _r(name: str) -> str:
    return f"card/beyond/ravnica/{name}.png"


def _k(name: str) -> str:
    return f"card/beyond/kamigawa/{name}.png"


def _add(card: Card) -> Card:
    assert card.id not in CARDS, card.id
    CARDS[card.id] = card
    return card


def always(what: str, n: int = 0) -> Power:
    return Power("always", (Do(what, n),))


def on(when: str, *does: Do, aim: tuple[str, ...] = ()) -> Power:
    return Power(when, does, aim)


def once(*does: Do, aim: tuple[str, ...] = ()) -> Power:
    return Power("once", does, aim)


def hit(name: str, cost: int, n, *does: Do, aim: str = "", times: int = 1) -> Attack:
    return Attack(name, cost, n, does, aim, times)


HAUNTS = {h.id: h for h in (
    Haunt("claw", "Claw", (always("claws", 1),)),
    Haunt("drift", "Drift", (always("free step"),)),
    Haunt("sap", "Sap", (always("health", 3),)),
    Haunt("hide", "Hide", (always("hide", 1),)),
    Haunt("moss", "Moss", (on("dawn", Do("heal", 2)),)),
    Haunt("sting", "Sting", (always("sting", 1),)),
    Haunt("fang", "Fang", (always("drink", 1),)),
    Haunt("knack", "Knack", (on("felled", Do("draw", 2)),)),
    Haunt("spite", "Spite", (on("fall", Do("hurt", 3, "foe")),)),
    Haunt("grudge", "Grudge", (always("claws when hurt", 2),)),
    Haunt("swoop", "Swoop", (always("claws when new", 2),)),
    Haunt("glow", "Glow", (on("grown", Do("draw", 1)),)),
)}

_family = ""
_haunt = ""


def _of(family: str, haunt: str) -> None:
    global _family, _haunt
    _family, _haunt = family, haunt


def small(id: str, name: str, light: str, health: int, *attacks: Attack, art: str, powers=(), line="") -> Card:
    asks = next((p.aim for p in powers if p.when == "laid"), ())  # what it does when it is laid is aimed as it is laid
    return _add(Card(id, name, KIN, (light,), art, line, 1, health, (), (), attacks, _haunt, _family, tuple(powers), (), asks))


def grown(id: str, name: str, needs: tuple[str, ...], after: tuple[str, ...], health: int, *attacks: Attack, art: str,
          powers=(), line="") -> Card:
    return _add(Card(id, name, KIN, (), art, line, 2, health, needs, after, attacks, _haunt, _family, tuple(powers)))


def vast(id: str, name: str, needs: tuple[str, ...], after: tuple[str, ...], health: int, *attacks: Attack, art: str,
         powers=(), line="") -> Card:
    return _add(Card(id, name, KIN, (), art, line, 3, health, needs, after, attacks, _haunt, _family, tuple(powers)))


def charm(id: str, name: str, light: str, *does: Do, aim: tuple[str, ...] = (), art: str, line="") -> Card:
    return _add(Card(id, name, CHARM, (light,), art, line, does=does, aim=aim))


def crystal(id: str, name: str, a: str, b: str, *, art: str) -> Card:
    return _add(Card(id, name, CHARM, (a, b), art))


def place(id: str, name: str, light: str, *powers: Power, art: str, line="") -> Card:
    return _add(Card(id, name, PLACE, (light,), art, line, powers=powers))


# ── Dragonets: ember and rain ────────────────────────────────────────────────
_of("Dragonets", "claw")
small("sizzle", "Sizzle", E, 3, hit("Spit", 0, 2), art=_r("nivlet"),
      powers=[on("fed", Do("hurt", 1, "foe"))])
grown("skyfork", "Skyfork", (E, E), ("sizzle",), 7, hit("Forked Lightning", 2, 4, Do("hurt", 2, "target"), aim="foe bench"),
      art=_r("crackling_drake"))
grown("stormchaser", "Stormchaser", (E, R), ("sizzle",), 7, hit("Chase the Storm", 2, Per(1, "fed", 3)),
      art=_r("mizzling"), powers=[on("grown", Do("feeds", 1))])
vast("furnace", "Furnace Wyrm", (E, E, E, ANY), ("skyfork", "stormchaser"), 12, hit("Stoke", 2, 5),
     hit("Burn Everything", 4, 12, Do("unlight", 2)), art=_r("skarrgan_hellkite"))
vast("monsoon", "Monsoon Wyrm", (E, E, R, R), ("skyfork", "stormchaser"), 11, hit("Downpour", 4, 6, Do("hurt", 2, "foe bench")),
     art=_r("niv_mizzet_parun_ex"), powers=[on("fed", Do("draw", 1))])

# ── The workbench: rain and ember ────────────────────────────────────────────
_of("Workbench", "drift")
small("bookdrop", "Bookdrop", R, 4, hit("Splash", 0, 2), art=_r("mercurial_mageling"),
      powers=[once(Do("tuck", 0, "target"), Do("draw", 1), aim=("hand",))])
small("windup", "Windup", E, 4, hit("Unwind", 0, Per(1, "lights")), art=_r("meklet"))
grown("cogbubble", "Cogbubble", (R, ANY), ("bookdrop", "windup"), 7, hit("Steam", 2, 3, Do("burn", 1, "foe")),
      art=_r("steamcore_weird"), powers=[once(Do("give", 1, "second"), aim=("mine lit", "mine too"))])
vast("clockwright", "The Clockwright", (E, R, R, ANY), ("cogbubble",), 11, hit("Rewind", 4, 7, Do("regain", 0, "target"), aim="pile"),
     art=_r("melek_izzet_paragon"))
vast("glasswater", "Lady Glasswater", (R, R, R, ANY), ("cogbubble",), 12, hit("Wash Away", 4, 7, Do("unlight", 2, "foe")),
     art=_r("aetherling"))

# ── The orchard: leaf and sun ────────────────────────────────────────────────
_of("Orchard", "sap")
small("twiglet", "Twiglet", L, 6, hit("Poke", 0, 2), art=_r("trostling"),
      powers=[on("dawn", Do("light", 1, "self", L, "unlit"))])
grown("twinbough", "Twinbough", (L, S), ("twiglet",), 10, hit("Shake the Tree", 2, Per(1, "bench", 2)),
      art=_r("trostavia"), powers=[on("dawn", Do("heal", 1, "mine"))])
grown("leaffall", "Leaffall", (L, L), ("twiglet",), 9, hit("Scatter", 2, 5, Do("give", 1, "target"), aim="bench"),
      art=_r("burning_tree_emissary"))
vast("threesister", "Threesister", (L, L, S, S), ("twinbough", "leaffall"), 16, hit("Three Songs", 4, Per(2, "bench", 2), Do("heal", 2, "mine")),
     art=_r("trostani_selesnyas_voice_ex"))
vast("grandroot", "Grandroot", (L, L, L, ANY), ("twinbough", "leaffall"), 18, hit("Take Root", 3, 5, Do("heal", 3)),
     art=_k("boseiju_who_shelters_all"), powers=[always("rooted")])

# ── The reading room: sun and leaf ───────────────────────────────────────────
_of("Reading Room", "hide")
small("quillkit", "Quillkit", S, 5, hit("Scratch", 0, 2), art=_r("isperilet"),
      powers=[on("grown up", Do("draw", 2))])
grown("gatepaw", "Gatepaw", (S, S), ("quillkit",), 9, hit("Pounce", 2, 4), art=_r("isperatra"),
      powers=[always("all hide", 1)])
vast("judge", "The Quiet Judge", (S, S, S, ANY), ("gatepaw",), 15, hit("Verdict", 4, 4, Do("harder", ALL, when="foe hurt")),
     art=_r("isperia_supreme_judge_ex"))
vast("nightreader", "Nightreader", (L, S, S, ANY), ("gatepaw",), 14, hit("Read Aloud", 3, Per(1, "hand", 2)),
     art=_r("sphinx_of_magosi"), powers=[on("dawn", Do("draw", 1, when="bench"))])

# ── The fen: leaf and moon ───────────────────────────────────────────────────
_of("Fen", "moss")
small("mossling", "Mossling", L, 5, hit("Sticky Hands", 0, 2), art=_r("jarlet"), powers=[always("leaves lights")])
grown("fenwarden", "Fenwarden", (L, M), ("mossling",), 9, hit("Old Names", 2, Per(1, "ghosts", 4)), art=_r("jaradite"),
      powers=[on("grown", Do("draw", 1))])
grown("rustguard", "Rustguard", (M, M), ("mossling",), 10, hit("Shield Bash", 2, 5), art=_r("erstwhile_trooper"),
      powers=[always("dim", 1)])
vast("fenking", "The Fen King", (L, M, M, ANY), ("fenwarden", "rustguard"), 14, hit("Reap", 4, Per(2, "haunts", 5)),
     art=_r("jarad_golgari_lich_lord_ex"), powers=[on("grown", Do("feast"))])
vast("mirewyrm", "Mirewyrm", (L, L, L, ANY), ("fenwarden", "rustguard"), 15, hit("Gape", 3, Per(1, "lights", 2)),
     art=_r("golgari_rotwurm"), powers=[once(Do("swallow", 0, "target"), Do("heal", 4), aim=("other",))])

# ── Crawlers: moon and leaf ──────────────────────────────────────────────────
_of("Crawlers", "sting")
small("eightlet", "Eightlet", M, 4, hit("Web", 0, 1, Do("hold", 0, "foe")), art=_r("izolet"))
small("munch", "Munch", L, 5, hit("Nibble", 0, 2), art=_r("drudge_beetle"), powers=[on("fed", Do("heal", 3))])
grown("drainsting", "Drainsting", (M, M), ("eightlet", "munch"), 8, hit("Sting", 2, 3, Do("burn", 2, "foe")),
      art=_r("sluiceway_scorpion"), powers=[always("sting", 2)])
grown("webmother", "Webmother", (L, M), ("eightlet", "munch"), 9, hit("Hundred Legs", 2, Per(1, "small", 4)),
      art=_r("izoni_thousand_eyed"), powers=[always("hold foes")])
vast("carrion", "The Carrion Priest", (M, M, M, ANY), ("drainsting", "webmother"), 13, hit("Last Rites", 4, Per(1, "out", 6)),
     art=_r("mazirek_kraul_death_priest"), powers=[on("any fall", Do("heal", 2), Do("draw", 1))])

# ── Night flyers: moon and rain ──────────────────────────────────────────────
_of("Night Flyers", "fang")
small("flitter", "Flitter", M, 4, hit("Nip", 0, 2), art=_r("mirklet"), powers=[always("free step")])
grown("moonwing", "Moonwing", (M, M), ("flitter",), 8, hit("Hit and Run", 2, 5, Do("swap", 0, "target"), aim="bench"),
      art=_r("duskmantle_seer"))
grown("coinfang", "Coinfang", (R, M), ("flitter",), 9, hit("Collect", 2, 4, Do("draw", 1)), art=_r("tithe_drinker"))
vast("hush", "Count Hush", (M, M, M, ANY), ("moonwing", "coinfang"), 13, hit("Hush", 4, 6, Do("sleep", 0, "foe"), Do("drain")),
     art=_r("mirko_vosk_mind_drinker"))

# ── Hoods: rain and moon ─────────────────────────────────────────────────────
_of("Hoods", "knack")
small("snitch", "Snitch", M, 4, hit("Pickpocket", 0, 2, Do("steal", 0, "foe")), art=_r("dimir_cutpurse"))
small("capelet", "Capelet", R, 6, hit("Boo", 0, 2), art=_r("lazlet"), powers=[always("hide", 2), once(Do("swap", 0, "target"), aim=("bench",))])
grown("maskling", "Maskling", (R, M), ("snitch", "capelet"), 9, hit("Borrowed Face", 2, MIRROR), art=_r("lazander"))
grown("dreamthief", "Dreamthief", (R, R), ("snitch", "capelet"), 8, hit("Doze", 2, Per(2, "haunts", 3)), art=_r("notion_thief"),
      powers=[once(Do("eat ghost"), aim=("any ghost",))])
vast("nobody", "Nobody", (R, M, M, ANY), ("maskling", "dreamthief"), 13, hit("Forget", 4, 6, Do("shrink", 0, "foe")),
     art=_r("lazav_dimir_mastermind_ex"))

# ── The tent: ember and moon ─────────────────────────────────────────────────
_of("Tent", "spite")
small("rattle", "Rattle", E, 4, hit("Shake", 0, 1, Do("harder", 2, when="one fell")), art=_r("rakdomling"))
small("cackle", "Cackle", E, 3, hit("Shriek", 0, 2), art=_r("rakdos_cackler"), powers=[on("fall", Do("hurt", 2, "foe"))])
grown("ringmistress", "Ringmistress", (E, E), ("rattle", "cackle"), 7, hit("Whip", 2, 4), art=_r("rakdomore"),
      powers=[always("small claws", 2)])
grown("jack", "Jack of Knives", (E, M), ("rattle", "cackle"), 7, hit("Punchline", 2, 6, Do("home")), art=_r("spike_jester"))
vast("oldruin", "Old Ruin", (E, E, E, ANY), ("ringmistress", "jack"), 13, hit("Encore", 4, 8, Do("burn", 3, "foe")),
     art=_r("rakdos_lord_of_riots_ex"))
vast("finale", "Grand Finale", (E, E, M, M), ("ringmistress", "jack"), 12, hit("Curtain", 4, 8), art=_r("spawn_of_mayhem"),
     powers=[on("grown", Do("hurt", 3, "everyone else"))])

# ── The red table: moon and ember ────────────────────────────────────────────
_of("Red Table", "grudge")
small("sip", "Sip", M, 4, hit("Sip", 0, 1, Do("harder", 2, when="foe hurt")), art=_r("bloodlet"))
grown("redeye", "Redeye", (M, M), ("sip",), 8, hit("Cornered", 2, Per(1, "hurt", 3)), art=_r("hand_of_cruelty"))
grown("chainhound", "Chainhound", (E, M), ("sip",), 8, hit("Lunge", 1, 4, Do("unlight", 1)), art=_r("hellhole_flailer"))
vast("crimson", "The Crimson Host", (E, M, M, ANY), ("redeye", "chainhound"), 12, hit("Toast", 4, 6, Do("drain")),
     art=_r("bloodletter_of_aclazotz"))

# ── Chicks: ember and sun ────────────────────────────────────────────────────
_of("Chicks", "swoop")
small("downy", "Downy", S, 4, hit("Peck", 0, 2), art=_r("aurelet"), powers=[on("came", Do("heal", 1, "mine"))])
small("emberchick", "Emberchick", E, 3, hit("Flare", 0, 2), art=_r("feathlet"), powers=[always("comes home")])
grown("helmbeak", "Helmbeak", (E, S), ("downy", "emberchick"), 7, hit("Charge", 2, 3, Do("harder", 2, when="just came")),
      art=_r("aurelin"))
grown("sunplume", "Sunplume", (E, E), ("downy", "emberchick"), 7, hit("Fan the Fire", 2, 4), art=_k("birds_of_paradise"),
      powers=[always("all free step")])
vast("twinblade", "Twinblade", (E, E, S, S), ("helmbeak", "sunplume"), 11, hit("Both Blades", 4, 3, times=2),
     art=_r("aurelia_the_warleader_ex"), powers=[on("came", Do("hurt", 3, "foe"))])
vast("highsun", "Highsun", (S, S, S, ANY), ("helmbeak", "sunplume"), 12, hit("High Noon", 4, 7), art=_r("razia_boros_archangel"),
     powers=[on("grown", Do("relight", 1))])

# ── Loners: they never grow ──────────────────────────────────────────────────
_of("Loners", "glow")
small("sparkwright", "Sparkwright", E, 5, hit("Zap", 0, 1), art=_r("goblin_electromancer"),
      powers=[on("charm", Do("hurt", 1, "foe", when="front"))])
small("prismweasel", "Prism Weasel", R, 4, hit("Rainbow", 0, Per(2, "kinds")), art=_r("beamsplitter_mage"))
small("indexowl", "Index Owl", R, 4, hit("Peck", 0, 1), art=_r("augury_owl"), powers=[on("laid", Do("seek", 3))])
small("lamplighter", "Lamplighter", S, 4, hit("Lantern", 0, 2), art=_r("selesnya_evangel"),
      powers=[on("laid", Do("light", 1, "target", S), aim=("other",))])
small("acornguard", "Acornguard", L, 6, hit("Thorn Spear", 0, 2), art=_r("saproling_sentinel"),
      powers=[always("bench safe"), on("foe came", Do("hurt", 2, "foe"))])
small("petal", "Petal", L, 3, hit("Pollen", 0, 1), art=_r("emmlet"), powers=[on("fed", Do("heal", 4, "front"))])
small("alleyreaper", "Alley Reaper", M, 4, hit("Collect the Hurt", 0, 0, Do("hurt", 3, "target"), aim="foe hurt"),
      art=_r("slum_reaper"))
small("candle_eater", "Candle Eater", M, 5, hit("Snuff", 0, Per(1, "foe out", 1)), art=_r("dinrova_horror"))
small("gryphon", "Gryphon Rider", S, 4, hit("Dive", 0, 1), art=_r("skyknight_vanguard"),
      powers=[on("came", Do("hurt", 2, "foe"))])
small("musketeer", "Musketeer", E, 4, hit("Riposte", 0, 2), art=_r("fencing_ace"), powers=[always("sting", 2)])
small("halberds", "Three Halberds", S, 5, hit("Together", 0, Per(1, "small")), art=_r("wojek_halberdiers"))
small("doorstone", "Doorstone", S, 9, art=_r("doorkeeper"), powers=[always("rooted"), on("dawn", Do("draw", 1, when="front"))])
small("greenwolf", "Greenwolf", L, 5, hit("Bring It Down", 0, 2, Do("harder", 2, when="foe bigger")), art=_r("watchwolf"))

# ── Charms ───────────────────────────────────────────────────────────────────
charm("bellows", "Bellows", E, Do("feeds", 2), art=_r("atarka_pup"))
charm("firecracker", "Firecracker", E, Do("hurt", 2, "target"), aim=("foe",), art=_r("boros_reckoner"))
charm("temper", "Temper", E, Do("rage", 3, "front"), art=_r("carnival_hellsteed"))
charm("pack", "Call the Pack", E, Do("seek", 6, light=KIN), art=_r("burning_tree_shaman"))
charm("deepbreath", "Deep Breath", R, Do("refill", 4), art=_r("vannet"))
charm("undertow", "Undertow", R, Do("swap", 0, "target"), aim=("foe bench",), art=_r("trygon_predator"))
charm("slipaway", "Slip Away", R, Do("swap", 0, "target"), Do("draw", 1), aim=("bench",), art=_r("pteramander"))
charm("prism", "Prism", R, Do("dye", 0, "target"), Do("draw", 1), aim=("mine lit",), art=_r("azorius_cluestone"))
charm("pourover", "Pour Over", R, Do("give", ALL, "second"), aim=("mine lit", "mine too"), art=_r("prime_speaker_zegana"))
charm("spring", "Sudden Spring", L, Do("grow", 0, "target"), aim=("can grow",), art=_r("wood_elves"))
charm("secondhelping", "Second Helping", L, Do("gulp", 2, "target"), aim=("mine",), art=_r("ruriclet"))
charm("dew", "Morning Dew", L, Do("light", 1, "bench unlit", L), art=_r("coiling_oracle"))
charm("harvest", "Harvest", L, Do("gather"), art=_r("selesnya_cluestone"))
charm("mending", "Mending", S, Do("heal", 99, "target"), Do("sleep", 0, "target"), aim=("mine hurt",), art=_r("loxodon_hierarch"))
charm("relight", "Relight", S, Do("spend ghost", 0, "target"), Do("relight", 1), aim=("ghost",), art=_k("kami_of_hopeful_strength"))
charm("holdfast", "Hold Fast", S, Do("guard", 5, "front"), Do("sleep", 0, "front"), art=_r("treasury_thrull"))
charm("archive", "The Archive", S, Do("seek", 4), art=_r("tomlet"))
charm("reliefguard", "Changing of the Guard", S, Do("heal", 2, "front"), Do("swap", 0, "target"), aim=("bench",),
      art=_r("captain_sisay"))
charm("homesick", "Homesick", M, Do("shrink", 0, "target"), Do("unlight", 1, "target"), aim=("large",), art=_r("orzhova_the_church_of_deals"))
charm("callback", "Call Them Back", M, Do("back", 0, "target"), aim=("ghost",), art=_k("reach_through_mists"))
charm("wake", "The Wake", M, Do("eat ghost", 0, "second"), aim=("any ghost", "mine"), art=_r("obzlet"))
charm("lullaby", "Lullaby", M, Do("sleep", 0, "foe"), art=_k("hana_kami"))
charm("bargain", "Bad Bargain", M, Do("fall", 0, "target"), Do("draw", 3), Do("feeds", 1), aim=("mine",), art=_r("cartel_aristocrat"))
charm("snuff", "Pinch the Wick", M, Do("unlight", 2, "target"), aim=("foe lit",), art=_r("vizkopa_guildmage"))
charm("fingers", "Light Fingers", M, Do("give", 2, "second"), aim=("foe lit", "mine"), art=_r("edric_spymaster_of_trest"))
charm("lure", "Follow the Lantern", M, Do("swap", 0, "target"), Do("hold", 0, "target"), aim=("foe bench",),
      art=_k("village_guide_spirit"))

crystal("stormglass", "Storm Glass", E, R, art=_r("izzet_blend_energy"))
crystal("blossomstone", "Blossom Stone", L, S, art=_r("selesnya_blend_energy"))
crystal("rotstone", "Rot Stone", L, M, art=_r("golgari_blend_energy"))
crystal("nightstone", "Night Stone", R, M, art=_r("dimir_blend_energy"))
crystal("showstone", "Show Stone", E, M, art=_r("rakdos_blend_energy"))
crystal("dawnglass", "Dawn Glass", E, S, art=_r("boros_blend_energy"))

# ── Places: for both sides ───────────────────────────────────────────────────
place("workshop", "Floating Workshop", R, always("feeds", 1), art=_r("niv_mizzets_tower"))
place("stairtree", "Stairway Tree", L, on("laid", Do("light", 1, "self", L)), art=_r("vitu_ghazi_the_city_tree"))
place("tangle", "The Tangle", L, always("ghost light", 1), art=_r("korozda_the_tangle"))
place("moonhouse", "Moonless House", M, always("no free blow", 1), art=_r("duskmantle_house_of_shadow"))
place("redtent", "The Red Tent", E, always("small claws", 1), art=_r("rix_maadi_dungeon_palace"))
place("sunfort", "Sunrise Fort", S, always("all claws when new", 2), art=_r("sunhome_fortress_of_the_legion"))

BOOK = Book(CARDS, HAUNTS)
