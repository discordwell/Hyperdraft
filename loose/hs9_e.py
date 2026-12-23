exec(open('/tmp/hs9_c.py').read().split("ed('Gem.tsx'")[0])
ed('Board.tsx',
("""data-next={board.active === who ? undefined : ''} data-say={manaSays(board[who], who, board.active === who)}>
          <Gem kind="mana" of={mana(who)} floats={false} label={`${who === 'you' ? 'Your' : 'Their'} mana ${board.active === who ? 'left' : 'next turn'}:`} />""",
"""data-next={board.active === who ? undefined : ''} data-say={manaSays(board[who], who, board.active === who)}
          aria-label={`${who === 'you' ? 'Your' : 'Their'} mana ${board.active === who ? `left: ${board[who].mana}` : `next turn: ${board[who].mana_next_turn}`}`}>
          <Gem kind="mana" of={mana(who)} floats={false} />"""))
ed('Units.tsx',("""<span className="hs-gone" data-say=""","""<span className="hs-gone" aria-label={`${name} graveyard: ${side.graveyard.length}`} data-say="""))
