/* ---- Outfits ---- Any of the ones the game made for Shay. What the story had on him is kept, to give it back.
   They all carry the face of the older Shay: while the story is in his younger years his own face, hair and beard are put back over the outfit */
static struct { Q suyo, llevo, c; int hecho, van, pelo; ULONGLONG t, tl, tv; } ropa;
static Q ropaId(int k); static volatile LONG ropaK; static volatile LONG ropaMenu; /* the one picked: it is put back on when the story takes him to another stage of his life */
/* how the story itself has him, stage by stage. Anything else is a disguise of a mission, or something he bought, and is left alone */
static int etapa(Q y) { return y == 72563284420ull || y == 74807302277ull || y == 67705142909ull; }
static int comprado(Q y) { int k; Q x; for (k = 1; (x = ropaId(k)); k++) if (x == y) return 1; return 0; }
static int viste(int k) { Q y = quienSoy(), id; int r; if (!y) return -4; if (y != ropa.llevo) { ropa.suyo = y; ropa.llevo = 0; } id = k ? ropaId(k) : ropa.suyo; if (!id || id == y) return 0; r = ponId(id); if (r > 0) { ropa.llevo = id == ropa.suyo ? 0 : id; ropa.t = GetTickCount64(); ropa.c = 0; } return r; }
#define PELO_BAJO 101196483376ull
#define PELO_ALTO 75325265849ull
#define PELO_CORTO 183627478700ull
#define BARBA_J 75325266751ull
#define PIEL_J 75325266674ull
#define PIEL 60039333528ull
static Q pielJoven(void) { static Q h; if (!modelo(JOVEN)) return 0; if (!h) { h = F_FUERTE(TABLA, PIEL_J, 0); InterlockedIncrement((LONG *)(h + 0xc)); } return datosDe(h) ? h : 0; }
static void cuidaRopa(Q c) { static const Q P[4] = { PELO_BAJO, PELO_ALTO, PELO_CORTO, BARBA_J }; ULONGLONG t = GetTickCount64(); Q v[MAXV], h, cara = 0, q, l, w, m[4]; int i, j, k, n, alta, falta = 0; if (t - ropa.t < 500) return;
  if (t - ropa.tv > 700) { static Q ultimo; static ULONGLONG td; Q y; ropa.tv = t; y = quienSoy(); if (y != ultimo || cine(0) || peleando(c)) { ultimo = y; td = t; }
    if (ropa.llevo && y != ropa.llevo) { nota("The game dressed him again: %llu", y); ropa.llevo = 0; if (y && !etapa(y) && comprado(y)) { ropaK = 0; ropaMenu = 1; } }
    if (!ropa.llevo && ropaK && etapa(y) && ropaId(ropaK) != y && t - td > 2500) { nota("Outfit %d back on, over %llu", (int)ropaK, y); viste(ropaK); return; } }
  if (!ropa.llevo || ropa.suyo != JOVEN) return;
  if (c != ropa.c) { ropa.c = c; ropa.hecho = ropa.van = ropa.pelo = 0; ropa.tl = t; } n = piezas(c, v, MAXV); (void)h; for (alta = i = 0; i < n; i++) if (idPieza(v[i]) == CAP_SI && !(*(unsigned short *)(v[i] + 0x34) & 8)) alta = 1; /* only when there is one: many of these have none */
  if (ropa.hecho) { if (ropa.pelo) for (i = 0; i < n; i++) { Q id = idPieza(v[i]); int ve = id == PELO_BAJO ? !alta : id == PELO_CORTO ? !alta : id == PELO_ALTO || id == PELO ? 0 : -1; /* nothing under the hood: that hair came out through the cloth */ if (ve >= 0 && ve == !!(*(unsigned short *)(v[i] + 0x34) & 8)) veVer(v[i], ve); } return; }
  if (ropa.van > 2) return; for (j = 0; j < 4; j++) if (!(m[j] = modelo(P[j]))) falta = 1; if (!(w = pielJoven())) falta = 1; if (falta) { ropa.tl = t; return; } if (t - ropa.tl < 500) return;
  for (i = 0; i < n; i++) { Q id = idPieza(v[i]); if (id == 60039333567ull) cara = v[i]; if (id == PELO) ropa.pelo = ropa.llevo != 93689738224ull; /* the admiral's hat is made for the short hair it comes with */ } if (!cara || !leeq(cara + 0x20, &q) || !q ) return; ropa.van++;
  { volatile int *mh = miHilo(); int era = mh ? *mh : -1; if (mh) *mh = 1; if (!*(unsigned short *)(q + 0x42)) visteDe(c, q, PIELC); else if (leeq(q + 0x38, &l) && l) for (Tela *e = (Tela *)l + (i = 0); i < *(unsigned short *)(q + 0x42); i++) if (e[i].hueco && *(Q *)(e[i].hueco + 0x10) == PIEL && e[i].tela != w) { InterlockedIncrement((LONG *)(w + 0xc)); InterlockedDecrement((LONG *)(e[i].tela + 0xc)); e[i].tela = w; } *(int *)(q + 0x30) &= ~2; ((void (*)(Q))(*(Q **)q)[0xc8 / 8])(q);
    k = rehace(c, 0); for (j = 0; j < 4; j++) if (ropa.pelo || j == 3) ponPieza(c, m[j], j == 0 ? !alta : j == 1 ? 0 : j == 2 ? !alta : 1, 0, 0); if (k) rehace(c, 1); if (mh) *mh = era; }
  ropa.hecho = 1; nota("Young face on this outfit (hair %d)", ropa.pelo); }
