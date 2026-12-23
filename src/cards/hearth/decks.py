"""The nine decks, thirty cards each: ``DECKS[class]`` lists (card, copies)."""
import src.cards.hearth  # noqa: F401  (registers the cards)
from src.engine.hearthstone_core import CARDS, Deck

LISTS: dict[str, dict[str, int]] = {
    "Mage": {"moon_spark": 2, "echo": 2, "cloud_reader": 2, "star_charts": 1, "cold_moon": 1, "sky_dancer": 1,
             "falling_star": 2, "moonlit_warden": 1, "mirror_twin": 2, "scroll_keeper": 2, "rising_tide": 1,
             "moon_queen": 2, "red_sky_dragon": 1, "lantern_goblin": 2, "coal_thrower": 1, "silver_lancer": 1,
             "temple_guardian": 1, "stone_breaker": 1, "mirror_maiden": 1, "ember_mountain": 1, "smoke_drinker": 1,
             "hearth_keeper": 1},
    "Warrior": {"smelt": 1, "finishing_cut": 1, "hammer_ring": 1, "shield_rush": 2, "forge_maiden": 2, "pour": 2,
                "red_mask": 1, "ember_blade": 2, "iron_wall": 1, "hearth_keeper": 2, "anvil_brute": 2,
                "last_one_standing": 2, "forge_master": 2, "wounded_general": 2, "red_sky_dragon": 2, "old_river": 1,
                "ashborn_falconer": 2, "stone_breaker": 2},
    "Hunter": {"snare": 1, "powder_keg": 2, "ambush": 2, "jaws": 2, "pack_leader": 1, "beetle_keeper": 2, "trapper": 1,
               "blade_rat": 2, "aimed_shot": 1, "loose_the_hounds": 1, "beast_friend": 2, "red_hunter": 2,
               "pack_mother": 2, "old_tracker": 1, "horned_king": 1, "ashborn_falconer": 1, "smoke_drinker": 2,
               "spirit_steed": 1, "red_sky_dragon": 1, "ash_gleaner": 1, "stone_breaker": 1},
    "Paladin": {"loyal_hound": 2, "banner_bearer": 2, "fox_guard": 1, "lay_down_arms": 2, "muster": 2,
                "candle_priestess": 2, "oath": 1, "dawn": 1, "drill_captain": 2, "sworn_brothers": 2,
                "field_marshal": 2, "castle_lord": 1, "coal_thrower": 2, "stone_breaker": 2, "mirror_maiden": 1,
                "hearth_keeper": 1, "silver_lancer": 2, "wandering_healer": 2},
    "Priest": {"bell_ringer": 2, "paper_ward": 2, "ash_reader": 2, "burning_prayer": 1, "soul_theft": 2,
               "last_rites": 2, "mercy_turned": 2, "call_back": 1, "open_heart": 2, "ash_speaker": 1, "whisper": 1,
               "morning_star": 1, "wandering_healer": 1, "coal_thrower": 1, "temple_guardian": 2, "smoke_drinker": 2,
               "stone_breaker": 1, "cellar_scorpion": 1, "red_sky_dragon": 1, "ash_gleaner": 1, "silver_lancer": 1},
    "Rogue": {"first_strike": 2, "sleight": 2, "red_cut": 2, "smoke_bomb": 2, "ring_of_blades": 1, "night_smuggler": 2,
              "roof_runner": 2, "twin_knives": 2, "lone_shadow": 2, "strike_force": 2, "throat_cutter": 2,
              "grandmaster": 1, "lantern_goblin": 1, "red_sky_dragon": 2, "ashborn_falconer": 2, "smoke_drinker": 1,
              "hearth_keeper": 1, "stone_breaker": 1},
    "Shaman": {"thunder_bolt": 2, "clear_sky": 2, "wind_drummer": 2, "tide_walker": 2, "fox_spirits": 2,
               "frog_song": 1, "black_storm": 1, "four_winds": 1, "hearth_keeper": 1, "stone_elder": 1,
               "sun_shaman": 2, "five_stars": 1, "tide_dragon": 2, "stone_breaker": 2, "smoke_drinker": 2,
               "red_sky_dragon": 2, "wandering_healer": 1, "mirror_maiden": 2, "ember_mountain": 1},
    "Warlock": {"fire_imp": 2, "feed_the_fire": 1, "blood_rite": 2, "ash_fiend": 2, "pyre_tender": 1,
                "heart_drinker": 2, "pit_lord": 2, "all_burns": 2, "burning_mare": 2, "last_fire": 1, "demon_gate": 2,
                "ember_mountain": 2, "smoke_drinker": 1, "lantern_goblin": 2, "coal_thrower": 2, "hearth_keeper": 2,
                "red_sky_dragon": 2},
    "Druid": {"spring_rain": 2, "sapling_rite": 2, "thorn_or_seed": 1, "wild_swing": 2, "forest_kirin": 2,
              "petal_beast": 1, "shape_walker": 2, "the_woods_walk": 2, "awaken": 2, "grandfather_tree": 1,
              "green_star": 2, "ember_mountain": 2, "old_river": 1, "red_sky_dragon": 2, "hearth_keeper": 2,
              "cellar_scorpion": 1, "ashborn_falconer": 1, "mirror_maiden": 1, "stone_breaker": 1},
}
CLASSES = tuple(LISTS)


def deck(cls: str) -> Deck:
    cards = tuple(key for key, n in LISTS[cls].items() for _ in range(n))
    wrong = [k for k in cards if CARDS[k].cls not in (cls, "Neutral") or CARDS[k].token]
    if len(cards) != 30 or wrong:
        raise ValueError(f"{cls}'s deck has {len(cards)} cards; not its own: {wrong}")
    return Deck(cls, cards)
