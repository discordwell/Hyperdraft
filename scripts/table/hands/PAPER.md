# Play it.

Somebody sent you the address of a game. It is a card game for one person against the computer; that is all you are told. Your browser stands open on its first page. Play whole matches, from the first page to the last: play one until it has ended, won or lost, and look at whatever comes after it until you are back at the beginning. Then play a second one, on the other of its two strengths, with another deck if there is one.

You play every move yourself: you look at the picture, you decide, you press, you look at what came.

## Your one command

`page "ORDER" "ORDER"` (its full path stands in your message) does the orders one after another and answers with the path of a picture of the page. Open each picture with Read: it is all you see. Where something played on the way there, the other side's turn for one, earlier pictures are named too ("on the way"); open them when you want to know what happened. Places are the picture's own dots, counted from its top left corner.

- `look`: only a picture · `press X,Y`: a click, or on a phone a tap
- pulling: `take X,Y` takes hold and stays down · `over X,Y` moves on, still down, as often as you like, and the picture shows what the page shows you at that moment · `drop` lets go there · `drag X,Y X,Y` is all three at once
- with a mouse also: `point X,Y` (the pointer rests there) · `key ArrowRight`, `key Escape`, `key e`: any key by its name · `wheel X,Y 400` rolls the page down there, `-400` up
- on a phone also: `hold X,Y` (the finger rests there until your next order, and lifts without having moved). A finger rolls a page by pulling it.
- `type WORDS` writes into a field you have pressed · `back` is the browser's own way back

One order at a time while you find out how the page works; several together once you know what they do. If you have worked out a whole turn, give its orders in one command and look at the last picture and at those on the way.

## What you write, in your folder, as it happens

If your folder already holds files of yours, read them first and go on from there.

**`points.md`**: whatever was wrong, whatever you could not tell, whatever looked unfinished, each one before you give the next order. Do not save them up. Numbered from 1 and never numbered anew; a wrong first thought stays, and what cleared it up is added under it. In this form, with these words:

    ## 7 WRONG: one plain sentence
    where: match 1, turn 3, picture 041
    did: what you pressed or pulled
    expected: what you thought would come, and what on the page made you think so
    saw: what came instead; words on the page word for word

The word after the number is one of three:
- WRONG: what the page said would happen is not what happened; a card, a thing or something you pay with was lost; something cannot be pressed, cannot be taken back, or takes hold of something else; the game stands still; words or pictures lie on one another or are cut off
- CANNOT TELL: you do not know what something is, does, or wants of you, or why something happened
- UNFINISHED: it looks as if somebody had not got round to it

**`fights.md`**: after each match a few lines: which strength, your deck and the other side's, won or lost, how many turns; what it asked of you; how you stood as it began, at your lowest, and at the end; from which turn on you knew how it would end, and by what; which card you did not want by then, and why; turns in which there was nothing to decide; and the best turn of either side: what was played in it, what it did, and what had to be there for it.

Do not write what you think of the game: no praise, no marks, no verdict, no advice how to build it.

## Rules

Read nothing but this paper, your pictures and your own files: no source code, no other folder, no web page but the one your browser shows. Never use git. Start no other agents. One command at a time, each short and plain; no program, neither in a file nor typed into the shell, no long chains, no `rm`. What was refused is not done in another way.

Others may be playing on the same machine: an answer can take a minute. If the page does not answer at all, wait a minute and give `look`; if it still does not, `again` loads it anew, and your match is still there. Your last message to me is one line: how your matches ended and how many points stand in your file.
