'use strict';
/* Idiomas de la ventana. Cada linea: español | English | português | français | italiano. {x} es una parte que cambia. */
const IDIOMAS = [['es', 'Español'], ['en', 'English'], ['pt', 'Português'], ['fr', 'Français'], ['it', 'Italiano']];
const BANDERAS = {
  es: '<path fill="#fcd116" d="M0 0h60v20H0z"/><path fill="#003893" d="M0 20h60v10H0z"/><path fill="#ce1126" d="M0 30h60v10H0z"/>',
  en: '<path fill="#fff" d="M0 0h60v40H0z"/><path stroke="#b22234" stroke-width="3.08" d="M0 1.5h60M0 7.7h60M0 13.8h60M0 20h60M0 26.2h60M0 32.3h60M0 38.5h60"/><path fill="#3c3b6e" d="M0 0h26v21.5H0z"/><path stroke="#fff" stroke-width="2" stroke-dasharray="2 3" d="M3 4h21M5.500 9h18M3 14h21M5.500 18.500h18"/>',
  pt: '<path fill="#009b3a" d="M0 0h60v40H0z"/><path fill="#fedf00" d="M30 4.500 55 20 30 35.500 5 20z"/><circle cx="30" cy="20" r="8.500" fill="#002776"/><path d="M22 18.500q9-2 16 4.500" stroke="#fff" stroke-width="1.800" fill="none"/>',
  fr: '<path fill="#fff" d="M0 0h60v40H0z"/><path fill="#0055a4" d="M0 0h20v40H0z"/><path fill="#ef4135" d="M40 0h20v40H40z"/>',
  it: '<path fill="#fff" d="M0 0h60v40H0z"/><path fill="#009246" d="M0 0h20v40H0z"/><path fill="#ce2b37" d="M40 0h20v40H40z"/>',
};
function bandera(k) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 60 40'); s.setAttribute('class', 'bandera'); s.setAttribute('aria-hidden', 'true'); const d = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${BANDERAS[k] || BANDERAS.es}</svg>`, 'image/svg+xml'); s.append(...[...d.documentElement.childNodes].map((n) => document.importNode(n, true))); return s; }

const TEXTOS = `
Parches de juegos|Game patches|Patches de jogos|Patchs de jeux|Patch dei giochi
Parches de este juego|Patches for this game|Patches deste jogo|Patchs pour ce jeu|Patch per questo gioco
Instalado|Installed|Instalado|Installé|Installata
No instalado|Not installed|Não instalado|Non installé|Non installata
Le faltan archivos|Some files are missing|Faltam arquivos|Fichiers manquants|Mancano dei file
Hay una versión nueva|A new version is available|Há uma versão nova|Nouvelle version disponible|C’è una nuova versione
No es compatible con otro mod que tienes|Not compatible with another mod you have|Incompatível com outro mod que você tem|Incompatible avec un autre mod présent|Incompatibile con un altro mod presente
Instalar|Install|Instalar|Installer|Installa
Instalar todos|Install all|Instalar todos|Tout installer|Installa tutte
Actualizar|Update|Atualizar|Mettre à jour|Aggiorna
Desinstalar|Uninstall|Desinstalar|Désinstaller|Disinstalla
Volver a ajustar|Apply again|Ajustar de novo|Réappliquer|Applica di nuovo
Cambiaste algún ajuste en el juego.|You changed a setting in the game.|Você mudou algum ajuste no jogo.|Vous avez modifié un réglage dans le jeu.|Hai cambiato un’impostazione nel gioco.
Instalando el parche|Installing the patch|Instalando o patch|Installation du patch|Installazione della patch
Quitando el parche|Removing the patch|Removendo o patch|Suppression du patch|Rimozione della patch
Listo. Se activa al abrir el juego.|Done. It starts working when you open the game.|Pronto. Ativa ao abrir o jogo.|C’est fait. Actif au lancement du jeu.|Fatto. Si attiva all’apertura del gioco.
Parche quitado. El juego quedó como estaba.|Patch removed. The game is back to how it was.|Patch removido. O jogo voltou a ser como era.|Patch retiré. Le jeu est revenu à son état d’origine.|Patch rimossa. Il gioco è tornato com’era.
{n} de {m} instalados|{n} of {m} installed|{n} de {m} instalados|{n} installés sur {m}|{n} di {m} installate
Buscando…|Searching…|Procurando…|Recherche…|Ricerca…
Todavía no hay parches de este tipo para tus juegos. Los nuevos llegan solos.|There are no patches of this kind for your games yet. New ones arrive on their own.|Ainda não há patches deste tipo para seus jogos. Os novos chegam sozinhos.|Aucun patch de ce type pour vos jeux pour l’instant. Les nouveaux arrivent tout seuls.|Non ci sono ancora patch di questo tipo per i tuoi giochi. Le nuove arrivano da sole.
Ya hay un mod parecido en este juego. Quítalo antes de poner este.|A similar mod is already in this game. Remove it before installing this one.|Já existe um mod parecido neste jogo. Remova-o antes de instalar este.|Un mod similaire est déjà présent. Retirez-le avant d’installer celui-ci.|C’è già un mod simile in questo gioco. Toglilo prima di installare questa.
No pude descargar el parche. Revisa tu conexión.|The patch couldn’t be downloaded. Check your connection.|Não foi possível baixar o patch. Verifique sua conexão.|Impossible de télécharger le patch. Vérifiez votre connexion.|Impossibile scaricare la patch. Controlla la connessione.
La descarga no coincide con la publicación. No cambié nada.|The download doesn’t match the release. Nothing was changed.|O download não corresponde à publicação. Nada foi alterado.|Le téléchargement ne correspond pas à la publication. Rien n’a été modifié.|Il download non corrisponde alla pubblicazione. Nulla è stato modificato.
Abre el juego una vez para que cree sus ajustes.|Open the game once so it creates its settings.|Abra o jogo uma vez para criar os ajustes.|Ouvrez le jeu une fois pour qu’il crée ses réglages.|Apri il gioco una volta perché crei le impostazioni.
Agregar un juego|Add a game|Adicionar um jogo|Ajouter un jeu|Aggiungi un gioco
Idioma, tema y opciones|Language, theme and options|Idioma, tema e opções|Langue, thème et options|Lingua, tema e opzioni
Idioma|Language|Idioma|Langue|Lingua
Tema|Theme|Tema|Thème|Tema
Noche|Night|Noite|Nuit|Notte
Grafito|Graphite|Grafite|Graphite|Grafite
Selva|Jungle|Selva|Jungle|Giungla
Vino|Wine|Vinho|Vin|Vino
Claro|Light|Claro|Clair|Chiaro
Contraste|Contrast|Contraste|Contraste|Contrasto
Versión {v}|Version {v}|Versão {v}|Version {v}|Versione {v}
Configurar los juegos automáticamente|Set up games automatically|Configurar os jogos automaticamente|Configurer les jeux automatiquement|Configura i giochi automaticamente
Al instalar o actualizar un juego, activa el latino si ya viene escondido y repara los parches que tenías puestos, quita el suavizado del ratón en juegos de Unreal, ajusta DLSS 5 con los FPS que mide y pone la pantalla ancha si tu monitor la necesita. Si deshaces algo, no lo vuelve a poner.|When you install or update a game, it turns on Latin American Spanish if it’s hidden inside, repairs your patches, removes mouse smoothing in Unreal games, tunes DLSS 5 with the FPS it measures and adds ultrawide support if your monitor needs it. Anything you undo stays undone.|Ao instalar ou atualizar um jogo, ativa o espanhol latino se ele já vier escondido, repara seus patches, tira a suavização do mouse em jogos Unreal, ajusta o DLSS 5 com os FPS que mede e põe a tela ultrawide se o seu monitor precisar. O que você desfizer não volta.|Quand vous installez ou mettez à jour un jeu, il active l’espagnol latino s’il est caché, répare vos patchs, retire le lissage de la souris dans les jeux Unreal, règle DLSS 5 selon les FPS mesurés et active l’ultra-large si votre écran le demande. Ce que vous annulez n’est pas remis.|Quando installi o aggiorni un gioco, attiva lo spagnolo latino se è nascosto, ripara le patch, toglie l’attenuazione del mouse nei giochi Unreal, regola DLSS 5 con gli FPS che misura e attiva l’ultrawide se il monitor lo richiede. Ciò che annulli non torna.
Tu PC|Your PC|Seu PC|Votre PC|Il tuo PC
Gráfica|Graphics card|Placa de vídeo|Carte graphique|Scheda video
Pantalla|Screen|Tela|Écran|Schermo
Procesador|Processor|Processador|Processeur|Processore
Memoria|Memory|Memória|Mémoire|Memoria
Buscar juegos otra vez|Scan for games again|Procurar jogos de novo|Rechercher à nouveau les jeux|Cerca di nuovo i giochi
Buscar actualizaciones|Check for updates|Procurar atualizações|Rechercher des mises à jour|Cerca aggiornamenti
Tienes la última versión.|You have the latest version.|Você tem a versão mais recente.|Vous avez la dernière version.|Hai l’ultima versione.
{n} juegos encontrados.|{n} games found.|{n} jogos encontrados.|{n} jeux trouvés.|{n} giochi trovati.
Con parche de idioma|With a language patch|Com patch de idioma|Avec un patch de langue|Con patch della lingua
Tus otros juegos|Your other games|Seus outros jogos|Vos autres jeux|Gli altri tuoi giochi
Con latino, no instalados|Patchable, not installed|Com patch, não instalados|Avec patch, non installés|Con patch, non installati
Aquí aparecerán tus juegos.|Your games will appear here.|Seus jogos aparecerão aqui.|Vos jeux apparaîtront ici.|I tuoi giochi appariranno qui.
No lo encuentro en este PC|Not found on this PC|Não encontrado neste PC|Introuvable sur ce PC|Non trovato su questo PC
Descargándose|Downloading|Baixando|Téléchargement en cours|In download
Quedó a medias|Left unfinished|Ficou pela metade|Resté inachevé|Rimasto a metà
Hay que repararlo|Needs repair|Precisa de reparo|À réparer|Da riparare
Hay una versión nueva del parche|A new patch version is available|Há uma nova versão do patch|Une nouvelle version du patch existe|C’è una nuova versione della patch
En latino|In Latin American Spanish|Em espanhol latino|En espagnol latino|In spagnolo latino
Se elige en el juego|Chosen inside the game|Escolhido dentro do jogo|Se choisit dans le jeu|Si sceglie nel gioco
Sin aplicar|Not applied|Não aplicado|Non appliqué|Non applicata
Carpeta suelta|Leftover folder|Pasta solta|Dossier isolé|Cartella isolata
Agregado a mano|Added by hand|Adicionado à mão|Ajouté à la main|Aggiunto a mano
Parche experimental|Experimental patch|Patch experimental|Patch expérimental|Patch sperimentale
Steam no tiene registrada esta carpeta. Puede ser una copia antigua.|Steam doesn’t know this folder. It may be an old copy.|O Steam não reconhece esta pasta. Pode ser uma cópia antiga.|Steam ne connaît pas ce dossier. C’est peut-être une ancienne copie.|Steam non conosce questa cartella. Può essere una vecchia copia.
¿Dónde está el juego?|Where is the game?|Onde está o jogo?|Où est le jeu ?|Dov’è il gioco?
No aparece en tus bibliotecas. Si lo tienes en otro sitio, elige su carpeta.|It isn’t in your libraries. If it is somewhere else, choose its folder.|Não aparece nas suas bibliotecas. Se estiver em outro lugar, escolha a pasta.|Il n’est pas dans vos bibliothèques. S’il est ailleurs, choisissez son dossier.|Non è nelle tue librerie. Se si trova altrove, scegli la cartella.
Elegir carpeta del juego|Choose game folder|Escolher pasta do jogo|Choisir le dossier du jeu|Scegli la cartella del gioco
Cambiar carpeta del juego|Change game folder|Mudar pasta do jogo|Changer le dossier du jeu|Cambia cartella del gioco
Usar la detectada|Use the detected one|Usar a detectada|Utiliser celui détecté|Usa quella rilevata
Quitar de la lista|Remove from list|Remover da lista|Retirer de la liste|Togli dalla lista
Ver de dónde sale el método|See where the method comes from|Ver de onde vem o método|Voir la source de la méthode|Vedi da dove viene il metodo
Abrir juego|Play|Jogar|Jouer|Gioca
Abrir en latino|Play in Latin American Spanish|Jogar em espanhol latino|Jouer en espagnol latino|Gioca in spagnolo latino
Reparar|Repair|Reparar|Réparer|Ripara
Reparando|Repairing|Reparando|Réparation|Riparazione
Actualizar parche|Update patch|Atualizar patch|Mettre à jour le patch|Aggiorna patch
Actualizando|Updating|Atualizando|Mise à jour|Aggiornamento
Listo, el parche está al día.|Done, the patch is up to date.|Pronto, o patch está em dia.|Terminé, le patch est à jour.|Fatto, la patch è aggiornata.
Activar latino|Turn on Latin American Spanish|Ativar espanhol latino|Activer l’espagnol latino|Attiva spagnolo latino
Volver al original|Restore original|Voltar ao original|Revenir à l’original|Torna all’originale
Devolviendo los originales|Restoring the originals|Restaurando os originais|Restauration des originaux|Ripristino degli originali
Los archivos originales están de vuelta.|The original files are back.|Os arquivos originais voltaram.|Les fichiers originaux sont de retour.|I file originali sono tornati.
Poniendo el latino|Applying Latin American Spanish|Aplicando o espanhol latino|Application de l’espagnol latino|Applicazione dello spagnolo latino
Listo. El juego ya está en latino.|Done. The game is now in Latin American Spanish.|Pronto. O jogo já está em espanhol latino.|Terminé. Le jeu est en espagnol latino.|Fatto. Il gioco è in spagnolo latino.
{n} voces cambiadas.|{n} voice lines replaced.|{n} vozes trocadas.|{n} voix remplacées.|{n} voci sostituite.
No usé {n} archivos porque este juego no los tiene.|{n} files weren’t used because this game doesn’t have them.|{n} arquivos não foram usados porque este jogo não os tem.|{n} fichiers non utilisés, car ce jeu ne les a pas.|{n} file non usati perché questo gioco non li ha.
No cierres el programa ni abras el juego.|Don’t close the app or open the game.|Não feche o programa nem abra o jogo.|Ne fermez pas le programme et n’ouvrez pas le jeu.|Non chiudere il programma e non aprire il gioco.
Encontré otras voces en tu PC|Other voices found on your PC|Encontrei outras vozes no seu PC|D’autres voix trouvées sur votre PC|Trovate altre voci sul tuo PC
Tienes otra copia de este juego con {n} archivos de voz distintos ({s}).|You have another copy of this game with {n} different voice files ({s}).|Você tem outra cópia deste jogo com {n} arquivos de voz diferentes ({s}).|Vous avez une autre copie de ce jeu avec {n} fichiers de voix différents ({s}).|Hai un’altra copia di questo gioco con {n} file vocali diversi ({s}).
Úsala si esa copia es la que está en latino.|Use it if that copy is the one in Latin American Spanish.|Use-a se essa cópia estiver em espanhol latino.|Utilisez-la si c’est elle qui est en espagnol latino.|Usala se è quella in spagnolo latino.
Usar estas voces|Use these voices|Usar estas vozes|Utiliser ces voix|Usa queste voci
Elige tus voces|Choose your voices|Escolha suas vozes|Choisissez vos voix|Scegli le tue voci
Arrastra aquí la carpeta o el archivo. Sirven RAR en partes, ZIP y 7z. Si tiene contraseña, te la pediré.|Drag the folder or file here. Multi-part RAR, ZIP and 7z work. If it has a password, you’ll be asked for it.|Arraste a pasta ou o arquivo para cá. Servem RAR em partes, ZIP e 7z. Se tiver senha, ela será pedida.|Glissez ici le dossier ou le fichier. RAR en plusieurs parties, ZIP et 7z conviennent. S’il a un mot de passe, il sera demandé.|Trascina qui la cartella o il file. Vanno bene RAR in più parti, ZIP e 7z. Se c’è una password, verrà chiesta.
También reconoce juegos GOD y XEX de Xbox 360, sueltos o comprimidos.|It also recognizes Xbox 360 GOD and XEX games, loose or compressed.|Também reconhece jogos GOD e XEX do Xbox 360, soltos ou comprimidos.|Reconnaît aussi les jeux Xbox 360 GOD et XEX, seuls ou compressés.|Riconosce anche giochi Xbox 360 GOD e XEX, sciolti o compressi.
Arrastra aquí la carpeta con tus WAV o FLAC.|Drag the folder with your WAV or FLAC files here.|Arraste para cá a pasta com seus WAV ou FLAC.|Glissez ici le dossier avec vos WAV ou FLAC.|Trascina qui la cartella con i tuoi WAV o FLAC.
Elegir carpeta|Choose folder|Escolher pasta|Choisir un dossier|Scegli cartella
Elegir archivo|Choose file|Escolher arquivo|Choisir un fichier|Scegli file
Exportar lista de voces|Export voice list|Exportar lista de vozes|Exporter la liste des voix|Esporta elenco voci
Leyendo las voces del juego|Reading the game’s voices|Lendo as vozes do jogo|Lecture des voix du jeu|Lettura delle voci del gioco
{n} voces guardadas en {r}|{n} voices saved to {r}|{n} vozes salvas em {r}|{n} voix enregistrées dans {r}|{n} voci salvate in {r}
Todo listo|All set|Tudo pronto|Tout est prêt|Tutto pronto
Qué le falta|What’s missing|O que falta|Ce qui manque|Cosa manca
Juego instalado|Game installed|Jogo instalado|Jeu installé|Gioco installato
El juego se está descargando. Sigo solo cuando termine.|The game is downloading. This continues by itself when it finishes.|O jogo está sendo baixado. Continua sozinho quando terminar.|Le jeu se télécharge. La suite se fait seule à la fin.|Il gioco è in download. Continua da solo quando finisce.
Idioma de Steam: Español - España|Steam language: Spanish - Spain|Idioma do Steam: Espanhol - Espanha|Langue Steam : Espagnol - Espagne|Lingua di Steam: Spagnolo - Spagna
Falta cambiar el idioma en Steam a Español - España. Las voces latinas van encima de esas.|Set the language in Steam to Spanish - Spain. The Latin American voices go on top of those.|Falta mudar o idioma no Steam para Espanhol - Espanha. As vozes latinas vão por cima dessas.|Il reste à mettre la langue sur Espagnol - Espagne dans Steam. Les voix latino vont par-dessus.|Imposta la lingua su Spagnolo - Spagna in Steam. Le voci latine vanno sopra quelle.
Latino puesto|Latin American Spanish applied|Espanhol latino aplicado|Espagnol latino appliqué|Spagnolo latino applicato
Falta activar el latino.|Latin American Spanish isn’t turned on yet.|Falta ativar o espanhol latino.|L’espagnol latino n’est pas encore activé.|Lo spagnolo latino non è ancora attivo.
Faltan las voces latinas.|The Latin American voices are missing.|Faltam as vozes latinas.|Il manque les voix latino.|Mancano le voci latine.
Una actualización del juego cambió archivos. Falta repararlo.|A game update changed files. It needs repair.|Uma atualização do jogo mudou arquivos. Falta reparar.|Une mise à jour du jeu a changé des fichiers. Il faut réparer.|Un aggiornamento del gioco ha cambiato dei file. Va riparato.
Originales guardados: {n} archivos|Originals saved: {n} files|Originais guardados: {n} arquivos|Originaux gardés : {n} fichiers|Originali salvati: {n} file
Español de España, 21:9 y botones de DualSense|Spanish (Spain), 21:9 and DualSense buttons|Espanhol da Espanha, 21:9 e botões do DualSense|Espagnol d’Espagne, 21:9 et boutons DualSense|Spagnolo di Spagna, 21:9 e pulsanti DualSense
Está puesto. Para cambiarlo o quitarlo, abre ParcheDmC.exe.|It’s applied. To change or remove it, open ParcheDmC.exe.|Está aplicado. Para mudar ou remover, abra ParcheDmC.exe.|Il est appliqué. Pour le changer ou le retirer, ouvrez ParcheDmC.exe.|È applicata. Per cambiarla o toglierla, apri ParcheDmC.exe.
No está puesto. Tiene su propio instalador.|It isn’t applied. It has its own installer.|Não está aplicado. Tem seu próprio instalador.|Il n’est pas appliqué. Il a son propre installateur.|Non è applicata. Ha un proprio programma di installazione.
Ver el instalador|See the installer|Ver o instalador|Voir l’installateur|Vedi il programma
Descargar el instalador|Download the installer|Baixar o instalador|Télécharger l’installateur|Scarica il programma
Gráficos para tu PC|Graphics for your PC|Gráficos para o seu PC|Graphismes pour votre PC|Grafica per il tuo PC
Abre el juego una vez para que cree sus ajustes. Después podré adaptarlos.|Open the game once so it creates its settings. Then they can be adapted.|Abra o jogo uma vez para criar os ajustes. Depois será possível adaptá-los.|Ouvrez le jeu une fois pour qu’il crée ses réglages. Ils pourront ensuite être adaptés.|Apri il gioco una volta perché crei le impostazioni. Poi si potranno adattare.
Adapta resolución, límite de FPS y calidad a tu tarjeta gráfica y tu pantalla. Es un cálculo, no una prueba: si va lento, elige Más fluido.|Adapts resolution, FPS limit and quality to your graphics card and screen. It’s an estimate, not a test: if it runs slowly, choose Smoother.|Adapta resolução, limite de FPS e qualidade à sua placa e à sua tela. É um cálculo, não um teste: se ficar lento, escolha Mais fluido.|Adapte la résolution, la limite d’IPS et la qualité à votre carte et à votre écran. C’est un calcul, pas un test : si c’est lent, choisissez Plus fluide.|Adatta risoluzione, limite di FPS e qualità alla tua scheda e al tuo schermo. È un calcolo, non una prova: se è lento, scegli Più fluido.
Ajusta la calidad del juego a tu gráfica, tu procesador, tu memoria y tu pantalla. Es un cálculo, no una prueba: si va lento, elige Más fluido.|Matches the game’s quality to your graphics card, processor, memory and screen. It’s an estimate, not a test: if it runs slowly, choose Smoother.|Ajusta a qualidade do jogo à sua placa, ao processador, à memória e à tela. É um cálculo, não um teste: se ficar lento, escolha Mais fluido.|Adapte la qualité du jeu à votre carte graphique, votre processeur, votre mémoire et votre écran. C’est un calcul, pas un test : si c’est lent, choisissez Plus fluide.|Adatta la qualità del gioco a scheda grafica, processore, memoria e schermo. È un calcolo, non una prova: se va lento, scegli Più fluido.
FPS sin límite|Unlimited FPS|FPS sem limite|FPS sans limite|FPS senza limite
Apaga VSync. Responde más rápido, pero la imagen puede partirse si tu monitor no tiene G-SYNC o FreeSync.|Turns VSync off. It responds faster, but the image may tear if your monitor has no G-SYNC or FreeSync.|Desliga o VSync. Responde mais rápido, mas a imagem pode se partir se o monitor não tiver G-SYNC ou FreeSync.|Désactive la VSync. Plus réactif, mais l’image peut se déchirer si votre écran n’a pas G-SYNC ou FreeSync.|Disattiva il VSync. Risponde più in fretta, ma l’immagine può spezzarsi se il monitor non ha G-SYNC o FreeSync.
Más fluido|Smoother|Mais fluido|Plus fluide|Più fluido
Equilibrado|Balanced|Equilibrado|Équilibré|Bilanciato
Más calidad|Better quality|Mais qualidade|Plus de qualité|Più qualità
Como estaba|As it was|Como estava|Comme avant|Com’era
Ya estaba así.|It was already like this.|Já estava assim.|C’était déjà le cas.|Era già così.
Distancia de dibujado|View distance|Distância de visão|Distance d’affichage|Distanza visiva
Suavizado de bordes|Anti-aliasing|Suavização de bordas|Anticrénelage|Anti-aliasing
Sombras|Shadows|Sombras|Ombres|Ombre
Iluminación global|Global illumination|Iluminação global|Illumination globale|Illuminazione globale
Reflejos|Reflections|Reflexos|Reflets|Riflessi
Distancia de visión|View distance|Distância de visão|Distance de vue|Distanza visiva
Oclusión ambiental|Ambient occlusion|Oclusão ambiental|Occlusion ambiante|Occlusione ambientale
Océano|Ocean|Oceano|Océan|Oceano
Antialiasing|Anti-aliasing|Antialiasing|Anticrénelage|Antialiasing
VSync|VSync|VSync|VSync|VSync
Sí|On|Sim|Oui|Sì
No|Off|Não|Non|No
Efectos de imagen|Post-processing|Pós-processamento|Post-traitement|Post-elaborazione
Texturas|Textures|Texturas|Textures|Texture
Efectos|Effects|Efeitos|Effets|Effetti
Vegetación|Foliage|Vegetação|Végétation|Vegetazione
Materiales|Shading|Materiais|Matériaux|Materiali
Límite de FPS|FPS limit|Limite de FPS|Limite d’IPS|Limite di FPS
Ancho de pantalla|Screen width|Largura da tela|Largeur de l’écran|Larghezza schermo
Alto de pantalla|Screen height|Altura da tela|Hauteur de l’écran|Altezza schermo
Sin límite|No limit|Sem limite|Sans limite|Nessun limite
Bajo|Low|Baixo|Bas|Basso
Medio|Medium|Médio|Moyen|Medio
Alto|High|Alto|Élevé|Alto
Épico|Epic|Épico|Épique|Epico
Cinemático|Cinematic|Cinemático|Cinématique|Cinematico
DLSS 5|DLSS 5|DLSS 5|DLSS 5|DLSS 5
ReShade|ReShade|ReShade|ReShade|ReShade
Ratón|Mouse|Mouse|Souris|Mouse
Automático|Automatic|Automático|Automatique|Automatico
Ajustando el ratón|Adjusting the mouse|Ajustando o mouse|Réglage de la souris|Regolazione del mouse
Sin suavizado ni aceleración: la cámara sigue tu mano.|No smoothing or acceleration: the camera follows your hand.|Sem suavização nem aceleração: a câmera segue sua mão.|Ni lissage ni accélération : la caméra suit votre main.|Senza attenuazione né accelerazione: la telecamera segue la mano.
Este juego puede suavizar o acelerar el ratón, y la cámara parece flotar.|This game may smooth or accelerate the mouse, so the camera seems to float.|Este jogo pode suavizar ou acelerar o mouse, e a câmera parece flutuar.|Ce jeu peut lisser ou accélérer la souris : la caméra semble flotter.|Questo gioco può attenuare o accelerare il mouse e la telecamera sembra fluttuare.
Ratón directo|Direct mouse|Mouse direto|Souris directe|Mouse diretto
El ratón quedó como estaba.|The mouse is back to how it was.|O mouse voltou a ser como era.|La souris est revenue à son état d’origine.|Il mouse è tornato com’era.
Listo. Se aplica al abrir el juego. Algunos juegos lo ignoran.|Done. It applies when you open the game. Some games ignore it.|Pronto. Vale ao abrir o jogo. Alguns jogos ignoram.|C’est fait. Actif au lancement du jeu. Certains jeux l’ignorent.|Fatto. Si applica all’apertura del gioco. Alcuni giochi lo ignorano.
Juega unos minutos con DLSS 5 puesto y vuelve: el modo automático usa los FPS reales.|Play a few minutes with DLSS 5 on and come back: automatic mode uses your real FPS.|Jogue alguns minutos com o DLSS 5 ligado e volte: o modo automático usa os FPS reais.|Jouez quelques minutes avec DLSS 5 puis revenez : le mode automatique utilise vos FPS réels.|Gioca qualche minuto con DLSS 5 attivo e torna: la modalità automatica usa gli FPS reali.
Ibas a {n} FPS. Calculo unos {r}.|You had {n} FPS. I estimate about {r}.|Você estava a {n} FPS. Calculo uns {r}.|Vous étiez à {n} FPS. J’estime environ {r}.|Eri a {n} FPS. Ne stimo circa {r}.
Aun así irá justo. Para más fluidez, quita DLSS 5 en este juego.|It will still be tight. For smoother play, remove DLSS 5 in this game.|Ainda vai ficar no limite. Para mais fluidez, remova o DLSS 5 neste jogo.|Ce sera encore juste. Pour plus de fluidité, retirez DLSS 5 dans ce jeu.|Sarà comunque al limite. Per più fluidità, togli DLSS 5 in questo gioco.
Tiene la versión {n}. No la cambio porque DLSS 5 puede fallar con la {r}.|It has version {n}. I’m not changing it because DLSS 5 may fail with {r}.|Tem a versão {n}. Não a troco porque o DLSS 5 pode falhar com a {r}.|Version {n} installée. Je ne la change pas : DLSS 5 peut échouer avec la {r}.|Ha la versione {n}. Non la cambio perché DLSS 5 può non funzionare con la {r}.
Con DLSS 5 puesto no cambio ReShade: el juego puede quedarse colgado al abrir.|I don’t change ReShade while DLSS 5 is installed: the game may freeze on launch.|Com o DLSS 5 instalado não troco o ReShade: o jogo pode travar ao abrir.|Je ne change pas ReShade quand DLSS 5 est installé : le jeu peut se bloquer au lancement.|Con DLSS 5 installato non cambio ReShade: il gioco può bloccarsi all’avvio.
Tiene la versión {n}. Ya salió la {r}.|It has version {n}. Version {r} is out.|Tem a versão {n}. Já saiu a {r}.|Version {n} installée. La {r} est sortie.|Ha la versione {n}. È uscita la {r}.
Tiene la última versión ({n}).|It has the latest version ({n}).|Tem a última versão ({n}).|Dernière version installée ({n}).|Ha l’ultima versione ({n}).
Tiene la versión {n}.|It has version {n}.|Tem a versão {n}.|Version {n} installée.|Ha la versione {n}.
Actualizar ReShade|Update ReShade|Atualizar o ReShade|Mettre à jour ReShade|Aggiorna ReShade
Actualizando ReShade|Updating ReShade|Atualizando o ReShade|Mise à jour de ReShade|Aggiornamento di ReShade
ReShade {n} está puesto. Tus ajustes siguen igual.|ReShade {n} is installed. Your settings are unchanged.|ReShade {n} instalado. Seus ajustes continuam iguais.|ReShade {n} est installé. Vos réglages n’ont pas changé.|ReShade {n} è installato. Le tue impostazioni sono invariate.
Volver a la anterior|Go back to the previous one|Voltar à anterior|Revenir à la précédente|Torna alla precedente
Volví a ReShade {n}.|Back to ReShade {n}.|Voltei ao ReShade {n}.|Retour à ReShade {n}.|Tornato a ReShade {n}.
ReShade {n} está puesto|ReShade {n} is installed|ReShade {n} instalado|ReShade {n} est installé|ReShade {n} è installato
Hay ReShade {n}|ReShade {n} is available|Há ReShade {n}|ReShade {n} est disponible|È disponibile ReShade {n}
Actualizar ReShade automáticamente|Update ReShade automatically|Atualizar o ReShade automaticamente|Mettre à jour ReShade automatiquement|Aggiorna ReShade automaticamente
En los juegos donde ya lo tienes. Se descarga de reshade.me y guarda la versión anterior.|In games that already have it. It’s downloaded from reshade.me and the previous version is kept.|Nos jogos que já o têm. É baixado de reshade.me e a versão anterior fica guardada.|Dans les jeux qui l’ont déjà. Téléchargé depuis reshade.me ; la version précédente est gardée.|Nei giochi che lo hanno già. Si scarica da reshade.me e la versione precedente resta salvata.
DLSS 5 no recibe la profundidad de la escena y la imagen puede verse rara.|DLSS 5 isn’t getting the scene’s depth, so the image may look odd.|O DLSS 5 não recebe a profundidade da cena e a imagem pode ficar estranha.|DLSS 5 ne reçoit pas la profondeur de la scène : l’image peut paraître étrange.|DLSS 5 non riceve la profondità della scena: l’immagine può apparire strana.
Arreglar la profundidad|Fix the depth|Corrigir a profundidade|Corriger la profondeur|Correggi la profondità
Listo. Abre el juego otra vez y juega un minuto para comprobarlo.|Done. Open the game again and play for a minute to check it.|Pronto. Abra o jogo de novo e jogue um minuto para conferir.|C’est fait. Relancez le jeu et jouez une minute pour vérifier.|Fatto. Riapri il gioco e gioca un minuto per verificare.
El arreglo ya estaba puesto. Este juego necesita ajustarlo a mano en ReShade.|The fix was already in place. This game needs manual setup in ReShade.|A correção já estava aplicada. Este jogo precisa de ajuste manual no ReShade.|La correction était déjà en place. Ce jeu demande un réglage manuel dans ReShade.|La correzione c’era già. Questo gioco richiede una regolazione manuale in ReShade.
No pude consultar la versión de ReShade.|Couldn’t check the ReShade version.|Não consegui consultar a versão do ReShade.|Impossible de vérifier la version de ReShade.|Impossibile controllare la versione di ReShade.
El instalador de ReShade está dañado.|The ReShade installer is damaged.|O instalador do ReShade está danificado.|L’installateur de ReShade est endommagé.|Il programma di installazione di ReShade è danneggiato.
La descarga de ReShade no lleva la firma de su autor. No la usé.|The ReShade download isn’t signed by its author. I didn’t use it.|O download do ReShade não tem a assinatura do autor. Não o usei.|Le téléchargement de ReShade n’est pas signé par son auteur. Je ne l’ai pas utilisé.|Il download di ReShade non è firmato dall’autore. Non l’ho usato.
Cierra el juego para actualizar ReShade.|Close the game to update ReShade.|Feche o jogo para atualizar o ReShade.|Fermez le jeu pour mettre à jour ReShade.|Chiudi il gioco per aggiornare ReShade.
Cierra el juego para cambiar ReShade.|Close the game to change ReShade.|Feche o jogo para trocar o ReShade.|Fermez le jeu pour changer ReShade.|Chiudi il gioco per cambiare ReShade.
DLSS 5 puesto|DLSS 5 installed|DLSS 5 instalado|DLSS 5 installé|DLSS 5 installato
El mod está puesto en este juego.|The mod is installed in this game.|O mod está instalado neste jogo.|Le mod est installé dans ce jeu.|La mod è installata in questo gioco.
DLSS 5 quitado|DLSS 5 removed|DLSS 5 removido|DLSS 5 retiré|DLSS 5 rimosso
Lo tienes guardado. Puedes volver a ponerlo cuando quieras.|It’s saved. You can put it back whenever you like.|Está guardado. Você pode colocá-lo de volta quando quiser.|Il est gardé. Vous pouvez le remettre quand vous voulez.|È salvato. Puoi rimetterlo quando vuoi.
Restos de DLSS 5|DLSS 5 leftovers|Restos do DLSS 5|Restes de DLSS 5|Residui di DLSS 5
El mod ya no está, pero dejó archivos sueltos.|The mod is gone, but it left files behind.|O mod já não está, mas deixou arquivos soltos.|Le mod n’est plus là, mais il a laissé des fichiers.|La mod non c’è più, ma ha lasciato dei file.
DLSS 5 incluido en el juego|DLSS 5 built into the game|DLSS 5 incluído no jogo|DLSS 5 intégré au jeu|DLSS 5 incluso nel gioco
Lo trae el propio juego. Se activa en sus opciones de vídeo.|The game itself includes it. Turn it on in its video options.|O próprio jogo traz. Ative nas opções de vídeo.|Le jeu l’inclut. Activez-le dans ses options vidéo.|È incluso nel gioco. Si attiva nelle opzioni video.
Sin DLSS 5|No DLSS 5|Sem DLSS 5|Sans DLSS 5|Senza DLSS 5
Este juego no lo tiene puesto.|It isn’t installed in this game.|Não está instalado neste jogo.|Il n’est pas installé dans ce jeu.|Non è installato in questo gioco.
El juego trae DLSS normal, que no se toca.|The game includes regular DLSS, which isn’t touched.|O jogo traz o DLSS normal, que não é alterado.|Le jeu inclut le DLSS normal, qui n’est pas touché.|Il gioco include il DLSS normale, che non viene toccato.
Usa {x}: con el mod te pueden bloquear la cuenta.|It uses {x}: the mod could get your account banned.|Usa {x}: com o mod, sua conta pode ser banida.|Il utilise {x} : avec le mod, votre compte peut être banni.|Usa {x}: con la mod il tuo account può essere bannato.
Rendimiento de DLSS 5|DLSS 5 performance|Desempenho do DLSS 5|Performances de DLSS 5|Prestazioni di DLSS 5
Calidad|Quality|Qualidade|Qualité|Qualità
Rendimiento|Performance|Desempenho|Performance|Prestazioni
Quitar DLSS 5|Remove DLSS 5|Remover DLSS 5|Retirer DLSS 5|Togli DLSS 5
Volver a poner DLSS 5|Put DLSS 5 back|Colocar DLSS 5 de volta|Remettre DLSS 5|Rimetti DLSS 5
Limpiar restos|Clean leftovers|Limpar restos|Nettoyer les restes|Pulisci i residui
Instalar con DLSS 5 Swapper|Install with DLSS 5 Swapper|Instalar com DLSS 5 Swapper|Installer avec DLSS 5 Swapper|Installa con DLSS 5 Swapper
DLSS 5 quitado. Lo guardé por si quieres volver a ponerlo.|DLSS 5 removed. It’s saved in case you want it back.|DLSS 5 removido. Está guardado caso queira de volta.|DLSS 5 retiré. Il est gardé si vous voulez le remettre.|DLSS 5 rimosso. È salvato se vuoi rimetterlo.
DLSS 5 está puesto otra vez.|DLSS 5 is back.|O DLSS 5 está de volta.|DLSS 5 est de nouveau installé.|DLSS 5 è di nuovo installato.
Restos eliminados.|Leftovers removed.|Restos removidos.|Restes supprimés.|Residui eliminati.
Ajustando DLSS 5|Adjusting DLSS 5|Ajustando o DLSS 5|Réglage de DLSS 5|Regolazione di DLSS 5
Poniendo DLSS 5|Installing DLSS 5|Instalando o DLSS 5|Installation de DLSS 5|Installazione di DLSS 5
Quitando DLSS 5|Removing DLSS 5|Removendo o DLSS 5|Retrait de DLSS 5|Rimozione di DLSS 5
Ajuste guardado.|Setting saved.|Ajuste salvo.|Réglage enregistré.|Impostazione salvata.
DLSS 5 trabaja al {n} % de la resolución.|DLSS 5 works at {n}% of the resolution.|O DLSS 5 trabalha a {n}% da resolução.|DLSS 5 travaille à {n} % de la résolution.|DLSS 5 lavora al {n}% della risoluzione.
ReShade en modo rendimiento.|ReShade in performance mode.|ReShade em modo desempenho.|ReShade en mode performance.|ReShade in modalità prestazioni.
DLSS 5 actúa antes del escalado, con una pasada.|DLSS 5 runs before upscaling, in one pass.|O DLSS 5 atua antes do upscaling, em uma passada.|DLSS 5 agit avant la mise à l’échelle, en une passe.|DLSS 5 agisce prima dell’upscaling, in un passaggio.
{n} efectos extra apagados.|{n} extra effects turned off.|{n} efeitos extras desligados.|{n} effets en plus désactivés.|{n} effetti extra disattivati.
Ajustes originales.|Original settings restored.|Ajustes originais.|Réglages d’origine.|Impostazioni originali.
Revisando la carpeta del juego…|Checking the game folder…|Verificando a pasta do jogo…|Vérification du dossier du jeu…|Controllo della cartella del gioco…
Esto es de Xbox 360|This is from Xbox 360|Isto é do Xbox 360|Ceci vient de la Xbox 360|Questo è per Xbox 360
Juego en formato GOD|Game in GOD format|Jogo em formato GOD|Jeu au format GOD|Gioco in formato GOD
Juego en formato XEX|Game in XEX format|Jogo em formato XEX|Jeu au format XEX|Gioco in formato XEX
Juego de la Xbox original|Original Xbox game|Jogo do Xbox original|Jeu de la première Xbox|Gioco della prima Xbox
Juego Arcade|Arcade game|Jogo Arcade|Jeu Arcade|Gioco Arcade
DLC|DLC|DLC|DLC|DLC
Actualización del juego|Game update|Atualização do jogo|Mise à jour du jeu|Aggiornamento del gioco
Le faltan partes.|Parts are missing.|Faltam partes.|Il manque des parties.|Mancano delle parti.
Es otro juego, no el que tienes abierto aquí.|It’s a different game, not the one open here.|É outro jogo, não o que está aberto aqui.|C’est un autre jeu, pas celui ouvert ici.|È un altro gioco, non quello aperto qui.
Es el juego correcto, pero sus voces todavía no se pueden pasar a PC: usan otro formato de audio. No cambié nada.|It’s the right game, but its voices can’t be moved to PC yet: they use another audio format. Nothing was changed.|É o jogo certo, mas suas vozes ainda não podem passar para PC: usam outro formato de áudio. Nada foi alterado.|C’est le bon jeu, mais ses voix ne peuvent pas encore passer sur PC : le format audio est différent. Rien n’a été changé.|È il gioco giusto, ma le sue voci non si possono ancora portare su PC: usano un altro formato audio. Nulla è stato cambiato.
Sus voces todavía no se pueden pasar a PC: usan otro formato de audio. No cambié nada.|Its voices can’t be moved to PC yet: they use another audio format. Nothing was changed.|Suas vozes ainda não podem passar para PC: usam outro formato de áudio. Nada foi alterado.|Ses voix ne peuvent pas encore passer sur PC : le format audio est différent. Rien n’a été changé.|Le sue voci non si possono ancora portare su PC: usano un altro formato audio. Nulla è stato cambiato.
Problemas al abrirlo|Problems opening it|Problemas ao abrir|Problèmes au lancement|Problemi all’avvio
Abrir propiedades en Steam|Open properties in Steam|Abrir propriedades no Steam|Ouvrir les propriétés dans Steam|Apri le proprietà in Steam
Steam no reconoce la licencia de este juego en tu cuenta|Steam doesn’t recognize this game’s license on your account|O Steam não reconhece a licença deste jogo na sua conta|Steam ne reconnaît pas la licence de ce jeu sur votre compte|Steam non riconosce la licenza di questo gioco sul tuo account
Steam rechaza el permiso cada vez que lo abres («Access Denied»). Por eso tampoco puede sincronizar la nube. Inicia sesión con la cuenta que lo compró o añádelo a esta. Latinízalo no modifica la protección del juego.|Steam denies permission each time you open it (“Access Denied”). That’s also why it can’t sync the cloud. Sign in with the account that bought it or add it to this one. Latinízalo doesn’t alter the game’s protection.|O Steam nega a permissão toda vez que você abre (“Access Denied”). Por isso também não sincroniza a nuvem. Entre com a conta que o comprou ou adicione-o a esta. O Latinízalo não altera a proteção do jogo.|Steam refuse l’autorisation à chaque lancement (« Access Denied »). C’est aussi pourquoi le cloud ne se synchronise pas. Connectez-vous avec le compte acheteur ou ajoutez-le à celui-ci. Latinízalo ne modifie pas la protection du jeu.|Steam nega il permesso a ogni avvio («Access Denied»). Per questo non sincronizza nemmeno il cloud. Accedi con l’account che l’ha comprato o aggiungilo a questo. Latinízalo non modifica la protezione del gioco.
Se queda sincronizando la nube|Stuck syncing the cloud|Fica preso sincronizando a nuvem|Bloqué sur la synchronisation du cloud|Bloccato sulla sincronizzazione cloud
En Steam: clic derecho en el juego › Propiedades › General, y apaga «Steam Cloud» para este juego. Haz antes una copia de tus partidas.|In Steam: right-click the game › Properties › General, and turn off “Steam Cloud” for this game. Back up your saves first.|No Steam: clique direito no jogo › Propriedades › Geral e desligue a “Nuvem Steam” para este jogo. Antes, faça uma cópia dos saves.|Dans Steam : clic droit sur le jeu › Propriétés › Général, puis désactivez « Steam Cloud » pour ce jeu. Sauvegardez d’abord vos parties.|In Steam: clic destro sul gioco › Proprietà › Generali e disattiva «Steam Cloud» per questo gioco. Prima fai una copia dei salvataggi.
El juego se cerró solo la última vez (código {n})|The game closed by itself last time (code {n})|O jogo fechou sozinho da última vez (código {n})|Le jeu s’est fermé seul la dernière fois (code {n})|L’ultima volta il gioco si è chiuso da solo (codice {n})
Prueba en Steam: Propiedades › Archivos instalados › Verificar integridad. Después vuelve a aplicar el parche.|Try in Steam: Properties › Installed Files › Verify integrity. Then apply the patch again.|Tente no Steam: Propriedades › Arquivos instalados › Verificar integridade. Depois aplique o patch de novo.|Essayez dans Steam : Propriétés › Fichiers installés › Vérifier l’intégrité. Puis réappliquez le patch.|Prova in Steam: Proprietà › File installati › Verifica integrità. Poi riapplica la patch.
Este archivo tiene contraseña|This file has a password|Este arquivo tem senha|Ce fichier a un mot de passe|Questo file ha una password
Escribe la contraseña para abrirlo. No se guarda.|Type the password to open it. It isn’t saved.|Digite a senha para abrir. Ela não é salva.|Saisissez le mot de passe pour l’ouvrir. Il n’est pas enregistré.|Scrivi la password per aprirlo. Non viene salvata.
Esa contraseña no es correcta. Inténtalo otra vez.|That password is wrong. Try again.|Essa senha está errada. Tente de novo.|Ce mot de passe est incorrect. Réessayez.|La password è sbagliata. Riprova.
Contraseña|Password|Senha|Mot de passe|Password
Continuar|Continue|Continuar|Continuer|Continua
Cancelar|Cancel|Cancelar|Annuler|Annulla
Cerrar|Close|Fechar|Fermer|Chiudi
Ver juego|See game|Ver jogo|Voir le jeu|Vedi gioco
Juego nuevo|New game|Jogo novo|Nouveau jeu|Nuovo gioco
Juego nuevo con latino disponible|New game with a patch available|Jogo novo com patch disponível|Nouveau jeu avec patch disponible|Nuovo gioco con patch disponibile
Configurado automáticamente|Set up automatically|Configurado automaticamente|Configuré automatiquement|Configurato automaticamente
Juego agregado.|Game added.|Jogo adicionado.|Jeu ajouté.|Gioco aggiunto.
Ese juego ya estaba en la lista.|That game was already on the list.|Esse jogo já estava na lista.|Ce jeu était déjà dans la liste.|Quel gioco era già nella lista.
Hay parches nuevos|New patches available|Há patches novos|Nouveaux patchs disponibles|Ci sono nuove patch
Latinízalo {v} está disponible|Latinízalo {v} is available|Latinízalo {v} está disponível|Latinízalo {v} est disponible|Latinízalo {v} è disponibile
Se descarga aquí mismo y el programa se vuelve a abrir.|It downloads right here and the app reopens.|É baixado aqui mesmo e o programa reabre.|Le téléchargement se fait ici et le programme se relance.|Si scarica qui e il programma si riapre.
Actualización disponible|Update available|Atualização disponível|Mise à jour disponible|Aggiornamento disponibile
Actualizar ahora|Update now|Atualizar agora|Mettre à jour|Aggiorna ora
Después|Later|Depois|Plus tard|Dopo
Actualizando Latinízalo|Updating Latinízalo|Atualizando o Latinízalo|Mise à jour de Latinízalo|Aggiornamento di Latinízalo
Actualizando parches|Updating patches|Atualizando patches|Mise à jour des patchs|Aggiornamento delle patch
Parches al día.|Patches are up to date.|Patches em dia.|Patchs à jour.|Patch aggiornate.
Extrayendo|Extracting|Extraindo|Extraction|Estrazione
Copiando|Copying|Copiando|Copie|Copia
Preparando voces|Preparing voices|Preparando vozes|Préparation des voix|Preparazione delle voci
Descargando Latinízalo|Downloading Latinízalo|Baixando o Latinízalo|Téléchargement de Latinízalo|Download di Latinízalo
Windows no deja cambiar los archivos. Cierra el juego y vuelve a intentarlo.|Windows won’t allow changing the files. Close the game and try again.|O Windows não deixa mudar os arquivos. Feche o jogo e tente de novo.|Windows refuse de modifier les fichiers. Fermez le jeu et réessayez.|Windows non permette di cambiare i file. Chiudi il gioco e riprova.
Windows no deja mover los archivos. Cierra el juego y vuelve a intentarlo.|Windows won’t allow moving the files. Close the game and try again.|O Windows não deixa mover os arquivos. Feche o jogo e tente de novo.|Windows refuse de déplacer les fichiers. Fermez le jeu et réessayez.|Windows non permette di spostare i file. Chiudi il gioco e riprova.
El archivo de ajustes está protegido. Cierra el juego y vuelve a intentarlo.|The settings file is protected. Close the game and try again.|O arquivo de ajustes está protegido. Feche o jogo e tente de novo.|Le fichier de réglages est protégé. Fermez le jeu et réessayez.|Il file delle impostazioni è protetto. Chiudi il gioco e riprova.
No queda espacio en el disco del juego.|The game’s drive is full.|Não há espaço no disco do jogo.|Le disque du jeu est plein.|Il disco del gioco è pieno.
Faltan {s} libres en el disco del juego.|The game’s drive needs {s} more free space.|Faltam {s} livres no disco do jogo.|Il manque {s} libres sur le disque du jeu.|Mancano {s} liberi sul disco del gioco.
Ahí no hay voces de {x} para PC.|There are no PC voices for {x} there.|Aí não há vozes de {x} para PC.|Il n’y a pas de voix PC de {x} ici.|Lì non ci sono voci di {x} per PC.
Es {t} de Xbox 360. Lo reconozco, pero todavía no puedo convertir sus voces a PC, así que no extraje nada.|This is an Xbox 360 game. It’s recognized, but its voices can’t be converted to PC yet, so nothing was extracted.|É um jogo de Xbox 360. Foi reconhecido, mas suas vozes ainda não podem ser convertidas para PC, então nada foi extraído.|C’est un jeu Xbox 360. Il est reconnu, mais ses voix ne peuvent pas encore être converties pour PC ; rien n’a été extrait.|È un gioco Xbox 360. È riconosciuto, ma le sue voci non si possono ancora convertire per PC, quindi non è stato estratto nulla.
Es {t} de Xbox 360{x}. Lo reconozco, pero todavía no puedo convertir sus voces a PC, así que no extraje nada.|This is an Xbox 360 game. It’s recognized, but its voices can’t be converted to PC yet, so nothing was extracted.|É um jogo de Xbox 360. Foi reconhecido, mas suas vozes ainda não podem ser convertidas para PC, então nada foi extraído.|C’est un jeu Xbox 360. Il est reconnu, mais ses voix ne peuvent pas encore être converties pour PC ; rien n’a été extrait.|È un gioco Xbox 360. È riconosciuto, ma le sue voci non si possono ancora convertire per PC, quindi non è stato estratto nulla.
Al GOD de ese archivo le faltan partes (DataNNNN).|The GOD in that file is missing parts (DataNNNN).|Faltam partes no GOD desse arquivo (DataNNNN).|Il manque des parties au GOD de ce fichier (DataNNNN).|Al GOD di quel file mancano delle parti (DataNNNN).
{f} no es de la versión de PC (o está dañado). Las voces de Xbox 360 no se pueden copiar tal cual.|{f} isn’t from the PC version (or is damaged). Xbox 360 voices can’t be copied as they are.|{f} não é da versão de PC (ou está danificado). As vozes do Xbox 360 não podem ser copiadas assim.|{f} ne vient pas de la version PC (ou est abîmé). Les voix Xbox 360 ne se copient pas telles quelles.|{f} non è della versione PC (o è danneggiato). Le voci Xbox 360 non si possono copiare così.
Pon {x} en Español - España en Steam, espera la descarga y vuelve a intentarlo.|Set {x} to Spanish - Spain in Steam, wait for the download and try again.|Coloque {x} em Espanhol - Espanha no Steam, espere o download e tente de novo.|Mettez {x} en Espagnol - Espagne dans Steam, attendez le téléchargement et réessayez.|Imposta {x} su Spagnolo - Spagna in Steam, attendi il download e riprova.
Ningún archivo tiene el nombre de una voz del juego. Exporta la lista de voces para ver los nombres.|No file is named after a voice in the game. Export the voice list to see the names.|Nenhum arquivo tem o nome de uma voz do jogo. Exporte a lista de vozes para ver os nomes.|Aucun fichier ne porte le nom d’une voix du jeu. Exportez la liste des voix pour voir les noms.|Nessun file ha il nome di una voce del gioco. Esporta l’elenco per vedere i nomi.
No encontré los ajustes de idioma. Abre el juego una vez y vuelve a intentarlo.|The language settings weren’t found. Open the game once and try again.|Os ajustes de idioma não foram encontrados. Abra o jogo uma vez e tente de novo.|Réglages de langue introuvables. Ouvrez le jeu une fois et réessayez.|Impostazioni della lingua non trovate. Apri il gioco una volta e riprova.
Para actualizarlo necesito otra vez las voces: elige de dónde salen.|Updating needs the voices again: choose where they come from.|Para atualizar, as vozes são necessárias de novo: escolha de onde vêm.|Pour la mise à jour, il faut à nouveau les voix : choisissez leur source.|Per aggiornare servono di nuovo le voci: scegli da dove vengono.
Falta la primera parte del RAR (part1). Pon todas las partes en la misma carpeta.|The first RAR part (part1) is missing. Put all parts in the same folder.|Falta a primeira parte do RAR (part1). Coloque todas as partes na mesma pasta.|Il manque la première partie du RAR (part1). Mettez toutes les parties dans le même dossier.|Manca la prima parte del RAR (part1). Metti tutte le parti nella stessa cartella.
Falta una de las partes del archivo (todas deben estar en la misma carpeta).|One part of the file is missing (all must be in the same folder).|Falta uma das partes do arquivo (todas devem estar na mesma pasta).|Il manque une partie du fichier (toutes doivent être dans le même dossier).|Manca una parte del file (devono essere tutte nella stessa cartella).
El archivo está dañado o incompleto (¿terminó la descarga?).|The file is damaged or incomplete (did the download finish?).|O arquivo está danificado ou incompleto (o download terminou?).|Le fichier est abîmé ou incomplet (le téléchargement est-il fini ?).|Il file è danneggiato o incompleto (il download è finito?).
Ese ZIP o 7z tiene contraseña: extráelo tú y elige la carpeta.|That ZIP or 7z has a password: extract it yourself and choose the folder.|Esse ZIP ou 7z tem senha: extraia você e escolha a pasta.|Ce ZIP ou 7z a un mot de passe : extrayez-le vous-même et choisissez le dossier.|Quel ZIP o 7z ha una password: estrailo tu e scegli la cartella.
Elige una carpeta, un RAR, ZIP o 7z, un GOD o un default.xex.|Choose a folder, a RAR, ZIP or 7z, a GOD or a default.xex.|Escolha uma pasta, um RAR, ZIP ou 7z, um GOD ou um default.xex.|Choisissez un dossier, un RAR, ZIP ou 7z, un GOD ou un default.xex.|Scegli una cartella, un RAR, ZIP o 7z, un GOD o un default.xex.
Esa no parece la carpeta de {x}. Elige la que contiene «{y}».|That doesn’t look like the {x} folder. Choose the one that contains “{y}”.|Essa não parece a pasta de {x}. Escolha a que contém “{y}”.|Cela ne ressemble pas au dossier de {x}. Choisissez celui qui contient « {y} ».|Non sembra la cartella di {x}. Scegli quella che contiene «{y}».
No sé cómo abrir este juego. Agrégalo a mano eligiendo su .exe.|This game can’t be opened from here. Add it by hand by choosing its .exe.|Não dá para abrir este jogo daqui. Adicione à mão escolhendo o .exe.|Impossible d’ouvrir ce jeu d’ici. Ajoutez-le à la main en choisissant son .exe.|Impossibile aprire questo gioco da qui. Aggiungilo a mano scegliendo il suo .exe.
Windows no pudo abrir el juego.|Windows couldn’t open the game.|O Windows não conseguiu abrir o jogo.|Windows n’a pas pu ouvrir le jeu.|Windows non è riuscito ad aprire il gioco.
Ese juego ya no está.|That game is gone.|Esse jogo não está mais lá.|Ce jeu n’est plus là.|Quel gioco non c’è più.
Esa instalación cambió archivos del juego. Quítala con DLSS 5 Swapper para que los devuelva.|That install changed game files. Remove it with DLSS 5 Swapper so it puts them back.|Essa instalação mudou arquivos do jogo. Remova com o DLSS 5 Swapper para devolvê-los.|Cette installation a changé des fichiers du jeu. Retirez-la avec DLSS 5 Swapper pour les rétablir.|Quell’installazione ha cambiato file del gioco. Toglila con DLSS 5 Swapper per ripristinarli.
No sé qué archivos puso la herramienta que lo instaló, así que no toco nada. Quítalo con esa misma herramienta.|It’s unknown which files the installing tool added, so nothing was touched. Remove it with that same tool.|Não se sabe quais arquivos a ferramenta colocou, então nada foi alterado. Remova com a mesma ferramenta.|On ignore quels fichiers l’outil a ajoutés ; rien n’a été touché. Retirez-le avec ce même outil.|Non si sa quali file ha aggiunto lo strumento, quindi non è stato toccato nulla. Toglilo con lo stesso strumento.
Este juego usa {x}. Con el mod puesto te pueden bloquear la cuenta, así que no lo pongo.|This game uses {x}. The mod could get your account banned, so it wasn’t installed.|Este jogo usa {x}. Com o mod, sua conta pode ser banida, então ele não foi colocado.|Ce jeu utilise {x}. Le mod pourrait faire bannir votre compte ; il n’a pas été installé.|Questo gioco usa {x}. Con la mod il tuo account può essere bannato, quindi non è stata installata.
Cambia las voces de España por las latinas, archivo por archivo. Si tienes otra copia del juego que ya esté en latino, Latinízalo la encuentra solo.|Swaps the Spain voices for the Latin American ones, file by file. If you have another copy already in Latin American Spanish, it’s found for you.|Troca as vozes da Espanha pelas latinas, arquivo por arquivo. Se você tiver outra cópia já em espanhol latino, ela é encontrada sozinha.|Remplace les voix d’Espagne par les voix latino, fichier par fichier. Une autre copie déjà en espagnol latino est trouvée toute seule.|Sostituisce le voci di Spagna con quelle latine, file per file. Se hai un’altra copia già in spagnolo latino, viene trovata da sola.
Reemplaza las voces de la campaña una a una con tus archivos WAV o FLAC. Cada archivo debe llamarse como la voz que reemplaza; exporta la lista para ver los nombres. La conversión directa desde Xbox 360 todavía no está lista.|Replaces campaign voices one by one with your WAV or FLAC files. Each file must be named after the voice it replaces; export the list to see the names. Direct conversion from Xbox 360 isn’t ready yet.|Troca as vozes da campanha uma a uma pelos seus WAV ou FLAC. Cada arquivo deve ter o nome da voz que substitui; exporte a lista para ver os nomes. A conversão direta do Xbox 360 ainda não está pronta.|Remplace une à une les voix de la campagne par vos WAV ou FLAC. Chaque fichier doit porter le nom de la voix remplacée ; exportez la liste pour voir les noms. La conversion directe depuis Xbox 360 n’est pas encore prête.|Sostituisce le voci della campagna una a una con i tuoi WAV o FLAC. Ogni file deve avere il nome della voce che sostituisce; esporta l’elenco per vedere i nomi. La conversione diretta da Xbox 360 non è ancora pronta.
Los paquetes de la comunidad reemplazan las voces de España. Instala primero los marcados como requeridos.|Community packs replace the Spain voices. Install the ones marked as required first.|Os pacotes da comunidade substituem as vozes da Espanha. Instale primeiro os marcados como obrigatórios.|Les packs de la communauté remplacent les voix d’Espagne. Installez d’abord ceux marqués comme requis.|I pacchetti della comunità sostituiscono le voci di Spagna. Installa prima quelli segnati come richiesti.
El juego ya trae el latino, pero ningún menú lo ofrece. Aquí se activa.|The game already includes Latin American Spanish, but no menu offers it. Turn it on here.|O jogo já traz o espanhol latino, mas nenhum menu o oferece. Ative aqui.|Le jeu contient déjà l’espagnol latino, mais aucun menu ne le propose. Activez-le ici.|Il gioco include già lo spagnolo latino, ma nessun menu lo offre. Si attiva qui.
Se abre con un parámetro que activa el latino. Si sigue en otro idioma, tu versión no trae esos archivos.|It opens with a parameter that turns on Latin American Spanish. If the language doesn’t change, your version lacks those files.|Abre com um parâmetro que ativa o espanhol latino. Se continuar em outro idioma, sua versão não traz esses arquivos.|Il s’ouvre avec un paramètre qui active l’espagnol latino. Si la langue ne change pas, votre version n’a pas ces fichiers.|Si apre con un parametro che attiva lo spagnolo latino. Se la lingua non cambia, la tua versione non ha quei file.
Steam trae los textos latinos, no las voces. Necesita el archivo latin_spanish.pack y abrirse desde aquí.|Steam has the Latin American text, not the voices. It needs the latin_spanish.pack file and must be opened from here.|O Steam traz os textos latinos, não as vozes. Precisa do arquivo latin_spanish.pack e abrir daqui.|Steam a les textes latino, pas les voix. Il faut le fichier latin_spanish.pack et l’ouvrir d’ici.|Steam ha i testi latini, non le voci. Serve il file latin_spanish.pack e va aperto da qui.
Ya lo trae. Elige Español - España en Steam y, dentro del juego, el latino en Opciones › Audio e idiomas.|It’s already included. Choose Spanish - Spain in Steam and, in the game, Latin American in Options › Audio and languages.|Já vem incluído. Escolha Espanhol - Espanha no Steam e, no jogo, o latino em Opções › Áudio e idiomas.|Déjà inclus. Choisissez Espagnol - Espagne dans Steam puis, dans le jeu, le latino dans Options › Audio et langues.|È già incluso. Scegli Spagnolo - Spagna in Steam e, nel gioco, il latino in Opzioni › Audio e lingue.
Ya lo trae. Elige Español - España en Steam, espera la descarga y elige latino en Audio e idioma.|It’s already included. Choose Spanish - Spain in Steam, wait for the download and pick Latin American in Audio and language.|Já vem incluído. Escolha Espanhol - Espanha no Steam, espere o download e escolha latino em Áudio e idioma.|Déjà inclus. Choisissez Espagnol - Espagne dans Steam, attendez le téléchargement puis choisissez latino dans Audio et langue.|È già incluso. Scegli Spagnolo - Spagna in Steam, attendi il download e scegli latino in Audio e lingua.
`.trim().split('\n').map((l) => l.split('|'));

let col = 0; const exactos = new Map(TEXTOS.map((l) => [l[0], l])); const faltan = new Set();
const plantillas = TEXTOS.filter((l) => l[0].includes('{')).map((l) => { const n = []; const re = l[0].replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{(\w+)\}/g, (_, k) => { n.push(k); return '(.+?)'; }); return { re: new RegExp(`^${re}$`), n, l }; });
function IDIOMA(k) { col = Math.max(0, IDIOMAS.findIndex(([x]) => x === k)); }
function tr(s) {
  if (!col || !s || !/\p{L}/u.test(s)) return s; const e = exactos.get(s); if (e) return e[col];
  for (const p of plantillas) { const m = p.re.exec(s); if (m) return p.l[col].replace(/\{(\w+)\}/g, (_, k) => m[p.n.indexOf(k) + 1] || ''); }
  faltan.add(s); return s;
}
if (typeof module !== 'undefined') module.exports = { TEXTOS, IDIOMAS };
