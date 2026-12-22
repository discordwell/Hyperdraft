variant () 
{ 
    rm -rf $2;
    cp -r $1 $2;
    [ -n "$3" ] && cp $3 $2/src/ai/yugioh/habits.json;
    [ -n "$4" ] && cp $4 $2/src/ai/yugioh/judge.json;
    true
}
