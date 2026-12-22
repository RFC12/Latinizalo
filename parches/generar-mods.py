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
  texto=['Llena la pantalla en 21:9 y 32:9, también en los menús. Quita el límite de FPS, activa VSync y usa la resolución y los hercios de tu monitor.','Fills 21:9 and 32:9 screens, menus included. Removes the FPS cap, turns VSync on and uses your monitor’s resolution and refresh rate.','Preenche telas 21:9 e 32:9, inclusive nos menus. Remove o limite de FPS, ativa o VSync e usa a resolução e os hertz do seu monitor.','Remplit les écrans 21:9 et 32:9, menus compris. Supprime la limite de FPS, active la VSync et utilise la définition et la fréquence de votre écran.','Riempie gli schermi 21:9 e 32:9, menu compresi. Toglie il limite di FPS, attiva il VSync e usa risoluzione e frequenza del monitor.'],
  archivos=[c64(),f('plugins/AC.Rogue.PatchFix.asi',antes=['340f48fc58e6ec33fe9f524cc90d1eff6ab48ba8e749265f68285fabc29fda79']),f('plugins/AC.Rogue.PatchFix.ini')],
  restos=['plugins/AC.Rogue.PatchFix.'+x for x in ('log','1.log','2.log','3.log','journal')],
  ajustes=[dict(en='documentos',r=rini,claves=dict(DisplayWidth='{ancho}',DisplayHeight='{alto}',RefreshRate='{hz}',BorderlessWindow='1',VSync='1'))]),
 dict(id='acr-texturas',version='1.0.0',juego=acr,publicacion=P,
  nombre=['Texturas nítidas y calidad alta','Sharp textures and high quality','Texturas nítidas e alta qualidade','Textures nettes et haute qualité','Texture nitide e alta qualità'],
  texto=['Sube texturas, reflejos, sombras y efectos, y aplica filtrado 16x. No añade texturas nuevas: muestra las del juego con todo su detalle.','Raises textures, reflections, shadows and effects, and forces 16x filtering. It adds no new textures: it shows the game’s own in full detail.','Aumenta texturas, reflexos, sombras e efeitos, com filtro 16x. Não adiciona texturas: mostra as do jogo com todo o detalhe.','Augmente textures, reflets, ombres et effets, avec un filtrage 16x. N’ajoute aucune texture : montre celles du jeu en détail.','Alza texture, riflessi, ombre ed effetti, con filtro 16x. Non aggiunge texture: mostra quelle del gioco in dettaglio.'],
  archivos=[c64(),f('plugins/AC-Rogue-Sharp-Textures.asi'),f('plugins/AC-Rogue-Sharp-Textures.ini')],restos=['plugins/AC-Rogue-Sharp-Textures.log'],
  ajustes=[dict(en='documentos',r=rini,claves=dict(TextureQuality='1',EnvironmentQuality='3',AnisotropicFiltering='3',ShadowQuality='2',ReflectionQuality='2',PostFX='1',UseGodRays='1',SSAO='1',UseVolumetricFog='1'))]),
 dict(id='acr-puntero',version='1.0.0',juego=acr,publicacion=P,
  nombre=['Ratón preciso en los menús','Precise mouse in menus','Mouse preciso nos menus','Souris précise dans les menus','Mouse preciso nei menu'],
  texto=['El juego pierde los movimientos lentos y selecciona al lado de la flecha. Esto lo corrige.','The game loses slow movements and selects next to the arrow. This corrects both.','O jogo perde movimentos lentos e seleciona ao lado da seta. Isto corrige.','Le jeu perd les mouvements lents et sélectionne à côté de la flèche. Ceci corrige les deux.','Il gioco perde i movimenti lenti e seleziona accanto alla freccia. Questo lo corregge.'],
  archivos=[c64(),f('plugins/AC-Rogue-Menu-Pointer.asi'),f('plugins/AC-Rogue-Menu-Pointer.ini')],restos=['plugins/AC-Rogue-Menu-Pointer.log']),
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
