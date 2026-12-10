import json,sys
d=json.load(open(sys.argv[1]))
print({k:d.get(k) for k in ('variant','echo','safe_free','mega_any','calm','strain','pool','seeds')})
for k,v in d['population'].items(): print(' pop',k,':',v)
if 'players' in d:
    for dn,t in d['players'].items():
        for p,r in t.items():
            a=r['all']
            print(f"{dn:8} {p:7} win {a['win_rate']:.3f} ({a['won']}/{a['fights']}) plain {r['plain']['win_rate']:.3f} hard {r['hard']['win_rate']:.3f} boss {r['boss']['win_rate']:.3f} hpLost {a['hp_lost_won']} turns {a['turns_won']} hold {a['hold_share']} heldback {a['held_back_share']} bursts {a['bursts']} burst2 {a['fights_burst_twice']} locked {a['fights_locked']} pastbars {a['locks_past_bars']} rattledays {a['rattle_days']} perShut {a['things_a_shut']} haul {a['haul']} press2 {a['press2']}")
if 'acts' in d:
    for dn,t in d['acts'].items():
        for p,r in t.items():
            print(f"ACT {dn:26} {p:7} cleared {r['acts_cleared']}/{r['runs']} fights {r['fights_cleared']} hpLeft {r['hp_left_cleared']} heldback {r['held_back_share']} hold {r['hold_share']} bursts/fight {r['bursts_a_fight']}")
if 'routes' in d:
    R=d['routes']; print('line',R['line'],'base',R['base'])
    for r in ('pot','days','loud','pile'):
        for arm,x in R[r].items():
            print(f"{r:5} {arm:9} runs {x['runs']} growth {x['growth']} {x['growth_90']} early {x['early']} late {x['late']} bursts/run {x['bursts_a_run']} reads { {k:(v['plays'],v['mean'],v['p90']) for k,v in x['reads'].items()} }")
if 'dare' in d:
    for k,t in d['dare'].items():
        for p,a in t.items():
            print(f"DARE {k:28} {p:7} win {a['win_rate']} hpLost {a['hp_lost_won']} dares {a['dares']} kept {a['dares_kept']} won {a['dares_won']} fightsDared {a['fights_dared']}/{a['fights']} forfeit {a['forfeit_hp']} acts {a['acts_cleared']}/{a['act_runs']} fights {a['act_fights']}")
