# Escribe mods.json con las huellas de los archivos publicados. Uso: python3 generar-mods.py <carpeta con los archivos>
import json,hashlib,sys,os
D=sys.argv[1]; ROGUE_ASI='805b30615d38486461cc2f7ecee873df91bafa099d2e1b6da4dcb200b226d87f'
def h(n):
  if n=='AC.Rogue.PatchFix.asi': return ROGUE_ASI
  return hashlib.sha256(open(os.path.join(D,n),'rb').read()).hexdigest()
def f(r,a=None,**k): a=a or os.path.basename(r); return dict(r=r,a=a,h=h(a),**k)
acr=dict(exe='ACC.exe',marca='DataPC_NorthAtlantic.forge'); W='Binaries/Win32/'; dmc=dict(exe=W+'DMC-DevilMayCry.exe'); P='parches-v1'
c64=lambda: f('dinput8.dll','dinput8-x64.dll',cargador=True); c32=lambda: f(W+'dinput8.dll','dinput8-x86.dll',cargador=True)
rini="Assassin's Creed Rogue/AssassinRogue.ini"; L=['br','de','du','en','fr','it','jp','ko','mx','pl','ru','sp','tw']
mods=[
 dict(id='acr-pantalla',version='1.0.0',juego=acr,publicacion=P,auto=True,
  nombre=['Pantalla ancha y completa','Ultrawide fullscreen','Tela ultrawide completa','Plein écran ultra-large','Schermo intero ultrawide'],
  texto=['Llena la pantalla en 21:9 y 32:9, también en los menús. Quita el límite de FPS del juego y usa la resolución y los hercios de tu monitor.','Fills 21:9 and 32:9 screens, menus included. Removes the game’s FPS cap and uses your monitor’s resolution and refresh rate.','Preenche telas 21:9 e 32:9, inclusive nos menus. Remove o limite de FPS do jogo e usa a resolução e os hertz do seu monitor.','Remplit les écrans 21:9 et 32:9, menus compris. Supprime la limite de FPS du jeu et utilise la définition et la fréquence de votre écran.','Riempie gli schermi 21:9 e 32:9, menu compresi. Toglie il limite di FPS del gioco e usa risoluzione e frequenza del monitor.'],
  archivos=[c64(),f('plugins/AC.Rogue.PatchFix.asi',antes=['340f48fc58e6ec33fe9f524cc90d1eff6ab48ba8e749265f68285fabc29fda79']),f('plugins/AC.Rogue.PatchFix.ini')],
  restos=['plugins/AC.Rogue.PatchFix.'+x for x in ('log','1.log','2.log','3.log','journal')],
  ajustes=[dict(en='documentos',r=rini,claves=dict(DisplayWidth='{ancho}',DisplayHeight='{alto}',RefreshRate='{hz}',BorderlessWindow='0'))]),
 dict(id='acr-texturas',version='1.0.0',juego=acr,publicacion=P,
  nombre=['Texturas nítidas','Sharp textures','Texturas nítidas','Textures nettes','Texture nitide'],
  texto=['Aplica filtrado 16x y muestra más detalle a distancia. No añade texturas nuevas: muestra las del juego con todo su detalle.','Forces 16x filtering and shows more detail in the distance. It adds no new textures: it shows the game’s own in full detail.','Aplica filtro 16x e mostra mais detalhe à distância. Não adiciona texturas: mostra as do jogo com todo o detalhe.','Applique un filtrage 16x et montre plus de détails au loin. N’ajoute aucune texture : montre celles du jeu en détail.','Applica il filtro 16x e mostra più dettagli in lontananza. Non aggiunge texture: mostra quelle del gioco in dettaglio.'],
  archivos=[c64(),f('plugins/AC-Rogue-Sharp-Textures.asi'),f('plugins/AC-Rogue-Sharp-Textures.ini')],restos=['plugins/AC-Rogue-Sharp-Textures.log']),
 dict(id='acr-puntero',version='1.0.0',juego=acr,publicacion=P,
  nombre=['Ratón preciso en los menús','Precise mouse in menus','Mouse preciso nos menus','Souris précise dans les menus','Mouse preciso nei menu'],
  texto=['La flecha sigue tu ratón al píxel, elige justo lo que señalas (también en 21:9) y ya no sale el puntero de Windows encima.','The arrow follows your mouse to the pixel, picks exactly what you point at (21:9 too) and the Windows pointer no longer shows on top.','A seta segue o mouse pixel a pixel, escolhe exatamente o que você aponta (também em 21:9) e o ponteiro do Windows não aparece mais por cima.','La flèche suit votre souris au pixel près, choisit ce que vous pointez (en 21:9 aussi) et le pointeur de Windows ne s’affiche plus par-dessus.','La freccia segue il mouse al pixel, sceglie ciò che indichi (anche in 21:9) e il puntatore di Windows non compare più sopra.'],
  archivos=[c64(),f('plugins/AC-Rogue-Menu-Pointer.asi'),f('plugins/AC-Rogue-Menu-Pointer.ini')],restos=['plugins/AC-Rogue-Menu-Pointer.log']),
 dict(id='acr-menu',version='1.1.0',juego=acr,publicacion=P,
  nombre=['HUD, menús y botones nuevos','New HUD, menus and buttons','HUD, menus e botões novos','Nouveau HUD, menus et boutons','Nuovi HUD, menu e pulsanti'],
  texto=['Minimapa como carta náutica con brújula, iconos a color, barra de vida roja, menús en rojo y negro y botones de DualSense, Xbox o PlayStation. Puedes poner tu propia imagen de fondo.','Minimap as a nautical chart with a compass, coloured icons, red health bar, red and black menus and DualSense, Xbox or PlayStation buttons. You can use your own background picture.','Minimapa como carta náutica com bússola, ícones coloridos, barra de vida vermelha, menus em vermelho e preto e botões de DualSense, Xbox ou PlayStation. Você pode usar sua própria imagem de fundo.','Mini-carte façon carte marine avec boussole, icônes en couleur, barre de vie rouge, menus rouge et noir et boutons DualSense, Xbox ou PlayStation. Vous pouvez mettre votre propre image de fond.','Minimappa come carta nautica con bussola, icone a colori, barra della vita rossa, menu rossi e neri e pulsanti DualSense, Xbox o PlayStation. Puoi usare la tua immagine di sfondo.'],
  archivos=[c64(),f('plugins/AC-Rogue-Menu-Background.asi'),f('plugins/AC-Rogue-Menu-Background.ini'),f('plugins/AC-Rogue-Menu-Background-Story.jpg')],restos=['plugins/AC-Rogue-Menu-Background.log']),
 dict(id='acr-intro',version='1.0.0',juego=acr,
  nombre=['Saltar la intro','Skip the intro','Pular a introdução','Passer l’intro','Salta l’intro'],
  texto=['Va directo al menú, sin logotipos ni avisos.','Goes straight to the menu, without logos or warnings.','Vai direto ao menu, sem logotipos nem avisos.','Va droit au menu, sans logos ni avertissements.','Va dritto al menu, senza loghi né avvisi.'],
  apagar=['videos/ubi_logo.bik','videos/abstergo_logo.bik','videos/acr_logo.bik']+['videos/%s/warning_disclaimer.bik'%x for x in L]),
 dict(id='dmc-idioma',version='1.0.0',juego=dmc,publicacion=P,choca=[W+'DmC-21x9-ES.asi'],
  nombre=['Idioma de Steam (sin japonés)','Steam language (no Japanese)','Idioma do Steam (sem japonês)','Langue de Steam (sans japonais)','Lingua di Steam (senza giapponese)'],
  texto=['El juego usa el idioma que elegiste en Steam: textos, voces y vídeos.','The game uses the language you chose in Steam: text, voices and movies.','O jogo usa o idioma escolhido no Steam: textos, vozes e vídeos.','Le jeu utilise la langue choisie dans Steam : textes, voix et vidéos.','Il gioco usa la lingua scelta in Steam: testi, voci e filmati.'],
  archivos=[c32(),f(W+'DmC-Steam-Language-Fix.asi'),f(W+'DmC-Steam-Language-Fix.ini')],restos=[W+'DmC-Steam-Language-Fix.log']),
 dict(id='dmc-pantalla',version='1.0.0',juego=dmc,publicacion=P,choca=[W+'DmC-21x9-ES.asi'],exigeAjustes=True,
  nombre=['Pantalla ancha: juego, vídeos y menús','Ultrawide: gameplay, movies and menus','Ultrawide: jogo, vídeos e menus','Ultra-large : jeu, vidéos et menus','Ultrawide: gioco, filmati e menu'],
  texto=['Llena la pantalla sin bordes, con la resolución de tu monitor. Incluye Any Aspect Ratio, de TLin-Y.','Fills the screen without borders at your monitor’s resolution. Includes Any Aspect Ratio by TLin-Y.','Preenche a tela sem bordas, na resolução do seu monitor. Inclui Any Aspect Ratio, de TLin-Y.','Remplit l’écran sans bordure, à la définition de votre moniteur. Inclut Any Aspect Ratio de TLin-Y.','Riempie lo schermo senza bordi, alla risoluzione del monitor. Include Any Aspect Ratio di TLin-Y.'],
  archivos=[c32(),f(W+'DMC-DevilMayCry_ARFix.asi'),f(W+'DMC-DevilMayCry_ARFix.ini'),f(W+'DmC-Ultrawide-Movies-Menus.asi'),f(W+'DmC-Ultrawide-Movies-Menus.ini')],restos=[W+'DMC-DevilMayCry_ARFix.log',W+'DmC-Ultrawide-Movies-Menus.log'],
  ajustes=[dict(en='juego',r=W+'DMC-DevilMayCry_ARFix.ini',claves=dict(Width='{ancho}',Height='{alto}',Borderless='true')),dict(en='documentos',r='My Games/UnrealEngine3/DevilGame/QlocConfig.ini',claves=dict(ResWidth='{ancho}',ResHeight='{alto}',Fullscreen='false'))]),
]
b=json.dumps(dict(mods=mods),ensure_ascii=False,indent=1).encode(); d=os.path.dirname(os.path.abspath(__file__)); open(d+'/mods.json','wb').write(b)
p=d+'/indice.json'; i=json.load(open(p)); n=hashlib.sha256(b).hexdigest()
if i.get('mods')!=n: i['mods']=n; i['revision']+=1
open(p,'w').write(json.dumps(i,ensure_ascii=False,indent=1)+'\n'); print(n,i['revision'])
