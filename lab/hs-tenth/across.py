"""Writes the second reading beside each card of src/cards/hearth, as the last argument of its call."""
import ast, sys
from pathlib import Path
ACROSS = {
 # Druid
 "hero_Druid": "They grow more stones than anyone. Then they play what nobody should afford.",
 "Druid": "Their hero has +1 Attack this turn. They burn the top card of their deck.",
 "sapling_rite": "They burn the top card of their deck. It costs 3 less.",
 "spring_rain": "The cards in their hearth cost 2 less. They draw a card.",
 "thorn_or_seed": "They choose one: Deal {3} damage to a minion; or deal {1} damage to a minion and draw a card.",
 "wild_swing": "They deal {4} damage to your hero or one of your minions and {1} damage to all the others.",
 "shape_walker": "They choose one: Charge; or +3 Health and Taunt.",
 "grandfather_tree": "They choose one: Draw 3 cards; or restore 8 Health to their hero.",
 "petal_beast": "Its Attack and Health are the number of stones in their hearth.",
 "forest_kirin": "Their cards that cost 7 or more cost 4 less. Glow: These cost 2 less.",
 "awaken": "A minion steps out of their hearth into play, with Rush.",
 "the_woods_walk": "They summon three 2/2 Treants with Rush. Ember: They summon one.",
 "green_star": "When played: They deal damage equal to the stones in their hearth, split at random among your hero and all your minions.",
 # Hunter
 "hero_Hunter": "They hide traps in their fire and let the pack run at your throat.",
 "Hunter": "They deal 2 damage to your hero.",
 "snare": "Trap: When one of your minions attacks, it goes back to its owner's hand and costs 2 more.",
 "powder_keg": "Trap: When their hero is attacked, they deal 2 damage to your hero and all your minions.",
 "ambush": "Trap: When one of their minions is attacked, they summon two 1/1 Hounds with Charge.",
 "jaws": "Trap: When you play a minion, they deal 4 damage to it.",
 "pack_leader": "Beast. Their other Beasts have +1 Attack.",
 "beast_friend": "When played: They give one of their Beasts +2/+2 and Taunt.",
 "aimed_shot": "They deal {3} damage to any target, or {5} if they have a Beast.",
 "trapper": "When played: They set one of their sprung traps again.",
 "beetle_keeper": "When this dies, a trap from their deck goes face down into their hearth.",
 "pack_mother": "Beast. When this dies, they summon two 1/1 Hounds with Charge. Ember: They summon one.",
 "loose_the_hounds": "They summon a 1/1 Hound with Charge for each of your minions.",
 "old_tracker": "When played: They set all their sprung traps again.",
 # Mage
 "hero_Mage": "Everything they burn goes off. Then they make it go off again.",
 "Mage": "They deal 1 damage to any target.",
 "moon_spark": "They deal {3} damage to a minion. Ember: They deal 1 damage to any target.",
 "star_charts": "They burn a card. Its Ember happens twice.",
 "cold_moon": "They deal {1} damage to all your minions and Freeze them. Ember: They Freeze one of your minions.",
 "rising_tide": "They deal {4} damage to all your minions. Ember: They deal 1 damage to all your minions.",
 "falling_star": "They deal {6} damage to any target. Ember: They deal 2 damage to your hero.",
 "cloud_reader": "Their spells deal 1 more damage. Glow: The same.",
 "sky_dancer": "After they burn a card, they deal 3 damage split at random among your hero and all your minions.",
 "echo": "A card in their hearth does its Ember again. Ember: They deal 1 damage to any target.",
 "moonlit_warden": "Freezes whatever it damages. Glow: Their Embers freeze what they damage.",
 "mirror_twin": "Their Embers happen twice.",
 "scroll_keeper": "When played: They copy a spell in their hearth into their hand. It costs 3 less.",
 "moon_queen": "Costs 1 less for each Ember in their hearth. When played: These all happen again, aimed at random at your hero and your minions. When this dies, it becomes a stone in their hearth.",
 # Neutral
 "lantern_goblin": "Ember: They draw a card.",
 "coal_thrower": "Ember: They deal 1 damage to any target.",
 "temple_guardian": "Taunt. Ember: They gain 3 Armor.",
 "stone_breaker": "When played: They melt a stone in your hearth.",
 "ash_gleaner": "When played: They may take a card back from their hearth. If they do, they burn a card.",
 "ashborn_falconer": "When this dies, it becomes a stone in their hearth.",
 "wandering_healer": "When played: They restore 4 Health to anyone. Ember: They restore 3 Health to their hero.",
 "smoke_drinker": "After either player burns a card, this gains +1 Attack.",
 "hearth_keeper": "They may burn a second card each turn.",
 "spirit_steed": "Charge. Ember: Their minions have +1 Attack this turn.",
 "ember_mountain": "Costs 1 less for each stone in their hearth.",
 "red_sky_dragon": "When played: They deal 3 damage to all other minions. Ember: They deal 2 damage to any target.",
 "old_river": "Taunt. Gets 2 cheaper with each turn in their hearth, not 1.",
 # Paladin
 "hero_Paladin": "They call many small soldiers. They light candles that make them strong.",
 "Paladin": "They summon a 1/1 Retainer. Costs 1 less for each Glow in their hearth.",
 "banner_bearer": "Their other minions have +1 Attack. Glow: Their Retainers have +1 Attack.",
 "muster": "They summon three Retainers. Ember: They summon a Retainer.",
 "drill_captain": "When played: They give their Retainers +1/+1. Glow: Their Retainers arrive with +1 Health.",
 "candle_priestess": "At the end of their turn, they restore 2 Health to their hero and their minions. Glow: When your turn ends and they have no minion, they summon two Retainers.",
 "fox_guard": "Taunt. When played: They give another of their minions Shield. Glow: Their Retainers arrive with Taunt.",
 "oath": "They give a minion +4/+4. Ember: They give one of their minions +1/+1.",
 "dawn": "They deal {2} damage to your hero and all your minions.",
 "lay_down_arms": "They change a minion's Attack and Health to 1.",
 "loyal_hound": "After they summon a Retainer, this gains +1/+1.",
 "sworn_brothers": "Shield. When played: They summon a copy of this.",
 "field_marshal": "Their Retainers arrive with Rush and Shield. Glow: These arrive with Rush.",
 "castle_lord": "When played: They fill their side with Retainers. These gain Shield. Glow: Their hero power calls two Retainers.",
 # Priest
 "hero_Priest": "Whatever you burn is theirs to use. Their healing hurts you.",
 "Priest": "They restore 2 Health to anyone.",
 "ash_reader": "When played: They copy a card from your hearth into their hand.",
 "soul_theft": "They take a stone from your hearth into theirs. Costs 1 less for each stone you have more than them.",
 "last_rites": "They destroy a minion. Ember: They may deal 2 damage to a minion.",
 "burning_prayer": "They deal {3} damage to a minion. They restore 3 Health to their hero.",
 "bell_ringer": "Whenever a minion is healed, they draw a card.",
 "open_heart": "They deal {2} damage to your hero and all your minions. They restore 2 Health to all their characters. Costs 1 less for each of your minions.",
 "mercy_turned": "Whenever they restore Health, they deal as much damage to your hero.",
 "call_back": "They choose a minion that lies in either graveyard. They summon a copy of it.",
 "whisper": "They take one of your minions over for good.",
 "paper_ward": "They give a minion +2 Health. They draw a card. Ember: They restore 3 Health to their hero.",
 "ash_speaker": "When played: They choose a minion in your hearth. They summon a copy of it.",
 # Rogue
 "hero_Rogue": "They take cards back out of the fire and play a whole hand in one turn.",
 "Rogue": "They take a card back from their hearth. They may burn one more card this turn.",
 "first_strike": "They deal {2} damage to an unhurt minion.",
 "sleight": "They take two cards back from their hearth, then they burn a card.",
 "twin_knives": "When played: If they played another card this turn, they deal 2 damage to any target.",
 "smoke_bomb": "They return one of your minions to its owner's hand. Ember: They equip a 1/2 Dagger.",
 "red_cut": "They deal {2} damage to any target, or {4} if they played another card this turn.",
 "lone_shadow": "When played: +2/+2 for each other card they played this turn.",
 "throat_cutter": "When played: If they played another card this turn, they destroy one of your minions.",
 "ring_of_blades": "They deal {1} damage to all your minions. They draw a card.",
 "night_smuggler": "Cards they take back cost 2 less.",
 "roof_runner": "Stealth. After this attacks, they draw a card.",
 "strike_force": "They summon a 1/1 Shade with Charge for each card they have taken back from their hearth this match. Ember: They summon one.",
 "grandmaster": "When played: They take up to two cards back from their hearth. These cost 3 less.",
 # Shaman
 "hero_Shaman": "They spend tomorrow's mana today, and win before tomorrow comes.",
 "rain_spirit": "At the end of their turn, they restore 1 Health to their minions.",
 "storm_spirit": "Their spells deal 1 more damage.",
 "Shaman": "They Dim 1 of their stones. They summon a spirit: 1/1; 0/2 with Taunt; 0/2 that heals their minions; or 0/2 that makes their spells stronger.",
 "thunder_bolt": "They deal {3} damage to any target. They Dim 1 of their stones. Ember: The same.",
 "black_storm": "They deal {3} damage to all your minions. They Dim 2 of their stones.",
 "fox_spirits": "They summon two 2/3 Fox Spirits with Taunt. They Dim 1 of their stones.",
 "frog_song": "They turn a minion into a 0/1 Frog with Taunt.",
 "five_stars": "Their stones give their mana a second time. They Dim them all.",
 "wind_drummer": "Their other minions have +1 Attack.",
 "tide_walker": "Whenever they Dim stones, this gains +1/+1 for each.",
 "clear_sky": "Their dimmed stones shine again, today's and tomorrow's. They draw a card.",
 "stone_elder": "Taunt. When played: They Dim 2 of their stones.",
 "four_winds": "They summon all four spirits. They Dim 1 of their stones. Ember: They summon a 0/2 Stone Spirit with Taunt.",
 "sun_shaman": "Their stones cannot be Dimmed. Glow: One stone fewer is Dimmed each time.",
 "tide_dragon": "Charge. Windfury. Shield. Costs 1 less for each of their stones Dimmed for next turn.",
 # Warlock
 "hero_Warlock": "They burn more cards than anyone. They pay in blood, win in fire.",
 "Warlock": "They take 2 damage. They draw a card.",
 "fire_imp": "When played: They take 2 damage. Ember: They summon a 1/1 Imp.",
 "feed_the_fire": "They burn a card. They deal damage equal to its printed cost to a minion and to their own hero.",
 "blood_rite": "They draw 2 cards. They burn one of them and take damage equal to its printed cost.",
 "ash_fiend": "After they burn a card, this gains +1/+1.",
 "all_burns": "They deal {3} damage to everyone. They melt your face-down stones.",
 "pit_lord": "Taunt. When played: They take 4 damage.",
 "heart_drinker": "They deal {3} damage to any target. They restore as much Health to their hero.",
 "burning_mare": "Charge. After this attacks, they burn a card.",
 "pyre_tender": "At the end of their turn, they burn the top card of their deck and take 1 damage.",
 "last_fire": "They melt their whole hearth. They deal 2 damage to your hero for each stone.",
 "demon_gate": "When played: Up to three minions step out of their hearth into play.",
 # Warrior
 "hero_Warrior": "They melt what they burned into armour, steel and fire.",
 "Warrior": "They gain 3 Armor. If they melted a stone this turn, they burn the top card of their deck.",
 "smelt": "They melt one of their stones. They gain Armor equal to its printed cost and draw a card.",
 "finishing_cut": "They destroy one of your minions that is hurt.",
 "hammer_ring": "They deal {1} damage to all minions. Ember: They may deal 1 damage to a minion.",
 "shield_rush": "They lose all their Armor. They deal as much damage to any target. Ember: They gain 3 Armor.",
 "forge_maiden": "Whenever they melt a stone, they may burn one more card this turn.",
 "red_mask": "Whenever a minion is hurt, this gains +1 Attack.",
 "anvil_brute": "When played: They may melt one of their stones. This gains Rush and Attack equal to its printed cost.",
 "pour": "They melt one of their stones. They deal damage equal to its printed cost to any target.",
 "ember_blade": "When played: +1 Attack for each stone they have melted this match.",
 "last_one_standing": "They choose a minion. They destroy all the others.",
 "iron_wall": "They gain 3 Armor for each of your minions. They draw a card.",
 "forge_master": "Cards they melt go to their hand.",
}
if __name__ == "__main__":
    root, left = Path(sys.argv[1]), dict(ACROSS)
    for path in sorted((root / "src/cards/hearth").glob("*.py")):
        src = path.read_text(); tree = ast.parse(src); lines = src.split("\n")
        consts = {t.id: n.value.value for n in tree.body if isinstance(n, ast.Assign) and isinstance(n.value, ast.Constant) for t in n.targets if isinstance(t, ast.Name)}
        puts = []
        for call in (n.value for n in tree.body if isinstance(n, ast.Expr) and isinstance(n.value, ast.Call)):
            fn = getattr(call.func, "id", "")
            if fn not in {"hero", "power", "minion", "token", "spell", "trap", "weapon"}: continue
            val = lambda a: a.value if isinstance(a, ast.Constant) else consts[a.id]
            key = f"hero_{val(call.args[0])}" if fn == "hero" else val(call.args[0]) if fn == "power" else val(call.args[1])
            if key not in left: continue
            last = max([*call.args, *(k.value for k in call.keywords)], key=lambda n: (n.end_lineno, n.end_col_offset))
            puts.append((call.end_lineno, call.end_col_offset - 1, " " * (len(fn) + 1), left.pop(key)))
        for line, col, pad, text in sorted(puts, reverse=True):
            b = lines[line - 1].encode()
            q = '"' + text + '"'
            lines[line - 1] = (b[:col] + f",\n{pad}across={q}".encode() + b[col:]).decode()
        path.write_text("\n".join(lines))
    print("not found:", list(left))
