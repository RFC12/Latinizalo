/*
 * DmC Devil May Cry (PC, Steam): full-width movies and menus on ultrawide monitors.
 * .asi plugin for Ultimate ASI Loader. It only patches memory: no game file is modified.
 * MIT License.
 */
#include <windows.h>
#include <stdio.h>
#include <wchar.h>
#include <string.h>

static wchar_t dir[MAX_PATH];
static FILE *logf_;
static void say(const char *f, ...) { va_list a; if (!logf_) return; va_start(a, f); vfprintf(logf_, f, a); va_end(a); fputc('\n', logf_); fflush(logf_); }

typedef struct { DWORD rva; BYTE n, old[2], neu[2]; const char *what; } Patch;
/* Dibujo del vídeo Bink a pantalla completa. El juego encaja el vídeo entero (barras laterales en 21:9);
   así ocupa todo el ancho y recorta lo que sobra arriba y abajo. En 16:9 no cambia nada. */
static const Patch P[] = {
  { 0x195cc4, 2, { 0x76, 0x64 }, { 0x90, 0x90 }, "always fit to width" },
  { 0x195d26, 2, { 0xD1, 0xEB }, { 0xD1, 0xFB }, "signed vertical margin" },
  { 0x195f36, 2, { 0x79, 0x06 }, { 0xEB, 0x06 }, "keep negative margin" },
};

static void movies(void) {
  BYTE *base = (BYTE *)GetModuleHandleW(NULL); size_t i, n = sizeof P / sizeof *P;
  IMAGE_NT_HEADERS *nt = (IMAGE_NT_HEADERS *)(base + ((IMAGE_DOS_HEADER *)base)->e_lfanew);
  if (nt->OptionalHeader.SizeOfImage < 0x200000) { say("unknown executable"); return; }
  for (i = 0; i < n; i++) if (memcmp(base + P[i].rva, P[i].old, P[i].n)) { say("Movies: unknown game version, nothing changed"); return; }
  for (i = 0; i < n; i++) {
    DWORD o; BYTE *p = base + P[i].rva;
    if (!VirtualProtect(p, P[i].n, PAGE_EXECUTE_READWRITE, &o)) { say("VirtualProtect: %lu", GetLastError()); return; }
    memcpy(p, P[i].neu, P[i].n); VirtualProtect(p, P[i].n, o, &o);
    FlushInstructionCache(GetCurrentProcess(), p, P[i].n);
    say("Movies: %s", P[i].what);
  }
}

/* ---- Menús (Scaleform) ----
   El juego los encaja en 16:9 (showAll). En pantallas más anchas se pasan a exactFit para que lleguen a los bordes.
   Los que están en la lista de excepciones (HUD, marcadores) se quedan como estaban. */
typedef void (__attribute__((thiscall)) *SetViewport)(BYTE *root, int *vp);
static SetViewport origVp;
static char skip_[512];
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
  origVp(root, vp);
}
static void menus(void) {
  BYTE *base = (BYTE *)GetModuleHandleW(NULL); DWORD o, *slot = (DWORD *)(base + 0x23a7a00 + 0x64);
  if (*slot != (DWORD)(base + 0x1bc41f0)) { say("Menus: unknown game version, nothing changed"); return; }
  origVp = (SetViewport)*slot;
  if (!VirtualProtect(slot, 4, PAGE_READWRITE, &o)) return;
  *slot = (DWORD)hookVp; VirtualProtect(slot, 4, o, &o); say("Menus: on");
}


BOOL WINAPI DllMain(HINSTANCE h, DWORD why, LPVOID r) {
  (void)r;
  if (why == DLL_PROCESS_ATTACH) {
    wchar_t ini[MAX_PATH], lg[MAX_PATH], x[512], *s; DisableThreadLibraryCalls(h);
    GetModuleFileNameW(h, dir, MAX_PATH); s = wcsrchr(dir, L'.'); if (s) *s = 0;
    _snwprintf(ini, MAX_PATH, L"%ls.ini", dir); _snwprintf(lg, MAX_PATH, L"%ls.log", dir); logf_ = _wfopen(lg, L"w"); say("DmC Ultrawide Movies and Menus 1.0");
    if (GetPrivateProfileIntW(L"Movies", L"FullWidth", 1, ini)) movies();
    GetPrivateProfileStringW(L"Menus", L"Exclude", L"hud", x, 512, ini); WideCharToMultiByte(CP_ACP, 0, x, -1, skip_, sizeof skip_, NULL, NULL); CharLowerA(skip_);
    if (GetPrivateProfileIntW(L"Menus", L"FullWidth", 1, ini)) menus();
  }
  return TRUE;
}
