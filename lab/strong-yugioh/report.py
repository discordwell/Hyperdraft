import re,collections,os,sys
L=os.path.expanduser('~/lab/strong-yugioh/'); P=os.path.expanduser('$LEAD/reports/strong.md')
def t(hs):
    w=collections.OrderedDict((k,[0,0]) for k in ('Burn','Monarchs','Goat Control','Warriors','Dragons')); mins=[]; draws=0
    for h in hs:
        for l in open(L+h+'.log'):
            m=re.match(r'(.+?) v (.+?): won (\S+) of 1 \((.*?)\).*?([\d.]+) min',l)
            if m: w[m[1]][0]+=float(m[3])if m[3]!='None' else 0; w[m[1]][1]+=1; mins.append(float(m[5]))
    return sum(a for a,_ in w.values()),sum(b for _,b in w.values()),'; '.join(f'{k} {v[0]:.0f} of {v[1]}' for k,v in w.items()),sum(mins)/len(mins),max(mins)
last=t(['h9','h10']); before=t(['h%d'%i for i in range(1,9)]); every=t(['h%d'%i for i in range(1,11)])
pm=lambda a,n: 196*(a/n*(1-a/n)/n)**.5
print(last); print(before); print(every, pm(every[0],every[1]))
if len(sys.argv)>1:
    a,n=last[0],last[1]; row=(f"| Yu-Gi-Oh! | 53% of 132 (+-9), last state; 44% of 186 (+-7) the state before | 62% of 150 (+-8) | {a:.0f} of {n} ({100*a/n:.0f}%, +-{pm(a,n):.0f}), last state; "
      f"{before[0]:.0f} of {before[1]} with the states before it | {last[3]:.1f}, longest {last[4]:.1f} |\n")
    sec=f"""## Yu-Gi-Oh!

- **Haiku against Hard, last state (cards/main 79301c003): {a:.0f} of {n} ({100*a/n:.0f}%, +-{pm(a,n):.0f}).** All twenty ordered pairs of decks twice, seats in turn. By deck: {last[2]}. {last[3]:.1f} minutes a match, longest {last[4]:.1f}.
- The states before it, 150 matches: 4 of 10 and 7 of 20 (whole turns as lines); 11 of 20 and 9 of 20, a draw in each (turns built move by move); 7 of 20 and 12 of 20 (cards that draw go first); 9 of 20 and 9 of 20 (the same, merged with cards/main). No two of these differ by more than chance. All {every[1]}: {every[0]:.0f} won ({100*every[0]/every[1]:.0f}%, +-{pm(every[0],every[1]):.0f}); by deck {every[2]}. As landed before: one match, lost, 3.8 minutes.
- **So it does not win more than half.** Haiku plays our first line about four times of five and gives away 0.2 points of 100 a decision by taking a lower one: it is as good as the harness, and the harness is about even with Hard.
- **Alone, 4 s a turn, same deck both seats: 53% of 132 (+-9)**: burn 67% of 30, monarch 56% of 24, dragon 54% of 26, goat 50% of 26, warrior 37% of 26. The state before: 44% of 186 (+-7); the two differ by less than chance allows for. As landed before: 64% of 22 (+-20).
- **Ceiling of knowledge 62% of 150 (+-8)**: burn 75, goat 70, dragon 63, warrior 57, monarch 43 (30 each). Hard with five times its tries (300 against 60): 54% of 200 (+-7).

What was wrong and is mended:
1. Every "They: Let it happen" ended the line, so a turn took three to five calls. Now a line goes on until they answer or something is turned up (a new hook of `TableGame`, for any game).
2. Lines were fragments of one move. Now they are whole turns, a sure win first, and none that ends dead to what lies open.
3. "Set one monster and stop" was never among the lines, only "end the turn" and "lay down everything": 23 of 100 against 15 and 4 in the position it was found in. Turns are now built move by move with the end tried after each.
4. Lines that stop at a drawn card looked worse than they are, by 2.6 (+-0.5) of 100 over 395 lines: our first line held Pot of Greed back in 16 of 35 positions.
5. The lines took 0.1 s of the 1.2 s they may have. Now each later move of a turn gets 150 tries instead of 40.
6. What a face-down card may be is told as chances, from what it let pass and the deck list, never from what it is (a test deals the hidden cards again and compares every word). The guesses are honest: said 59, right 59 of 100 (1,395 guesses).

The chances told are honest too: over 13,123 turn ends of 989 matches between two Hards, told 50.2 and won 48.4 of 100; most off at the second turn (told 49, won 45).

Disproved (no gain in matches): play-outs six turns on instead of three, 51% of 240 (+-6); a judge that knows the other side's deck, 49% of 320 (+-5), although it tells better who wins; play-outs that name face-down cards, 50% of 280 (+-6).

What still loses:
- **Dragons, {every[2].split('Dragons ')[1]} over all states** (Hard's own Dragons win 39 of 100 against the other decks). Their big Dragon is taken (Snatch Steal, Brain Control, Thousand-Eyes Restrict) and turned on them.
- An attack of 3000 into Magic Cylinder, Dimension Wall or Ring of Destruction with little life left.
- A win from a hidden hand in one turn: told 90 with the other side at 200 life, lost next turn to the exact damage (match 727).
- The rest is the deal: knowing every hidden card brings only 62 of 100.

"""
    s=open(P).read(); lines=s.splitlines(True)
    i=next(k for k,l in enumerate(lines) if l.startswith('| SCP |')); assert not any(l.startswith('| Yu-Gi-Oh! |') for l in lines); lines.insert(i+1,row)
    j=next(k for k,l in enumerate(lines) if l.startswith('## Drafting')); lines.insert(j,sec); open(P,'w').write(''.join(lines)); print(row,sec)
