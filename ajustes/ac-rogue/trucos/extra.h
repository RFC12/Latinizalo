/* Weather, how tough the enemies are, and nobody pushing Shay about */
static volatile LONG dureza; /* 0 as each one is, 1 strong, 2 brutal */
static const struct { Q id; int vida; } AGUANTE[] = { { 69409639214ull, 72 }, { 69409639233ull, 60 }, { 68583034789ull, 60 }, { 144305958026ull, 110 }, { 32235288178ull, 110 }, { 69409637042ull, 220 }, { 67705128699ull, 220 }, { 69409636974ull, 220 }, { 19479787775ull, 260 }, { 69409637170ull, 260 } };
static void aguanta(Q ac, Q id) { static const int V_[3] = { 1, 2, 4 }; Q i = salud(ac); int k, mx = 0, v; volatile short *p; if (!i) return; if (vidaDe(ac, &mx) < 1 || mx < 1 || mx > 2000) return; p = (volatile short *)(i - 0xd0 + 0xb0); if (p[0] != mx || p[1] != mx) return; v = mx; for (k = 0; k < (int)(sizeof AGUANTE / sizeof *AGUANTE); k++) if (AGUANTE[k].id == id && AGUANTE[k].vida > v) v = AGUANTE[k].vida; v *= V_[dureza % 3]; p[1] = p[0] = (short)v; nota("Health of %llu: %d (it was %d)", id, v, mx); }
/* When someone stands close, the game has guards shove Shay away: his own people don't */
static B (*oEmpuja)(Q, Q, B *, B *, int, int);
static Q capaDe(Q e, int k) { Q z = 0; return leeq(e + 0x130, &z) && z && leeq(z + 0x40, &z) && z ? ((Q (*)(Q, int))(*(Q **)z)[0x90 / 8])(z, k) : 0; }
static volatile Q yoMio, losMios[16];
static B hEmpuja(Q s, Q a, B *x, B *y, int p, int q) { int i;
#ifdef LAB
  { static int n; for (i = 0; i < 16 && losMios[i] != s; i++); if (n < 60) { n++; nota("SHOVE asked: mine %d, Shay %d, game says %d", i, a == yoMio, oEmpuja(s, a, x, y, p, q)); } }
#endif
  if (a && a == yoMio) for (i = 0; i < 16; i++) if (losMios[i] == s) return 0; return oEmpuja(s, a, x, y, p, q); }
static void sinEmpujar(Q c) { int i; for (i = 0; i < 16; i++) { Q e = MIO[i].h && MIO[i].bando == 1 ? mioVivo(i) : 0, g = e && actor(e) ? capaDe(e, 0x11) : 0, *v; losMios[i] = g; if (!g) continue; yoMio = c; v = *(Q **)g + 0xc68 / 8; if (*v == (Q)hEmpuja) continue; if (oEmpuja && (Q)oEmpuja != *v) continue; if (!dentroDe(*v)) continue; { DWORD o; oEmpuja = (void *)*v; if (!VirtualProtect(v, 8, PAGE_READWRITE, &o)) continue; InterlockedExchangePointer((void **)v, (void *)hEmpuja); VirtualProtect(v, 8, o, &o); nota("Friends don't push"); } } }
/* The weather is the game's own: each zone has its set */
#define CIELO 0x142d3c510ull
#define HORA_ (*(volatile float *)CIELO)
static const Q CLIMA[2][5] = { { 69101786004ull, 80526631721ull, 81790215420ull, 81790215407ull, 81790215389ull }, { 68176394749ull, 67658684022ull, 68251455979ull, 68251452916ull, 68251455961ull } };
static volatile LONG clima, climaHay = 0x1f; static int climaP; static Q climaC;
static int climaDe(int k) { int i; for (i = 0; i < 2; i++) if (CLIMA[i][k] && existe(CLIMA[i][0])) return i; return -1; }
/* Weather that changes by itself, the way it does outside: each spell lasts some hours of the game's clock and leads to the ones that can follow it.
   A storm only comes out of a grey sky and breaks up into one, and fog belongs to the first hours of the day */
#define DINAMICO 5
static volatile LONG climaD = 1; static float climaQueda; static unsigned azar_;
static float azar(void) { if (!azar_) azar_ = (unsigned)(GetTickCount64() * 2654435761u) | 1; azar_ ^= azar_ << 13; azar_ ^= azar_ >> 17; azar_ ^= azar_ << 5; return (azar_ >> 8) / 16777216.f; }
/* what each part of the day brings: fog before dawn, a clear morning, clouds that build up in the afternoon and break at dusk */
static int momento(float h) { return h < 3.5f ? 5 : h < 8.5f ? 0 : h < 12 ? 1 : h < 16.5f ? 2 : h < 21 ? 3 : 4; }
static const float DIA[6][4] = { /* dawn */ { .8f, 3.6f, .9f, .4f }, /* morning */ { 1.7f, .5f, .8f, .4f }, /* afternoon */ { 1, .05f, 1.3f, 1.2f }, /* dusk */ { .8f, .3f, 1.2f, 1.9f }, /* night */ { 1.2f, 1, 1, 1 }, /* small hours */ { 1, 2.4f, .9f, .6f } };
static int climaSigue(int de, float h, int hay) { static const float P[4][4] = { /* clear, fog, overcast, storm */ { 18, 22, 60, 0 }, { 58, 0, 42, 0 }, { 42, 12, 8, 38 }, { 14, 6, 80, 0 } }; float w[4], s = 0, r; int k; for (k = 0; k < 4; k++) { w[k] = hay >> (k + 1) & 1 ? P[de - 1][k] : 0; w[k] *= DIA[momento(h)][k]; s += w[k]; } if (s <= 0) return de; r = azar() * s; for (k = 0; k < 3 && r >= w[k]; k++) r -= w[k]; return k + 1; }
static float climaDura(int k) { static const float A[4] = { 3, 1, 2, 1 }, B_[4] = { 6, 2, 4, 2.5f }; return A[k - 1] + (B_[k - 1] - A[k - 1]) * azar(); }
static void cielo(Q c) { static ULONGLONG t0, tl, tp; static Q h[2][5], puesto; static float hu = -1; ULONGLONG t = GetTickCount64(); int k, z, din; float ho; Q a = 0; if (t - tl < 300) return; tl = t; if (c != climaC) { climaC = c; t0 = t; climaP = 0; puesto = 0; } if (t - t0 < 3000) return; { static ULONGLONG tv; if (t - tv > 3000) { int m = 1; tv = t; for (k = 1; k < 5; k++) if (climaDe(k) >= 0) m |= 1 << k; climaHay = m; } }
  k = clima; din = k == DINAMICO; ho = HORA_; if (hu >= 0) { float d = fmodf(ho - hu + 24, 24); if (d < 14) climaQueda -= d; } hu = ho; if (din && climaD == 2 && ho > 9.5f && ho < 17 && climaQueda > .4f) climaQueda = .4f; /* the sun lifts the fog */
  if (din) { if (climaHay == 1 || cine(0) > 0) return;
    /* a mission brought its own weather: it is let be for a while */
    if (puesto && t - tp > 1500 && leeq(CIELO + 0x50, &a) && a && a != puesto) { nota("Weather: the story has its own"); puesto = 0; climaP = climaD; climaQueda = 1.5f; }
    if (climaQueda <= 0) { static int ya; climaD = ya ? climaSigue(climaD, ho, climaHay) : azar() < .6f ? 1 : azar() < .7f ? 3 : 2; if (!ya || !puesto) climaP = 0; ya = 1; climaQueda = climaDura(climaD); nota("Weather: %d for %.1f h, at %.1f", climaD, climaQueda, ho); } k = climaD; }
  if (k == climaP) return; if (!k) { ((void (*)(Q))0x140144c00)(CIELO); climaP = 0; puesto = 0; nota("Weather: the game's own"); return; }
  z = climaDe(k); if (z < 0) return; if (!modelo(CLIMA[z][0])) return; if (!h[z][k]) { h[z][k] = F_FUERTE(TABLA, CLIMA[z][k], 0); InterlockedIncrement((LONG *)(h[z][k] + 0xc)); } if (!datosDe(h[z][k])) return;
  /* chosen by hand it changes at once; by itself, little by little */ *(volatile B *)(CIELO + 0x6c) = din && puesto; *(volatile float *)(CIELO + 0x70) = 60; *(volatile B *)(CIELO + 0x4d) = din && puesto; ((void (*)(Q, Q *, int, int))0x140144bb0)(CIELO, &h[z][k], 1, 1); climaP = k; puesto = h[z][k]; tp = t; nota("Weather: %d of %d", k, z); }
/* What Shay has done since the menu was installed */
static volatile double cuenta[5]; static volatile LONG cuentaLista;
static void lleva(Q c) { static ULONGLONG tl, tv, tr; static V4 u; static Q cu, vis[48]; static ULONGLONG tvis[48]; static B caido[48]; static int dinero = -1; ULONGLONG t = GetTickCount64(); V4 p; float d; int i, j, k; if (!cuentaLista || t - tl < 250) return; p = donde(c); if (c != cu) { cu = c; u = p; tl = t; dinero = -1; memset(vis, 0, sizeof vis); return; }
  if (t - tl < 1500) cuenta[0] += (t - tl) / 1000.; tl = t; d = lejos(p, u); if (d < 12) cuenta[1] += d; u = p;
  if (t - tv > 500) { Q bu[64], w = 0; Ar a; tv = t; memset(&a, 0, sizeof a); a.p = (Q)bu; a.cap = 0x8040; if (leeq(objeto + 0x10, &w) && w) { k = F_ALREDEDOR(w, 25, &a, 64, 1); for (i = 0; i < k && i < 64; i++) { Q e = datosDe(bu[i]); int ca; if (!e || e == c || !actor(e)) continue; ca = CAIDO(e) != 0; for (j = 0; j < 48 && vis[j] != e; j++); if (j == 48) { if (ca || !(((B (*)(Q))0x14135c0e0)(e) & 1)) continue; { int m = 0; for (j = 1; j < 48; j++) if (tvis[j] < tvis[m]) m = j; j = m; } vis[j] = e; caido[j] = 0; } tvis[j] = t; if (ca && !caido[j]) { caido[j] = 1; cuenta[2]++; } } } for (j = 0; j < 48; j++) if (vis[j] && t - tvis[j] > 6000) vis[j] = 0, tvis[j] = 0; }
  if (t - tr > 1000) { int n = 0; Q e = ente(c); tr = t; if (e && F_CUENTA(&e, 1, &n) != 3) { if (dinero >= 0) { if (n > dinero) cuenta[3] += n - dinero; else cuenta[4] += dinero - n; } dinero = n; } } }
/* Whoever was against Shay nearby takes his side; when it's turned off each one goes back to his own */
static void socios(Q c, int si) { static struct { Q e, ac, era; } S_[64]; static Q cu, mio; static ULONGLONG tl; ULONGLONG t = GetTickCount64(); Q v[24], b; int i, j, n; if (c != cu) { cu = c; memset(S_, 0, sizeof S_); } if (t - tl < 400) return; tl = t; b = F_BANDO(c); if (!b) return;
  for (i = 0; i < 64; i++) if (S_[i].e) { Q z = 0; int viva = actor(S_[i].e) == S_[i].ac && leeq(S_[i].ac + 0x138, &z) && z == mio; if (viva && si && lejos(donde(S_[i].e), donde(c)) < 90) continue; if (viva) *(Q *)(S_[i].ac + 0x138) = S_[i].era; S_[i].e = 0; }
  if (!si) return; mio = b; n = hostiles(c, 32, v, 24); for (i = 0; i < n; i++) { Q ac = actor(v[i]), era = 0; if (!ac || gMia(v[i]) || CAIDO(v[i]) || !leeq(ac + 0x138, &era) || !era || era == b) continue; for (j = 0; j < 64 && S_[j].e; j++); if (j == 64) break; S_[j].e = v[i]; S_[j].ac = ac; S_[j].era = era; *(Q *)(ac + 0x138) = b; if (combate(v[i])) { F_EVENTO(ac, EV_NEUTRO, 0); F_EVENTO(ac, EV_LIBRE, 0); } } }
