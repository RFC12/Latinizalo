> **Rogue Overhaul tiene ahora su propio repositorio:** [github.com/RFC12/Assassins-Creed-Rogue-Overhaul](https://github.com/RFC12/Assassins-Creed-Rogue-Overhaul). Las versiones nuevas salen allí.

# Assassin's Creed Rogue (PC): HUD, menús, pantalla ancha y ajustes automáticos

La forma fácil de instalarlo es [Latinízalo](https://github.com/RFC12/Latinizalo/releases/latest): encuentra el juego, mira tu PC y tu monitor, y pone cada parte. Todo se puede quitar y el juego queda como estaba. No modifica `ACC.exe` ni incluye archivos del juego.

| Parte | Archivos | Qué hace |
| --- | --- | --- |
| HUD y menús | `AC-Rogue-Menu-Background.asi`, `.ini` | Minimapa y mapa como carta náutica, iconos a color, vida roja, menús en rojo y negro, botones de DualSense, Xbox o PlayStation |
| Ratón | `AC-Rogue-Menu-Pointer.asi`, `.ini` | Elige justo lo que señalas, también en 21:9 |
| Trucos (aparte) | `AC-Rogue-Cheats.asi` | Invulnerable, munición, dinero, viajes, hora del día, clima dinámico, capucha automática, selector de trajes y armas con imagen, 35 personajes para jugar con su aspecto, aliados que corren, trepan y pelean a tu ritmo, y enemigos que aparecen donde estás; solo para un jugador. Se manejan desde Rogue Overhaul o con el teclado numérico |
| Pantalla ancha | `AC.Rogue.PatchFix.asi`, `.ini` | 21:9 y 32:9, menús incluidos, y sin límite de FPS |
| Texturas | `AC-Rogue-Sharp-Textures.asi`, `.ini` | Filtrado 16x y más detalle a distancia |

## Instalar desde el zip

El zip con instalador está en [Releases](https://github.com/RFC12/Latinizalo/releases/tag/rogue-v2.11.1). Los de Nexus Mods llevan solo los archivos del mod y se copian a mano.

1. Extrae todo el zip.
2. Cierra el juego y abre `INSTALL.bat`: 1 instala o actualiza, 2 comprueba si el mapa cambia, 3 quita solo la parte que elijas (también las espadas rojas o el traje templario), o todo.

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
- Personaje: en el menú, Equipo > Personaje. Shay toma el aspecto de otras 35 personas de su juego, con sus capas en movimiento (Haytham, Hope, Liam, Weeks, Aquiles, soldados...), y conserva sus movimientos, sus armas y su historia. Eligiendo Shay vuelve a ser él.
- Tecla y botones del menú: en Ajustes, elige la fila y pulsa lo que quieras: una tecla sola o con Ctrl, Mayús o Alt, o dos o más botones del mando. Izquierda vuelve a F1 y a Back + Start.
- Enemigos: en Personajes, su fuerza (cada tipo aguanta distinto, y se puede multiplicar por 2 o por 4) y que los que estén cerca se pasen al lado de Shay.
- Traje de inicio: el del juego. El abrigo templario (menú, Shay) y los trajes templarios empiezan apagados.
- Pañuelo: en el menú, Capucha > Pañuelo. Shay, joven o adulto, se tapa la cara a la vez que se pone la capucha y se lo quita con ella. Es la máscara del propio juego: protege del gas y de las bombas de humo, y se la pone sola si le cae una cerca. Es negro; `BlackNeckerchief = 0` deja la tela del juego.
- Trajes templarios: en `AC-Rogue-Templar-Outfit.ini`, `Enabled = 1` y abre el juego. Con `Enabled = 0` el archivo del juego vuelve a ser el que era, aunque hayas borrado antes el plugin y lo vuelvas a copiar. `Style` 1 blanco, 2 negro y rojo; `Name` pone tu nombre en la espalda y la banda del negro y rojo.
- `Colours = 0`: iconos y barras originales.
- `Buttons`: 0 Xbox, 1 DualSense, 2 PlayStation a color.
- Tu propia imagen de fondo: `plugins\AC-Rogue-Menu-Background.jpg` o `.png`.

## Si algo falla

- **Un menú se ve mal en 21:9:** en `plugins\AC.Rogue.PatchFix.ini` pon `WidescreenMenus=false`.
- **Con otros mods que usan `.asi`:** funcionan juntos y basta un `dinput8.dll` para todos. Usa el de esta descarga (Ultimate ASI Loader 10, de 64 bits), también si el otro mod te manda a buscar uno.
- **El antivirus marca un archivo:** qué es y cómo comprobarlo, en [ANTIVIRUS.md](ANTIVIRUS.md).
- **Otra cosa:** abre un issue con los `.log` de la carpeta `plugins`.

## Créditos

- Pantalla ancha: [PatchFix](https://github.com/playday3008/PatchFix), de PlayDay (MIT), con [un cambio pequeño](menus-panoramicos.patch) que añade `WidescreenMenus`.
- Carga de plugins: [Ultimate ASI Loader](https://github.com/ThirteenAG/Ultimate-ASI-Loader), de ThirteenAG (MIT).
- La imagen del recuadro «Modo historia» está hecha con IA.
