# Latinízalo

Pon tus juegos de PC en español latino con los archivos de **tu propia copia**.

**[Descargar para Windows](https://github.com/RFC12/Latinizalo/releases/latest)**

![Ventana de Latinízalo](docs/ventana.png)

## Cómo se usa

1. Abre Latinízalo. Encuentra solo los juegos de Steam, Epic Games, GOG y Ubisoft, y añade los que instales después. Si falta alguno, usa **Agregar un juego**.
2. Elige el juego y de dónde salen las voces: una carpeta, un RAR (también en partes), un ZIP o un 7z.
3. Listo. **Volver al original** lo deshace.

El instalador no está firmado, así que Windows puede avisar la primera vez. Cada publicación incluye su SHA-256.

## Juegos

| Juego | Cómo | Estado |
|---|---|---|
| Call of Duty: Black Ops II | Reemplaza las voces de la campaña y los demás modos que tengas | Probado con archivos reales |
| Call of Duty: Advanced Warfare | Reemplaza las voces de la campaña con tus WAV o FLAC | Experimental |
| Call of Duty: Black Ops III | Paquete de la comunidad | Método de la comunidad |
| Wolfenstein II | Archivo de voces y parámetro de inicio | Método de la comunidad |
| Batman: Arkham Origins | Ajuste escondido | Método de la comunidad |
| Alan Wake | Parámetro de inicio | Método de la comunidad |
| Rise y Shadow of the Tomb Raider | Se elige en el propio juego | Método de la comunidad |

## Gráficos para tu PC

En los juegos de Unreal Engine, Latinízalo lee tu gráfica, tu memoria de vídeo y tu pantalla, y adapta resolución, límite de FPS y niveles de calidad. Solo cambia opciones que el juego ya tiene en su archivo y guarda los valores anteriores.

Es un cálculo con la tabla de [`parches/ajustes.json`](parches/ajustes.json), no una medición de cada juego en cada PC. Los niveles son los de la [documentación de Epic](https://dev.epicgames.com/documentation/unreal-engine/scalability-reference-for-unreal-engine). Si tienes una configuración probada para un juego, propón el cambio.

## DLSS 5

Cada vez que abres Latinízalo revisa todos tus juegos de Steam y dice cuáles tienen DLSS 5 puesto, cuáles guardan restos y cuáles lo traen de fábrica.

- **Quitar y volver a poner** con un clic. Usa el registro que deja DLSS 5 Swapper, así que solo mueve lo que añadió el mod.
- **Rendimiento:** Calidad, Equilibrado (75 %) y Rendimiento (60 %) cambian la resolución a la que trabaja DLSS 5 y apagan efectos de ReShade que no necesita. En juegos de 32 bits la resolución no se puede cambiar. **Como estaba** devuelve tus ajustes.
- No lo vuelve a poner en juegos con antitrampas: podrían bloquearte la cuenta.

- **Automático:** elige la resolución de DLSS 5 con los FPS que midió en tus partidas.
- **Profundidad:** avisa si DLSS 5 no la recibe y ofrece un arreglo.

Para juegos sin DLSS 5 oficial es un mod no oficial. Latinízalo no lo incluye ni lo descarga.

## Ratón

En juegos de Unreal Engine quita el suavizado y la aceleración de la cámara (`bEnableMouseSmoothing` y `bViewAccelerationEnabled` en `Input.ini`). Guarda el archivo original para devolverlo. Algunos juegos ignoran ese archivo.

## ReShade

Muestra la versión que tiene cada juego y la actualiza desde [reshade.me](https://reshade.me), con un botón o automáticamente si lo activas en las opciones. Comprueba la firma del autor, no toca tus ajustes ni tus shaders y guarda la versión anterior. No instala ReShade donde no lo tengas ni lo cambia en juegos con DLSS 5 puesto, porque pueden colgarse al abrir.

## Qué no hace

- **No incluye ni descarga voces.** Son de cada editora.
- **No quita protecciones ni licencias.** Si Steam no reconoce el juego en tu cuenta, te lo dice, pero no lo salta.
- **No convierte todavía las voces de Xbox 360.** Usan otro formato y copiarlas tal cual no funciona; el programa las reconoce y avisa antes de tocar nada.

## Advanced Warfare: cómo están guardadas las voces

Está explicado en [src/core/motores/codaw.js](src/core/motores/codaw.js). En resumen: cada voz es un FLAC dentro de `spa_soundfileN.pak`, y los `spa_*.ff` de la campaña dicen qué nombre corresponde a cada una. Latinízalo identifica 4867 voces por su nombre, añade las nuevas al final del paquete y corrige los índices. Los archivos del multijugador van firmados y no se tocan.

**Exportar lista de voces** guarda un CSV con todos los nombres. Un archivo `bet_at11_nobodymove.wav` reemplaza la voz `bet_at11_nobodymove`.

Falta leer las voces de la versión de Xbox 360. Si conoces su formato, abre un issue.

## Añadir o corregir un parche

Cada parche es un archivo de datos en [`parches/`](parches/), sin código. Cambia el JSON, sube su `version`, ejecuta `python3 tools/catalogo.py` y súbelo a `main`: a quien tenga el programa le sale el aviso y lo actualiza desde ahí mismo.

`npm test` pasa las pruebas con juegos simulados. `npm start` abre el programa.

## Licencias

Código MIT. Tipografía [Bricolage Grotesque](https://github.com/ateliertriay/bricolage) (OFL). RAR con [node-unrar-js](https://github.com/YuJianrong/node-unrar.js). Los emblemas son dibujos propios. Las marcas son de sus dueños; este proyecto no tiene relación con ellos.
