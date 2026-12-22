# Assassin's Creed Rogue (PC): pantalla ancha y sin límite de FPS

> En pruebas. La descarga todavía no está publicada.

- Imagen completa en 21:9, 32:9 y otras proporciones, sin barras ni deformación. También en los menús.
- Quita el límite de unos 64 FPS y activa VSync, así que va a la frecuencia de tu monitor.
- No modifica `ACC.exe`. Guarda lo que cambia y se puede quitar.

## Instalar

1. Cierra el juego.
2. Descarga `AC-Rogue-Panoramico.zip` de [la publicación](https://github.com/RFC12/Latinizalo/releases/tag/ac-rogue-v1.0) y descomprímelo.
3. Abre `Instalar.bat` y elige 1. Para dejarlo como estaba, elige 2.

Busca el juego en todas tus bibliotecas de Steam. Si no lo encuentra, te pide la carpeta. Necesita Windows 10 u 11 e internet durante la instalación. Los archivos no están firmados, así que Windows puede avisar.

## Si algo falla

- **Un menú se ve mal o el ratón no acierta:** en `plugins\AC.Rogue.PatchFix.ini` pon `WidescreenMenus=false`. El cambio se aplica con el juego abierto.
- **El juego se cierra:** quítalo con la opción 2 y abre un issue con `plugins\AC.Rogue.PatchFix.log`.
- **Ya tienes un `dinput8.dll` de otro mod:** el instalador se detiene para no pisarlo.

## De dónde sale

El trabajo es de [PatchFix](https://github.com/playday3008/PatchFix), de PlayDay (MIT). Aquí se compila su commit `215fef2` con [un cambio pequeño](menus-panoramicos.patch) que añade la opción `WidescreenMenus`; el autor los deja en 16:9 a propósito. La compilación es pública: [Actions](https://github.com/RFC12/Latinizalo/actions/workflows/ac-rogue.yml). Lo carga [Ultimate ASI Loader](https://github.com/ThirteenAG/Ultimate-ASI-Loader), de ThirteenAG (MIT), que se descarga de su propia publicación.

No incluye archivos del juego ni cambia nada de su protección.
