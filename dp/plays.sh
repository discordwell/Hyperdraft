node ~/tools/play.mjs depths desk 8221 60 62 silent deep 2>&1 | tail -c 500 | tr -d '\n '; echo
node ~/tools/play.mjs depths phone 8221 60 63 deep carrier 2>&1 | tail -c 500 | tr -d '\n '; echo
