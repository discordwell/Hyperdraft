L=~/lab/cats-board/look.mjs
node $L desk 8201 'phase=lead.*r3' prefix=a do=drag place=bowl n=1 &
node $L phone 8201 'phase=lead.*r3' prefix=b do=drag place=bowl n=1 &
node $L desk 8201 moves=80 prefix=c wait=4500 &
wait
node $L phone 8201 moves=80 prefix=d wait=4500 seed=9 &
node $L desk 8201 'phase=covered' 'foe=Shadow Cats' prefix=e do=look sel='[data-look="foe_unseen"]' &
node $L desk 8201 'phase=lead.*r8' prefix=f do=look sel='.cats-score[data-who=you] .cats-plate' &
wait
