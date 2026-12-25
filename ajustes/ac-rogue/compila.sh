#!/bin/sh
# Builds the small plugins from their source. Same compiler, same bytes: the files have no date inside, so anybody can check them.
# Compiler of the published files: x86_64-w64-mingw32-gcc 13-win32 (Ubuntu 24.04, package gcc-mingw-w64-x86-64). The debug menu has its own trucos/haz.sh
set -e; cd "$(dirname "$0")"; S=${1:-.}; V=2.11.0; N=2,11,0,0
hace() { # source name description extra
  t=$(mktemp -d); printf '1 VERSIONINFO\nFILEVERSION %s\nPRODUCTVERSION %s\nFILEOS 0x4\nFILETYPE 0x2\nBEGIN\nBLOCK "StringFileInfo"\nBEGIN\nBLOCK "040904b0"\nBEGIN\nVALUE "CompanyName","HaDezOG"\nVALUE "FileDescription","%s"\nVALUE "FileVersion","%s"\nVALUE "ProductName","Rogue Overhaul"\nVALUE "LegalCopyright","MIT - github.com/RFC12/Latinizalo"\nVALUE "OriginalFilename","%s"\nEND\nEND\nBLOCK "VarFileInfo"\nBEGIN\nVALUE "Translation",0x409,1200\nEND\nEND\n' $N $N "$3" $V "$(basename "$2")" > $t/v.rc
  x86_64-w64-mingw32-windres $t/v.rc -O coff -o $t/v.o; mkdir -p "$S/$(dirname "$2")"; x86_64-w64-mingw32-gcc -O2 -s -shared -static -Wl,--no-insert-timestamp,--image-base,0x2b0000000 "$1" $t/v.o $4 -o "$S/$2"; }
hace hojas/hojas.c hojas/AC-Rogue-Red-Blades.asi "Red swords and daggers for Assassin's Creed Rogue"
hace fondo/fondo.c fondo/AC-Rogue-Menu-Background.asi "Map, HUD and menus for Assassin's Creed Rogue" "-lole32 -lwindowscodecs"
hace puntero.c AC-Rogue-Menu-Pointer.asi "Menu pointer for Assassin's Creed Rogue"
(cd traje && x86_64-w64-mingw32-windres traje.rc -O coff -o /tmp/traje-r.o); mkdir -p "$S/traje"; x86_64-w64-mingw32-gcc -O2 -s -shared -static -Wl,--no-insert-timestamp,--image-base,0x2b0000000 traje/traje.c /tmp/traje-r.o -o "$S/traje/AC-Rogue-Templar-Outfit.asi" -lz -lgdi32
cd "$S"; sha256sum hojas/*.asi fondo/*.asi traje/*.asi AC-Rogue-Menu-Pointer.asi
