# DmC Devil May Cry (PC): complementos

Dos complementos `.asi` para [Ultimate ASI Loader](https://github.com/ThirteenAG/Ultimate-ASI-Loader) (32 bits, como `dinput8.dll` en `Binaries\Win32`). Solo cambian memoria: no incluyen ni modifican archivos del juego.

- **DmC-Steam-Language-Fix** (`lang.c`): el ejecutable actual convierte en japonés cualquier idioma de Steam que no sea inglés. Este lee el idioma elegido en Steam y usa los textos, las voces y el audio de los vídeos que el juego ya trae. Probado con español y francés. Desde la 1.1 también arregla las teclas del teclado y del ratón que salían como cuadros vacíos: si el paquete de fuentes del juego (`keys.h` lo lee) no trae la fuente de teclas del idioma, usa `KeyboardMouseMap_int`.
- **DmC-Ultrawide-Movies-Menus** (`wide.c`): vídeos y menús a pantalla completa en monitores 21:9. La partida necesita [Any Aspect Ratio](https://github.com/TLin-Y/SteamAnyAspectRatioMods).

Compilar: `i686-w64-mingw32-gcc -O2 -shared -static -s -o DmC-Steam-Language-Fix.asi lang.c` (igual con `wide.c`).

DmC puede quedarse en negro si lo abres con otro juego a pantalla completa abierto. Cierra el otro antes.
