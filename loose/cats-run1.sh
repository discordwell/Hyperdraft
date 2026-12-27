node ~/lab/cats-mend/intro.mjs desk 8201 & node ~/lab/cats-mend/intro.mjs phone 8201 &
node ~/lab/cats-board/look.mjs desk 8201 prefix=a "phase=answer sunbeam" do=still "foe=Greg's Diary" &
wait
node ~/lab/cats-board/look.mjs desk 8201 prefix=b phase=lead do=drag place=sunbeam key=biscuit &
node ~/lab/cats-board/look.mjs phone 8201 prefix=c "phase=answer" do=tap "foe=Greg's Diary" &
node ~/lab/cats-board/look.mjs desk 8201 prefix=d "deck=Shadow Cats" phase=lead after=4 do=drag key=kevin place=bowl &
wait
