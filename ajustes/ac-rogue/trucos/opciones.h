/* What the menu offers. Everything runs on functions the game itself has: see trucos.c. */
enum { ACC, SINO, VAL, CONF, DAR, TRAE, ROPA_, DATO, TOMA, CARA_ }; enum { SINJUEGO = 1 };
typedef struct { const wchar_t *const *n, *const *d; int tipo, marca, t; const char *q; const wchar_t *const *lista; int nl, val; } Op;
#include "textos_menu.h"
#include "fotos.h"
static const wchar_t *VELS[] = { L"0.25x", L"0.5x", L"0.75x", L"1x", L"1.5x", L"2x", L"3x" }, *CANT[] = { L"+100", L"+500", L"+1000", L"+5000", L"+10000", L"+50000", L"+100000" }, *BOT[] = { L"Auto", L"Xbox", L"PlayStation", L"*", L"Nintendo" }, *CAPU[] = { L"0", L"Auto", L"2", L"3" };
static const double VELN[] = { .25, .5, .75, 1, 1.5, 2, 3 }; static const int CANTN[] = { 100, 500, 1000, 5000, 10000, 50000, 100000 };
static Op SHAY[] = { { N_GOD, D_GOD, SINO, 0, T_VIDA }, { N_AMMO, D_AMMO, SINO, 0, T_MUNI }, { N_HIDE, D_HIDE, SINO, 0, T_INVIS }, { N_AIR, D_AIR, SINO, 0, T_AIRE }, { N_NORED, D_NORED, SINO, SINJUEGO, T_SINR }, { N_HEAL, D_HEAL, ACC, 0, 0, "curar" }, { N_FILL, D_FILL, ACC, 0, 0, "equipo" }, { N_COAT, D_COAT, SINO, SINJUEGO, T_ABRI } };
typedef struct { unsigned long long id; const wchar_t *const *n; const wchar_t *nombre; } Alguien;
/* whose looks he can take: everybody the game made whole */
static const Alguien CARAS[] = { { 0, 0, L"Shay" }, { 1173255425ull, 0, L"Haytham Kenway" }, { 16577962520ull, 0, L"Haytham Kenway (1735)" }, { 69227134843ull, 0, L"Christopher Gist" }, { 69409638392ull, 0, L"Jack Weeks" }, { 69409637204ull, 0, L"George Monro" }, { 68820335263ull, 0, L"James Cook" }, { 144305958223ull, 0, L"Charles Lee" }, { 68431256220ull, 0, L"William Johnson" }, { 69409637258ull, 0, L"James Wardrop" }, { 69409637231ull, 0, L"Samuel Smith" }, { 69409637339ull, 0, L"Lawrence Washington" },
  { 69409637170ull, 0, L"Achilles Davenport" }, { 19479787775ull, 0, L"Ad\x00e9" L"wal\x00e9" }, { 67705128699ull, 0, L"Liam O\x2019" L"Brien" }, { 69409637042ull, 0, L"Hope Jensen" }, { 69409636974ull, 0, L"Kesegowaase" }, { 69409637607ull, 0, L"Le Chasseur" }, { 68820335325ull, 0, L"Chevalier de la V\x00e9rendrye" },
  { 68431257611ull, 0, L"Benjamin Franklin" }, { 68431257107ull, 0, L"George Washington" }, { 68820335352ull, 0, L"Marquis de Montcalm" }, { 83303473309ull, 0, L"Juhani Otso Berg" }, { 101193811303ull, 0, L"Melanie Lemay" }, { 101193811357ull, 0, L"Violet da Costa" },
  { 32235288178ull, G_ASSASSIN }, { 32235288183ull, G_FASS }, { 15090687919ull, G_BSOL }, { 15090686881ull, G_BCAP }, { 69409639272ull, G_FSOL }, { 69409639233ull, G_FCAP }, { 144305957980ull, G_HUNTER }, { 68491276786ull, G_GANG }, { 28541913211ull, G_PIR }, { 33949588534ull, G_SAIL }, { 184776701016ull, G_SKEL }, { 158325630022ull, G_NOHEAD } };
#define NCARAS ((int)(sizeof CARAS / sizeof *CARAS))
#define NOMCARA(k) (CARAS[k].n ? CARAS[k].n[mi] : CARAS[k].nombre)
static Op ROPERO[] = { { N_SUIT, D_SUIT, ROPA_, 0, 0, "viste", 0, sizeof ROPA / sizeof *ROPA, 0 }, { N_SWORD, D_SWORD, ROPA_, SINJUEGO, 1, "acero", 0, sizeof ACEROS / sizeof *ACEROS, 0 }, { N_PIST, D_SWORD, ROPA_, SINJUEGO, 2, "fuego", 0, sizeof FUEGOS / sizeof *FUEGOS, 0 }, { N_REDB, D_REDB, SINO, SINJUEGO, T_ROJA }, { N_LOOK, D_LOOK, CARA_, 0, 0, 0, 0, NCARAS, 0 } };
static Op CAPA[] = { { N_HOOD, D_HOOD, CONF, SINJUEGO, 0, 0, CAPU, 4, 1 }, { N_HFIGHT, D_HFIGHT, SINO, SINJUEGO, T_CPEL }, { N_HRUN, D_HRUN, SINO, SINJUEGO, T_CCOR }, { N_HHIDE, D_HHIDE, SINO, SINJUEGO, T_CESC }, { N_HSCENE, D_HSCENE, SINO, SINJUEGO, T_CCIN }, { N_HHELM, D_HHELM, SINO, SINJUEGO, T_CTIM }, { N_HNOW, D_HNOW, ACC, 0, 0, "capucha" }, { N_HALL, D_HALL, SINO, SINJUEGO, T_CTOD }, { N_SCARF, D_SCARF, SINO, SINJUEGO, T_PANU } };
static Op VIAJE[] = { { N_GOAL, D_GOAL, ACC, 0, 0, "meta" }, { N_MARK, D_MARK, ACC, 0, 0, "marca" }, { N_SHIP, D_SHIP, ACC, 0, 0, "alabarco" }, { N_BACK, D_BACK, ACC, 0, 0, "vuelve" } };
static Op BARCO[] = { { N_SGOD, D_SGOD, SINO, 0, T_BVIDA }, { N_SHID, D_SHID, SINO, 0, T_BINV }, { N_WIND, D_WIND, SINO, 0, T_VIENTO } };
static Op MUNDO[] = { { N_SKIP, D_SKIP, ACC, SINJUEGO, 0, "@cine" }, { N_NOCINE, D_NOCINE, SINO, SINJUEGO, T_CINE }, { N_SPEED, D_SPEED, VAL, 0, 0, 0, VELS, 7, 3 }, { N_TIME, D_TIME, VAL, 0, 0, 0, 0, 4, 0 }, { N_WEATH, D_WEATH, VAL, 0, 0, 0, 0, 6, 0 }, { N_CALM, D_CALM, ACC, 0, 0, "calma" }, { N_WANTED, D_WANTED, ACC, 0, 0, "busca" } };
/* People: the numbers are the ones the game gives its own characters */
static const Alguien ENE[] = { { 69409639272ull, G_SOLDIER }, { 69409639195ull, G_SCOUT }, { 69409639214ull, G_BRUTE }, { 69409639233ull, G_CAPTAIN }, { 69409639253ull, G_GUNNER }, { 144305958026ull, G_HUNTER }, { 68491276786ull, G_GANG }, { 68583034789ull, G_STALKER }, { 32235288178ull, G_ASSASSIN }, { 69409637042ull, 0, L"Hope Jensen" }, { 67705128699ull, 0, L"Liam O\x2019" L"Brien" }, { 69409636974ull, 0, L"Kesegowaase" }, { 19479787775ull, 0, L"Ad\x00e9" L"wal\x00e9" }, { 69409637170ull, 0, L"Achilles Davenport" } };
static const Alguien ALI[] = { { 15090687919ull, G_SOLDIER }, { 15090687831ull, G_SCOUT }, { 15090686761ull, G_BRUTE }, { 15090686881ull, G_CAPTAIN }, { 15090687861ull, G_GUNNER }, { 144305957980ull, G_HUNTER }, { 68530126338ull, G_TEMPLAR }, { 1173255425ull, 0, L"Haytham Kenway" }, { 69227134843ull, 0, L"Christopher Gist" }, { 69409638392ull, 0, L"Jack Weeks" }, { 69409637204ull, 0, L"George Monro" }, { 68820335263ull, 0, L"James Cook" } };
#define ALGUIENES(p) ((p)->t == 2 ? ENE : ALI)
static Op PERSONAS[] = { { N_ALLY, D_ALLY, TRAE, 0, 1, "tr1", 0, sizeof ALI / sizeof *ALI, 0 }, { N_ENEMY, D_ENEMY, TRAE, 0, 2, "tr2", 0, sizeof ENE / sizeof *ENE, 0 }, { N_HARD, D_HARD, CONF, SINJUEGO, 0, 0, 0, 3, 0 }, { N_JOIN, D_JOIN, SINO, 0, T_SOCIO }, { N_LEAVE, D_LEAVE, ACC, 0, 0, "adios" } };
static Op COSAS[] = { { N_MONEY, D_GIVE, DAR, 0, 0, "obj1", CANT, 7, 2 }, { N_WOOD, D_GIVE, DAR, 0, 1, "obj50", CANT, 7, 1 }, { N_METAL, D_GIVE, DAR, 0, 2, "obj51", CANT, 7, 1 }, { N_CLOTH, D_GIVE, DAR, 0, 3, "obj52", CANT, 7, 1 }, { N_STONE, D_GIVE, DAR, 0, 4, "obj53", CANT, 7, 1 }, { N_TOBACCO, D_GIVE, DAR, 0, 5, "obj54", CANT, 7, 1 } };
static Op AJUSTES[] = { { N_LANG, D_LANG, CONF, SINJUEGO, 0, 0, NULL, NI + 1, 0 }, { N_BUT, D_BUT, CONF, SINJUEGO, 0, 0, BOT, 5, 0 }, { N_MAP, D_MAP, CONF, SINJUEGO, 0, 0, BOT, 4, 1 }, { N_KEY, D_KEY, TOMA, SINJUEGO, 1 }, { N_PAD, D_PAD, TOMA, SINJUEGO, 2 } };
#define OPCARA (&ROPERO[4])
#define OPMAPA (&AJUSTES[2])
#define OPCLIMA (&MUNDO[4])
#define OPDUREZA (&PERSONAS[2])
static Op DATOS[] = { { N_ST0, D_STAT, DATO, SINJUEGO, 0 }, { N_ST1, D_STAT, DATO, SINJUEGO, 1 }, { N_ST2, D_STAT, DATO, SINJUEGO, 2 }, { N_ST3, D_STAT, DATO, SINJUEGO, 3 }, { N_ST4, D_STAT, DATO, SINJUEGO, 4 } };
static const struct { int v; const wchar_t *n; } TECLAS_[20] = { { VK_F1, L"F1" }, { VK_F2, L"F2" }, { VK_F3, L"F3" }, { VK_F4, L"F4" }, { VK_F5, L"F5" }, { VK_F6, L"F6" }, { VK_F7, L"F7" }, { VK_F8, L"F8" }, { VK_F9, L"F9" }, { VK_F10, L"F10" }, { VK_F11, L"F11" }, { VK_INSERT, L"Insert" }, { VK_HOME, L"Home" }, { VK_END, L"End" }, { VK_DELETE, L"Delete" }, { VK_PRIOR, L"Page Up" }, { VK_NEXT, L"Page Down" }, { VK_MULTIPLY, L"Num *" }, { VK_DIVIDE, L"Num /" }, { VK_DECIMAL, L"Num ." } };
static const wchar_t *const *const CIELOS[6] = { U_AUTO, U_W1, U_W2, U_W3, U_W4, U_W0 }, *const *const FUERZAS[3] = { U_F0, U_F1, U_F2 };
typedef struct { const wchar_t *const *n; Op *o; int k; } Cat;
#define C_(a, x) { a, x, sizeof x / sizeof *x }
static Cat CATS[] = { C_(C_SHAY, SHAY), C_(C_GEAR, ROPERO), C_(C_HOOD, CAPA), C_(C_SHIP, BARCO), C_(C_PEOPLE, PERSONAS), C_(C_WORLD, MUNDO), C_(C_TRAVEL, VIAJE), C_(C_ITEMS, COSAS), C_(C_STATS, DATOS), C_(C_SETTINGS, AJUSTES) };
#define NC ((int)(sizeof CATS / sizeof *CATS))
/* Time of day: the clock of the game itself */
#define HORA (*(volatile float *)0x142d3c510ull)
#define OPHORA (&MUNDO[3])
static const float HORAS[4] = { 7, 12.5f, 17.3f, 1 }; static const wchar_t *const *const FRANJA[4] = { U_T0, U_T1, U_T2, U_T3 };
static int franja(void) { float h = HORA; return h >= 5 && h < 10.5f ? 0 : h >= 10.5f && h < 16.5f ? 1 : h >= 16.5f && h < 20.5f ? 2 : 3; }
