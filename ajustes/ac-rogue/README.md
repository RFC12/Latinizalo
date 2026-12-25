# Assassin's Creed Rogue (PC): HUD, menús, pantalla ancha y ajustes automáticos

La forma fácil de instalarlo es [Latinízalo](https://github.com/RFC12/Latinizalo/releases/latest): encuentra el juego, mira tu PC y tu monitor, y pone cada parte. Todo se puede quitar y el juego queda como estaba. No modifica `ACC.exe` ni incluye archivos del juego.

| Parte | Archivos | Qué hace |
| --- | --- | --- |
| HUD y menús | `AC-Rogue-Menu-Background.asi`, `.ini` | Minimapa y mapa como carta náutica, iconos a color, vida roja, menús en rojo y negro, botones de DualSense, Xbox o PlayStation |
| Ratón | `AC-Rogue-Menu-Pointer.asi`, `.ini` | Elige justo lo que señalas, también en 21:9 |
| Trucos (aparte) | `AC-Rogue-Cheats.asi` | Invulnerable, munición, dinero, viajes, hora del día, clima dinámico, capucha automática, selector de trajes y armas con imagen, y aliados que corren, trepan y pelean a tu ritmo, y enemigos que aparecen donde estás; solo para un jugador. Se manejan desde Rogue Overhaul o con el teclado numérico |
| Pantalla ancha | `AC.Rogue.PatchFix.asi`, `.ini` | 21:9 y 32:9, menús incluidos, y sin límite de FPS |
| Texturas | `AC-Rogue-Sharp-Textures.asi`, `.ini` | Filtrado 16x y más detalle a distancia |

## Instalar desde el zip

El zip con instalador está en [Releases](https://github.com/RFC12/Latinizalo/releases/tag/rogue-v2.10.0). Los de Nexus Mods llevan solo los archivos del mod y se copian a mano.

1. Extrae todo el zip.
2. Cierra el juego y abre `INSTALL.bat`: 1 instala o actualiza, 2 comprueba si el mapa cambia, 3 lo quita.

Encuentra el juego en Steam y en Ubisoft Connect, reemplaza las versiones viejas y aparta las copias que quedaron en la carpeta equivocada. Es texto: [`instalador/install.ps1`](instalador/install.ps1).

## Instalar a mano

1. Cierra el juego.
2. Copia `dinput8.dll` junto a `ACC.exe` y la carpeta `plugins` en la misma carpeta.
3. Para quitarlo, borra esos archivos.

## Cambiar cosas

En `plugins\AC-Rogue-Menu-Background.ini`; los cambios entran con el juego abierto.

- `ChartMinimap`: 0 el del juego, 1 carta náutica, 2 templario oscuro, 3 clásico (el verde y amarillo de antes). También se cambia en el menú, en Ajustes.
- `RedBlades = 1` (sección `[Weapons]`): hojas rojas en espadas y dagas. Se lee al abrir el juego. Con el menú debug instalado solo las lleva Shay y se cambian en Equipo > Hojas rojas; sin él, las de todos. También hay una descarga aparte, solo con eso: [`hojas/`](hojas/hojas.c).
- Trajes y armas: en el menú, Equipo. 24 trajes, 24 espadas y 12 pares de pistolas, los del DLC incluidos, cada uno con su imagen, que sale de tu propio juego (aquí no se incluye ninguna). El traje lleva la cara de la etapa de la historia en la que estés, y todo se recuerda al volver a abrir el juego.
- Clima: en el menú, Mundo > Clima. Dinámico (así viene) cambia solo con el reloj del juego: la niebla nace de madrugada y la levanta el sol, la mañana tiende a despejado, las nubes se cargan por la tarde y las tormentas llegan al anochecer, siempre después de nublarse. Si una misión trae su propio clima, se respeta. Auto deja el del juego.
- Tecla del menú: en Ajustes, o `Key` en `plugins\AC-Rogue-Cheats.ini` (código de la tecla; F1 es 112).
- Enemigos: en Personajes, su fuerza (cada tipo aguanta distinto, y se puede multiplicar por 2 o por 4) y que los que estén cerca se pasen al lado de Shay.
- Abrigo templario: en el menú, Shay. Empieza encendido para que se note a simple vista que el mod funciona, salvo si están instalados los trajes templarios, que ya lo muestran.
- Pañuelo: en el menú, Capucha > Pañuelo. Shay, joven o adulto, se tapa la cara a la vez que se pone la capucha y se lo quita con ella. Es la máscara del propio juego: protege del gas y de las bombas de humo, y se la pone sola si le cae una cerca. Es negro; `BlackNeckerchief = 0` deja la tela del juego.
- Traje: en `AC-Rogue-Templar-Outfit.ini`, `Style` 1 blanco, 2 negro y rojo; `Name` pone tu nombre en la espalda y la banda del negro y rojo.
- `Colours = 0`: iconos y barras originales.
- `Buttons`: 0 Xbox, 1 DualSense, 2 PlayStation a color.
- Tu propia imagen de fondo: `plugins\AC-Rogue-Menu-Background.jpg` o `.png`.

## Si algo falla

- **Un menú se ve mal en 21:9:** en `plugins\AC.Rogue.PatchFix.ini` pon `WidescreenMenus=false`.
- **Ya tienes un `dinput8.dll` de otro mod:** consérvalo si también carga archivos `.asi`; si no, no instales los dos.
- **Otra cosa:** abre un issue con los `.log` de la carpeta `plugins`.

## Créditos

- Pantalla ancha: [PatchFix](https://github.com/playday3008/PatchFix), de PlayDay (MIT), con [un cambio pequeño](menus-panoramicos.patch) que añade `WidescreenMenus`.
- Carga de plugins: [Ultimate ASI Loader](https://github.com/ThirteenAG/Ultimate-ASI-Loader), de ThirteenAG (MIT).
- La imagen del recuadro «Modo historia» está hecha con IA.
