"""fresh4.py: round 4, thirty-six a game in the manner of the open ones, written before anything was tuned for them"""
import sys; from lib import *
Q={'scp':"""orange light with a 2 on a door
why is one of my crew gone
does the auditor pay when they turn back
can they remember my hand after the cover story
does paper guillotine burn before or after i open the cell
rotation drill do the doors move too
archivist swapped a lie for a monster with 5 heat can i lock it up now
does midnight directive give me more actions this turn
breach drill on a lie worth it?
does the answer box get worse with heat
intake wing twice a turn?
aftercare ward when the thieves have nothing yet
rewritten report on a colony how many points
does defector in blue break the black vault and for how much
two getaway tunnels do i get 4
borrowed lock on the front desk
does borrowed lock save me from the guillotine
red string office with an empty hand
cold trail on a monster they want to lock up
embassy but no crew left in my deck
twelve minute god with the volunteer bell in my hand
can last shepherd take itself back
burning elevator on the front desk
leaked photograph or ilyas look which is better
does lucid marr see the cell if i turn back after
hostile benefactor and crowded safehouse together
ferro kane vs recursive hallway
patient zero if i steal it does it hurt me
which crew first no name or sato
they played press conference on me show it or pay
the black files keep burning my hand what do i do
im the guard with 5 points and they have 7
witness relocation to get money
do i draw a card at the start of my turn
where do i see how much heat a monster needs
can i lock up two monsters in one turn"""}
import importlib
for g in ('clankers','minecraft','finance','hearthstone','pokemon'):
    p=L/f'f4-{g}.txt'
    if p.exists(): Q[g]=p.read_text().strip()
if __name__=='__main__':
    n=280
    for g in sys.argv[1:]:
        qs=Q[g].split('\n'); e=wiki('now',g); s=said(e); print('==',g)
        for i,(q,f) in enumerate(zip(qs,search([(e,qs)])[0]),1):
            print(f"{i} {q}")
            for j,z in enumerate(f[:3]):
                a,b=s.get(z,(z,'')); print(f"   {j+1} {a} -- {b[:n if j==0 else 0]}")
            if not f: print('   NOTHING')
