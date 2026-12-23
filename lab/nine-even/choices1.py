import json, sys
C = {
 "Druid": ("ashborn_falconer 1 wild_swing 1 thorn_or_seed 1 ember_mountain 1 mirror_maiden 1 red_sky_dragon 1 hearth_keeper 1 cellar_scorpion 1", "smoke_drinker 2 stone_breaker 1 temple_guardian 2 wandering_healer 1 silver_lancer 1 old_river 1"),
 "Hunter": ("smoke_drinker 2 powder_keg 1 blade_rat 1 ashborn_falconer 1 aimed_shot 1 hearth_keeper 1", "wandering_healer 2 snare 1 red_sky_dragon 1 ash_gleaner 1 cellar_scorpion 2 stone_breaker 1"),
 "Mage": ("cloud_reader 1 ash_gleaner 1 mirror_maiden 1 silver_lancer 1 temple_guardian 1 lantern_goblin 1 ember_mountain 1", "rising_tide 1 red_sky_dragon 1 smoke_drinker 2 moonlit_warden 1 hearth_keeper 1 wandering_healer 1"),
 "Paladin": ("lay_down_arms 1 oath 1 silver_lancer 2 mirror_maiden 1 coal_thrower 1 sworn_brothers 1 stone_breaker 1", "ember_mountain 2 temple_guardian 2 old_river 1 smoke_drinker 1 wandering_healer 1 dawn 1"),
 "Priest": ("red_sky_dragon 1 last_rites 1 burning_prayer 1 stone_breaker 1 coal_thrower 1 smoke_drinker 1 temple_guardian 1", "silver_lancer 2 lantern_goblin 2 ashborn_falconer 2 cellar_scorpion 1 old_river 1 hearth_keeper 1"),
 "Rogue": ("red_cut 1 ashborn_falconer 2 stone_breaker 1 lantern_goblin 1 ring_of_blades 1 first_strike 1", "red_sky_dragon 1 smoke_drinker 1 spirit_steed 2 hearth_keeper 1 wandering_healer 1 silver_lancer 1"),
 "Shaman": ("black_storm 1 red_sky_dragon 1 stone_elder 1 fox_spirits 1 smoke_drinker 1 frog_song 1 stone_breaker 1", "mirror_maiden 2 coal_thrower 2 wandering_healer 1 ember_mountain 1 temple_guardian 1 hearth_keeper 1"),
 "Warlock": ("hearth_keeper 1 ember_mountain 1 heart_drinker 1 coal_thrower 2 lantern_goblin 1 pit_lord 1 red_sky_dragon 1", "smoke_drinker 1 temple_guardian 2 feed_the_fire 1 stone_breaker 1 wandering_healer 1 pyre_tender 1"),
 "Warrior": ("red_sky_dragon 1 finishing_cut 1 ashborn_falconer 1 stone_breaker 1 wounded_general 1 iron_wall 1", "ember_mountain 1 hearth_keeper 1 wandering_healer 1 smoke_drinker 1 temple_guardian 2 old_river 1"),
}
f = lambda s: (lambda w: {w[i]: int(w[i + 1]) for i in range(0, len(w), 2)})(s.split())
json.dump({c: [f(o), f(i)] for c, (o, i) in C.items()}, open('choices1.json', 'w'))
