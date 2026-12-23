# The bench: what looks at a toy from outside

- `film.mjs` films a move, picture by picture, with the page's clock held. To see her fire a side, from `yard/design/broadside`: `node _bench/film.mjs 'fullside#fight' <folder> --keys <orders> --to 6 --every 0.25 --sheet 4`. Left out, `--keys` lists the orders that can be given; the last one of the list is the one that is filmed. Everything else stands at the top of the file.
- `bench.mjs` judges a toy by count, `hand.mjs` holds a page open and presses what it is told. Each says at its top how.
