# DmC Devil May Cry (PC): complementos

Dos complementos `.asi` para [Ultimate ASI Loader](https://github.com/ThirteenAG/Ultimate-ASI-Loader) (32 bits, como `dinput8.dll` en `Binaries\Win32`). Solo cambian memoria: no incluyen ni modifican archivos del juego.

- **DmC-Steam-Language-Fix** (`lang.c`): en algunas copias, el juego convierte en japonés cualquier idioma de Steam que no sea inglés. Este lee el idioma elegido en Steam y usa los textos, las voces y el audio de los vídeos que el juego ya trae. Probado con español y francés.
- **DmC-Ultrawide-Movies-Menus** (`wide.c`): partida, vídeos y menús a pantalla completa en cualquier proporción, con la resolución del monitor. Desde la 1.1 ya no necesita Any Aspect Ratio: la parte `[Display]` está escrita de nuevo en C a partir del [código de TLin-Y](https://github.com/TLin-Y/SteamAnyAspectRatioMods) (MIT).

Compilar: `i686-w64-mingw32-gcc -O2 -shared -static -s -o DmC-Steam-Language-Fix.asi lang.c` (igual con `wide.c`).

DmC puede quedarse en negro si lo abres con otro juego a pantalla completa abierto. Cierra el otro antes.
