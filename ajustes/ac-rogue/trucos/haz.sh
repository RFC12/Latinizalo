# O=name.asi sh haz.sh [-DLAB] [-DSIEMPRE=1]   (JUEGO=path of ACC.exe the fingerprints are taken from)
cd /home/claude/rdm && mkdir -p obra && if [ -z "$RAPIDO" ]; then python3 tools/huellas.py ${JUEGO:-/home/claude/acr/exe/ACC.exe} src obra || exit 1; cp src/busca.h obra/; fi
x86_64-w64-mingw32-windres -I src src/recursos.rc -O coff -o obra/r.o --include-dir src && cd obra && x86_64-w64-mingw32-gcc -O2 -s -shared -static -Wl,--no-insert-timestamp,--image-base,0x2c0000000 -I ../src "-DLABDIR=\"${LABDIR:-.}\"" $* trucos.c r.o -o ../src/${O:-AC-Rogue-Cheats.asi} -lgdi32 -ldxguid
