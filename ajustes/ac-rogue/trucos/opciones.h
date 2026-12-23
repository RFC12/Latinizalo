/* What the menu offers. Everything runs on functions the game itself has: see trucos.c. */
enum { ACC, SINO, VAL, CONF, DAR }; enum { SINJUEGO = 1 };
typedef struct { const wchar_t *const *n, *const *d; int tipo, marca, t; const char *q; const wchar_t *const *lista; int nl, val; } Op;
#include "textos_menu.h"
static const wchar_t *VELS[] = { L"0.25x", L"0.5x", L"0.75x", L"1x", L"1.5x", L"2x", L"3x" }, *CANT[] = { L"+100", L"+500", L"+1000", L"+5000", L"+10000", L"+50000", L"+100000" }, *BOT[] = { L"Auto", L"Xbox", L"PlayStation", L"*", L"Nintendo" }, *CAPU[] = { L"0", L"Auto", L"2", L"3" };
static const double VELN[] = { .25, .5, .75, 1, 1.5, 2, 3 }; static const int CANTN[] = { 100, 500, 1000, 5000, 10000, 50000, 100000 };
static Op SHAY[] = { { N_GOD, D_GOD, SINO, 0, T_VIDA }, { N_AMMO, D_AMMO, SINO, 0, T_MUNI }, { N_HIDE, D_HIDE, SINO, 0, T_INVIS }, { N_AIR, D_AIR, SINO, 0, T_AIRE }, { N_HEAL, D_HEAL, ACC, 0, 0, "curar" }, { N_FILL, D_FILL, ACC, 0, 0, "equipo" } };
static Op CAPA[] = { { N_HOOD, D_HOOD, CONF, SINJUEGO, 0, 0, CAPU, 4, 1 }, { N_HFIGHT, D_HFIGHT, SINO, SINJUEGO, T_CPEL }, { N_HRUN, D_HRUN, SINO, SINJUEGO, T_CCOR }, { N_HHIDE, D_HHIDE, SINO, SINJUEGO, T_CESC }, { N_HSCENE, D_HSCENE, SINO, SINJUEGO, T_CCIN }, { N_HHELM, D_HHELM, SINO, SINJUEGO, T_CTIM }, { N_HNOW, D_HNOW, ACC, 0, 0, "capucha" }, { N_HALL, D_HALL, SINO, SINJUEGO, T_CTOD } };
static Op VIAJE[] = { { N_GOAL, D_GOAL, ACC, 0, 0, "meta" }, { N_MARK, D_MARK, ACC, 0, 0, "marca" }, { N_SHIP, D_SHIP, ACC, 0, 0, "alabarco" }, { N_BACK, D_BACK, ACC, 0, 0, "vuelve" } };
static Op BARCO[] = { { N_SGOD, D_SGOD, SINO, 0, T_BVIDA }, { N_SHID, D_SHID, SINO, 0, T_BINV }, { N_WIND, D_WIND, SINO, 0, T_VIENTO } };
static Op MUNDO[] = { { N_SKIP, D_SKIP, ACC, SINJUEGO, 0, "@cine" }, { N_NOCINE, D_NOCINE, SINO, SINJUEGO, T_CINE }, { N_SPEED, D_SPEED, VAL, 0, 0, 0, VELS, 7, 3 }, { N_CALM, D_CALM, ACC, 0, 0, "calma" }, { N_WANTED, D_WANTED, ACC, 0, 0, "busca" } };
static Op COSAS[] = { { N_MONEY, D_GIVE, DAR, 0, 0, "obj1", CANT, 7, 2 }, { N_WOOD, D_GIVE, DAR, 0, 1, "obj50", CANT, 7, 1 }, { N_METAL, D_GIVE, DAR, 0, 2, "obj51", CANT, 7, 1 }, { N_CLOTH, D_GIVE, DAR, 0, 3, "obj52", CANT, 7, 1 }, { N_STONE, D_GIVE, DAR, 0, 4, "obj53", CANT, 7, 1 }, { N_TOBACCO, D_GIVE, DAR, 0, 5, "obj54", CANT, 7, 1 } };
static Op AJUSTES[] = { { N_LANG, D_LANG, CONF, SINJUEGO, 0, 0, NULL, NI + 1, 0 }, { N_BUT, D_BUT, CONF, SINJUEGO, 0, 0, BOT, 5, 0 } };
typedef struct { const wchar_t *const *n; Op *o; int k; } Cat;
#define C_(a, x) { a, x, sizeof x / sizeof *x }
static Cat CATS[] = { C_(C_SHAY, SHAY), C_(C_HOOD, CAPA), C_(C_SHIP, BARCO), C_(C_WORLD, MUNDO), C_(C_TRAVEL, VIAJE), C_(C_ITEMS, COSAS), C_(C_SETTINGS, AJUSTES) };
#define NC ((int)(sizeof CATS / sizeof *CATS))
