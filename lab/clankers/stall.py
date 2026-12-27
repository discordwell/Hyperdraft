import rules; from rules import *
import corebot
R_=rules.rules if hasattr(rules,"rules") else rules
R_(cold=True,bays=3)
for a,b in (('CLAN_bulwark','CLAN_bulwark'),('CLAN_bulwark','CLAN_ethos'),('CLAN_ethos','CLAN_bulwark')):
    for i in range(3):
        st,m,h=play(100+i,a,b,pa=W1,pb=W1); print(a[5:],b[5:],i,'turn',st.turn,st.result and st.result.cause,'libs',[len(st.seats[s].library) for s in SEATS],'hands',[len(st.seats[s].hand) for s in SEATS],'deathclock',st.deathclock,'chassis',[len(core._chassis_on_floor(st,s)) for s in SEATS],'core',[st.seats[s].integrity for s in SEATS],flush=True)
