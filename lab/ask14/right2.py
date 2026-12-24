import json,re
P='~/lab/ask14/held2/'
key=json.load(open(P+'key.json')); J=json.load(open(P+'judged-a.json'))|json.load(open(P+'judged-b.json'))
txt=open(P+'judge-a.txt').read()+'\n'+open(P+'judge-b.txt').read(); C={}
for b in re.split(r'\n?## (?=\w+-\d+\n)',txt)[1:]:
    C[b.split('\n')[0]]={int(m[1]):m[2].split(' -- ')[0].strip() for m in re.finditer(r'^  \[(\d+)\] (.*)$',b,re.M)}
W={'hearthstone 5':"Why can't I burn or take back another card?",'hearthstone 6':"Can I play a card that has nothing to aim at? ; Why can't I play this card?",'hearthstone 7':"Why do I have less mana than last turn?",
'hearthstone 9':"Why do they have more mana than I?",'kindling 6':"Why did my turn end?",'kindling 8':"How does a creature grow?",'kindling 9':"What if the one in front falls?",'kindling 11':"Why is a paw grey?",'kindling 14':"How do I win? ; What does a burning candle mean? ; Why did a candle go out?",
'minecraft 1':"What does the two yellow eyes mean? ; What do the two yellow eyes mean?",'minecraft 6':"How do I break their Bed?",'minecraft 11':"How do I go to another lane?",'minecraft 12':"Should I break the Bed first or go for the player? ; Striking only at the player while their Bed stands?",
'scp 8':"Is a broken door gone?",'scp 13':"Which cell should I break into?",'mtg 3':"What do the four arrows by a player mean?",'mtg 5':"Why can’t I play this card?",'mtg 13':"Burn the creature or the player?",
'draft 4':"How many cards do I take?",'draft 5':"Why can’t I play my counterspell?",'draft 8':"Why did my creature die?",'draft 9':"Why did my creature get bigger? ; Evolve",'draft 11':"How do I get a card of the deck I beat?",'draft 13':"How many cards must a deck have?",
'cats 6':"Why is the sign of my cat pale?",'cats 8':"Where is a cat that has run off?",'cats 9':"Why has my cat another number now?",'cats 11':"How do I find out what something does?",'cats 12':"Which place is best?",
'yugioh 2':"What is defence for? ; What does the blue shield with a number mean?",'yugioh 7':"Where did my monster go?",'yugioh 8':"Why did the ATK of my monster change?",'yugioh 11':"How do I lay a card face-down?",'yugioh 12':"Should I attack a face-down monster?",'yugioh 13':"Should I play all my cards at once?",
'pokemon 7':"Why did they take two Prize cards?",'pokemon 13':"Who should get the Energy?",'finance 5':"Why can’t I play this card?",'finance 8':"How do I block?",'finance 9':"Why did I lose Capital when my Trader died? ; What if a Trader goes back to a hand, or is destroyed?",'finance 11':"How do I put gear on a Trader?",
'clankers 1':"Compute ; How do I get more compute?",'clankers 3':"What does a cracked blue sign mean?",'clankers 7':"Why did my part fall off?",'clankers 8':"Why can’t my robot block?",'clankers 9':"What does the arrow that turns back over a workshop mean?",
'depths 2':"What are the depths?",'depths 3':"Dark",'depths 5':"Why did my shot do less damage?",'depths 6':"Why can’t my boat go deeper?",'depths 7':"Why was my boat hit when I fired?",'depths 9':"Why did my Flagship lose hull without a shot?",'depths 12':"Which depth is best? ; Where should my Flagship lie?",'depths 14':"How do I win? ; What is my life?"}
out=[]
for id in key:
    g,n=id.rsplit('-',1); yes=[C[id][i] for i,v in enumerate(J[id]) if v=='yes']
    w=W[f'{g} {n}'].split(' ; ') if f'{g} {n}' in W else []
    out.append(f"{g} {n} = "+' ; '.join(dict.fromkeys(yes+w)))
open(P+'right.txt','w').write('\n'.join(out)+'\n')
json.dump({g:[None]*14 for g in dict.fromkeys(i.rsplit('-',1)[0] for i in key)},open(P+'first.json','w'))
