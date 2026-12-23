/*
 * DmC Devil May Cry (PC, Steam): full-width movies and menus on ultrawide monitors.
 * .asi plugin for Ultimate ASI Loader. It only patches memory: no game file is modified.
 * MIT License.
 */
#include <windows.h>
#include <stdio.h>
#include <wchar.h>
#include <string.h>
#include <stdlib.h>

static wchar_t dir[MAX_PATH];
static FILE *logf_;
static void say(const char *f, ...) { va_list a; if (!logf_) return; va_start(a, f); vfprintf(logf_, f, a); va_end(a); fputc('\n', logf_); fflush(logf_); }

static BYTE *find(const char *what, const char *pat) {
  BYTE *base = (BYTE *)GetModuleHandleW(NULL), *hit = NULL; short b[64]; int n = 0, c = 0, i;
  IMAGE_NT_HEADERS *nt = (IMAGE_NT_HEADERS *)(base + ((IMAGE_DOS_HEADER *)base)->e_lfanew);
  IMAGE_SECTION_HEADER *s = IMAGE_FIRST_SECTION(nt);
  for (; *pat; ) { if (*pat == ' ') { pat++; continue; } if (*pat == '?') { b[n++] = -1; pat += 2; } else { b[n++] = (short)strtol(pat, (char **)&pat, 16); } }
  for (i = 0; i < nt->FileHeader.NumberOfSections; i++, s++) {
    BYTE *p = base + s->VirtualAddress, *e = p + s->Misc.VirtualSize - n;
    if (!(s->Characteristics & IMAGE_SCN_MEM_EXECUTE)) continue;
    for (; p < e; p++) { int k = 0; if (*p != b[0]) continue; while (k < n && (b[k] < 0 || p[k] == b[k])) k++; if (k == n) { hit = p; c++; } }
  }
  if (c != 1) { say("%s found %d times", what, c); return NULL; }
  return hit;
}

/* Dibujo del vídeo Bink a pantalla completa. El juego encaja el vídeo entero (barras laterales en 21:9);
   así ocupa todo el ancho y recorta lo que sobra arriba y abajo. En 16:9 no cambia nada.
   Cada punto se busca por su código, no por su dirección: el juego tiene más de un ejecutable en Steam. */
static const struct { const char *pat; BYTE neu[2]; const char *what; } P[] = {
  { "76 64 8B 01 8B 50 08 FF D2 8B 4F 08 89 44 24 6C 8B 01 8B 50 08 FF D2 89 ?? ?? ?? ?? 00 00", { 0x90, 0x90 }, "always fit to width" },
  { "D1 EB EB 62 8B 11 8B 42 0C FF D0 89 ?? ?? ?? ?? 00 00 DB ?? ?? ?? ?? 00 00", { 0xD1, 0xFB }, "signed vertical margin" },
  { "79 06 D8 05 ?? ?? ?? ?? 8B ?? ?? ?? ?? 00 00 DE C9 8B 01 8B 50 0C D9 ?? ?? ?? ?? 00 00", { 0xEB, 0x06 }, "keep negative margin" },
};
static void movies(void) {
  size_t i, n = sizeof P / sizeof *P; BYTE *p[sizeof P / sizeof *P]; DWORD o;
  for (i = 0; i < n; i++) if (!(p[i] = find("movie code", P[i].pat))) { say("Movies: unknown game version, nothing changed"); return; }
  for (i = 0; i < n; i++) {
    if (!VirtualProtect(p[i], 2, PAGE_EXECUTE_READWRITE, &o)) { say("VirtualProtect: %lu", GetLastError()); return; }
    memcpy(p[i], P[i].neu, 2); VirtualProtect(p[i], 2, o, &o); FlushInstructionCache(GetCurrentProcess(), p[i], 2);
    say("Movies: %s", P[i].what);
  }
}

/* ---- Menús (Scaleform) ----
   El juego los encaja en 16:9 (showAll). En pantallas más anchas se pasan a exactFit para que lleguen a los bordes.
   Los que están en la lista de excepciones (HUD, marcadores) se quedan como estaban. */
typedef void (__attribute__((thiscall)) *SetViewport)(BYTE *root, int *vp);
static SetViewport origVp;
static char skip_[512]; static int hud_ = 1;
static int ok(const void *p, SIZE_T n) {
  MEMORY_BASIC_INFORMATION m;
  if ((DWORD)p < 0x10000 || !VirtualQuery(p, &m, sizeof m) || m.State != MEM_COMMIT || (m.Protect & (PAGE_NOACCESS | PAGE_GUARD))) return 0;
  return (BYTE *)p + n <= (BYTE *)m.BaseAddress + m.RegionSize;
}
static BYTE *at(BYTE *p, DWORD off) { return p && ok(p + off, 4) ? *(BYTE **)(p + off) : NULL; }
/* Nombre del archivo del menú: cadena guardada en los datos de carga de la película. */
static int name_of(BYTE *root, char *out, int max) {
  BYTE *d = at(at(at(at(root, 0x34), 0x1c), 0xc), 0x20); int o, k;
  if (!d || !ok(d, 0x90)) return 0;
  for (o = 0; o < 0x90; o += 4) {
    BYTE *g = (BYTE *)(*(DWORD *)(d + o) & ~3u);
    for (k = 0; k <= 12; k += 4) {
      const char *c = (const char *)g + k; int n = 0;
      if (!ok(c, 260)) break;
      while (n < 255 && c[n] >= 32 && c[n] < 127) n++;
      if (n > 5 && !c[n] && (strchr(c, '/') || strstr(c, ".swf") || strstr(c, ".gfx"))) { lstrcpynA(out, c, max); CharLowerA(out); return 1; }
    }
  }
  return 0;
}
static int excluded(const char *n) {
  char t[512], *p; lstrcpynA(t, skip_, sizeof t);
  for (p = strtok(t, ", "); p; p = strtok(NULL, ", ")) if (strstr(n, p)) return 1;
  return 0;
}
static struct { BYTE *root, *def; int wide; } seen[64]; static int nseen;
static void __attribute__((thiscall)) hookVp(BYTE *root, int *vp) {
  int i, *mode = (int *)(root + 0x88); BYTE *def = *(BYTE **)(root + 0x34);
  for (i = 0; i < 64; i++) if (seen[i].root == root && seen[i].def == def) break;
  if (i == 64) {
    char n[260] = "(unnamed)"; int named = name_of(root, n, sizeof n);
    i = nseen++ % 64; seen[i].root = root; seen[i].def = def; seen[i].wide = named && !excluded(n);
    say("Menu: %s mode %d view %dx%d %s", n, *mode, vp[4], vp[5], seen[i].wide ? "-> full width" : "unchanged");
  }
  /* GViewport: BufferWidth, BufferHeight, Left, Top, Width, Height */
  if (*mode == 1 && seen[i].wide && vp[5] > 0 && vp[4] * 9 > vp[5] * 16 + 90) *mode = 2;
  /* El HUD sigue en 16:9 en el centro, y el juego aparca sus avisos justo fuera de ese cuadro: en ultrawide se quedaban
     asomando por el borde derecho. Dibujandolo dentro de su propio cuadro, lo que queda fuera se recorta. */
  else if (*mode == 1 && hud_ && !seen[i].wide && vp[5] > 0 && vp[4] * 9 > vp[5] * 16 + 90) {
    int v[13]; memcpy(v, vp, sizeof v); v[4] = v[5] * 16 / 9; v[2] += (vp[4] - v[4]) / 2; origVp(root, v); return;
  }
  origVp(root, vp);
}
static void menus(void) {
  BYTE *base = (BYTE *)GetModuleHandleW(NULL), *fn = find("menu code", "83 EC 24 53 8B D9 8B 4B 50 D9 43 68 8B 43 4C D9 5C 24 14 8B 53 54 D9 43 6C");
  IMAGE_NT_HEADERS *nt = (IMAGE_NT_HEADERS *)(base + ((IMAGE_DOS_HEADER *)base)->e_lfanew); IMAGE_SECTION_HEADER *s = IMAGE_FIRST_SECTION(nt); DWORD o, *slot = NULL, *d, *e; int i, c = 0;
  if (fn) for (i = 0; i < nt->FileHeader.NumberOfSections; i++, s++) { if (memcmp(s->Name, ".rdata", 7)) continue;
    d = (DWORD *)(base + s->VirtualAddress); e = d + s->Misc.VirtualSize / 4; for (; d < e; d++) if (*d == (DWORD)fn) { slot = d; c++; } }
  if (c != 1) { say("Menus: unknown game version, nothing changed (%d)", c); return; }
  origVp = (SetViewport)*slot;
  if (!VirtualProtect(slot, 4, PAGE_READWRITE, &o)) return;
  *slot = (DWORD)hookVp; VirtualProtect(slot, 4, o, &o); say("Menus: on");
}


/* ---- Resolución panorámica (sin ventana visible) ----
   Puntos del juego descubiertos por TLin-Y (SteamAnyAspectRatioMods, MIT). Código escrito de nuevo en C.
   Width/Height = 0 usan la resolución del monitor. */
static int W, H; static volatile LONG curW, curH, full;
typedef struct { DWORD edi, esi, ebp, esp, ebx, edx, ecx, eax, flags; } Regs; /* pushfd + pushad */
static void __cdecl onStart(Regs *r) {
  say("Display: start %dx%d fullscreen %d -> %dx%d windowed", (int)r->edi, (int)r->esi, (int)r->ebp, W, H);
  r->edi = W; r->esi = H; curW = W; curH = H;
}
static void __cdecl onResize(Regs *r) {
  int *a = (int *)((BYTE *)(r + 1) + 0x34);
  if (a[0] != W || a[1] != H || (a[3] & 1)) say("Display: %dx%d fullscreen %d -> %dx%d windowed", a[0], a[1], a[3] & 1, W, H);
  a[0] = W; a[1] = H; a[3] &= ~1; curW = W; curH = H;
}
/* Desvía 8 bytes enteros de instrucciones que no dependen de su posición. */
static int detour(BYTE *p, void (__cdecl *fn)(Regs *), int zeroEbp, BYTE *m) {
  DWORD o; int n = 0;
  m[n++] = 0x9C; m[n++] = 0x60; m[n++] = 0x54;                       /* pushfd, pushad, push esp */
  m[n++] = 0xE8; *(DWORD *)(m + n) = (DWORD)fn - (DWORD)(m + n + 4); n += 4;
  m[n++] = 0x83; m[n++] = 0xC4; m[n++] = 4; m[n++] = 0x61; m[n++] = 0x9D; /* add esp,4, popad, popfd */
  if (zeroEbp) { m[n++] = 0xBD; *(DWORD *)(m + n) = 0; n += 4; }     /* mov ebp,0: modo ventana */
  memcpy(m + n, p, 8); n += 8;
  m[n++] = 0xE9; *(DWORD *)(m + n) = (DWORD)(p + 8) - (DWORD)(m + n + 4);
  if (!VirtualProtect(p, 8, PAGE_EXECUTE_READWRITE, &o)) return 0;
  p[0] = 0xE9; *(DWORD *)(p + 1) = (DWORD)m - (DWORD)(p + 5); p[5] = p[6] = p[7] = 0x90;
  VirtualProtect(p, 8, o, &o); FlushInstructionCache(GetCurrentProcess(), p, 8); return 1;
}
static BOOL CALLBACK pick(HWND w, LPARAM out) {
  DWORD pid = 0; RECT c; GetWindowThreadProcessId(w, &pid);
  if (pid == GetCurrentProcessId() && IsWindowVisible(w) && !GetWindow(w, GW_OWNER) && !IsIconic(w) && GetClientRect(w, &c) && c.right >= 320 && c.bottom >= 200) { *(HWND *)out = w; return FALSE; }
  return TRUE;
}
static DWORD WINAPI frame(LPVOID u) {
  (void)u;
  for (;; Sleep(250)) {
    HWND w = NULL; LONG st, want; MONITORINFO m; RECT r; int x, y;
    if (!curW) continue;
    EnumWindows(pick, (LPARAM)&w); if (!w) continue;
    m.cbSize = sizeof m; if (!GetMonitorInfoW(MonitorFromWindow(w, MONITOR_DEFAULTTONEAREST), &m)) continue;
    st = GetWindowLongW(w, GWL_STYLE); want = (st & ~(WS_OVERLAPPEDWINDOW | WS_MAXIMIZE)) | WS_POPUP;
    x = m.rcMonitor.left + (m.rcMonitor.right - m.rcMonitor.left - W) / 2; y = m.rcMonitor.top + (m.rcMonitor.bottom - m.rcMonitor.top - H) / 2;
    GetWindowRect(w, &r);
    if (st == want && r.left == x && r.top == y && r.right - x == W && r.bottom - y == H) continue;
    SetWindowLongW(w, GWL_STYLE, want); SetWindowPos(w, NULL, x, y, W, H, SWP_NOZORDER | SWP_NOACTIVATE | SWP_FRAMECHANGED);
    say("Display: borderless %dx%d", W, H);
  }
  return 0;
}
static void display(int w, int h) {
  BYTE *a, *b, *m; HANDLE t;
  SetProcessDPIAware();
  W = w >= 640 && h >= 480 ? w : GetSystemMetrics(SM_CXSCREEN); H = w >= 640 && h >= 480 ? h : GetSystemMetrics(SM_CYSCREEN);
  a = find("start", "8B 8A D8 04 00 00 8B 11 8B 92 40 01 00 00 55 8B AC 24 ?? ?? ?? ?? 55 56 57 50");
  b = find("resize", "8B 44 24 34 8B 4C 24 38 8B 54 24 3C 89 46 50 8B 46 60 33 44 24 40 33 DB 83 E0 01");
  if (!a || !b) { say("Display: unknown game version or another widescreen fix is active, nothing changed"); return; }
  m = VirtualAlloc(NULL, 128, MEM_COMMIT | MEM_RESERVE, PAGE_EXECUTE_READWRITE); if (!m) return;
  detour(a + 14, onStart, 1, m); detour(b, onResize, 0, m + 64); { DWORD o; VirtualProtect(m, 128, PAGE_EXECUTE_READ, &o); }
  say("Display: %dx%d", W, H);
  t = CreateThread(NULL, 0, frame, NULL, 0, NULL); if (t) CloseHandle(t);
}

BOOL WINAPI DllMain(HINSTANCE h, DWORD why, LPVOID r) {
  (void)r;
  if (why == DLL_PROCESS_ATTACH) {
    wchar_t ini[MAX_PATH], lg[MAX_PATH], x[512], *s; DisableThreadLibraryCalls(h);
    GetModuleFileNameW(h, dir, MAX_PATH); s = wcsrchr(dir, L'.'); if (s) *s = 0;
    _snwprintf(ini, MAX_PATH, L"%ls.ini", dir); _snwprintf(lg, MAX_PATH, L"%ls.log", dir); logf_ = _wfopen(lg, L"w"); say("DmC Ultrawide Movies and Menus 1.3");
    if (GetPrivateProfileIntW(L"Display", L"Enabled", 1, ini)) display(GetPrivateProfileIntW(L"Display", L"Width", 0, ini), GetPrivateProfileIntW(L"Display", L"Height", 0, ini));
    if (GetPrivateProfileIntW(L"Movies", L"FullWidth", 1, ini)) movies();
    GetPrivateProfileStringW(L"Menus", L"Exclude", L"hud", x, 512, ini); WideCharToMultiByte(CP_ACP, 0, x, -1, skip_, sizeof skip_, NULL, NULL); CharLowerA(skip_);
    hud_ = GetPrivateProfileIntW(L"HUD", L"HideParkedNotices", 1, ini);
    if (GetPrivateProfileIntW(L"Menus", L"FullWidth", 1, ini)) menus();
  }
  return TRUE;
}
