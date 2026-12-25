/* Precise menu pointer for Assassin's Creed Rogue, PC (MIT, RFC12).
 * The game moves its menu pointer on a 1280x720 grid and truncates every step, so slow movements are lost; on wide screens it is
 * faster sideways, it selects a few pixels away from the tip of the arrow, and the Windows cursor stays on screen as a second pointer.
 * This puts the arrow exactly where the Windows pointer is, hides that second cursor and selects at the tip. It only patches memory. If the game version is unknown it changes nothing. */
#include <windows.h>
#include <stdio.h>
#include <stdint.h>
typedef uint8_t u8; typedef void (*Mueve)(u8 *); typedef void (*Rayo)(void *);
static wchar_t base[MAX_PATH], ini[MAX_PATH]; static int *px, *py; static Mueve orig; static Rayo rayo; static float fx, fy, vel = 1, kx = 1; static int ux = -9999, uy = -9999, ox = 4, oy = 5; static DWORD hora; static int oA, oB, oX, oS;
static void di(const char *f, ...) { wchar_t p[MAX_PATH]; swprintf(p, MAX_PATH, L"%ls.log", base); FILE *h = _wfopen(p, L"a"); if (h) { va_list a; va_start(a, f); vfprintf(h, f, a); va_end(a); fputc('\n', h); fclose(h); } }
static u8 *busca(const char *s, int *n) {
  u8 *b = (u8 *)GetModuleHandleW(NULL), *r = NULL; IMAGE_NT_HEADERS *nt = (IMAGE_NT_HEADERS *)(b + ((IMAGE_DOS_HEADER *)b)->e_lfanew); IMAGE_SECTION_HEADER *t = IMAGE_FIRST_SECTION(nt); int p[64], k = 0; *n = 0;
  while (*s) { if (*s == ' ') { s++; continue; } if (*s == '?') { p[k++] = -1; s++; } else { p[k++] = (int)strtol(s, (char **)&s, 16); } }
  u8 *a = b + t->VirtualAddress, *f = a + t->Misc.VirtualSize - k; for (; a < f; a++) { if (*a != p[0]) continue; int i = 1; while (i < k && (p[i] < 0 || a[i] == p[i])) i++; if (i == k) { if (!r) r = a; ++*n; } } return r;
}
static float limite(float v, float m) { return v < 0 ? 0 : v > m ? m : v; }
/* The window keeps showing the Windows cursor on top of the game's own arrow: hide it over the game */
static float razon = .5625f; static HWND vent; static WNDPROC antesW; static int sigue = 1, quieto; static POINT ult = {-99999, -99999};
static UINT aviso;
static LRESULT CALLBACK proc(HWND w, UINT m, WPARAM a, LPARAM b) { if (m == aviso && aviso) { CURSORINFO c = {sizeof c}; if (GetForegroundWindow() == w && GetCursorInfo(&c) && (c.flags & CURSOR_SHOWING)) { SetCursor(NULL); for (int i = 0; i < 20 && ShowCursor(FALSE) >= 0; i++); } return 0; } if (m == WM_SETCURSOR && LOWORD(b) == HTCLIENT) { SetCursor(NULL); return TRUE; } return IsWindowUnicode(w) ? CallWindowProcW(antesW, w, m, a, b) : CallWindowProcA(antesW, w, m, a, b); }
static BOOL CALLBACK mira(HWND w, LPARAM p) { DWORD id = 0; RECT r; wchar_t k[40] = L""; GetClassNameW(w, k, 40); GetWindowThreadProcessId(w, &id); if (id == GetCurrentProcessId() && !wcsstr(k, L"Console") && IsWindowVisible(w) && !GetWindow(w, GW_OWNER) && GetClientRect(w, &r) && r.right >= 640 && r.bottom >= 360) { *(HWND *)p = w; return FALSE; } return TRUE; }
/* The cursor stays where it was when the mouse is still (or the controller is in use), so it is checked all the time, also while playing */
/* [Pointer] TestX / TestY (pixels): puts the mouse there, to measure what the game selects */
static void ensayo(void) { static int a = -1, b = -1; int x = GetPrivateProfileIntW(L"Pointer", L"TestX", -1, ini), y = GetPrivateProfileIntW(L"Pointer", L"TestY", -1, ini); if (x < 0 || y < 0 || (x == a && y == b)) return; a = x; b = y; POINT p = {x, y}; if (GetForegroundWindow() == vent) { ClientToScreen(vent, &p); SetCursorPos(p.x, p.y); } else a = -1; }
static DWORD WINAPI vigila(void *x) {
  (void)x; aviso = RegisterWindowMessageW(L"AC-Rogue-Menu-Pointer"); for (;; Sleep(250)) { if (vent && !IsWindow(vent)) vent = NULL; if (!vent) { HWND w = NULL; EnumWindows(mira, (LPARAM)&w); if (!w) continue; RECT r; GetClientRect(w, &r); WNDPROC a = (WNDPROC)(IsWindowUnicode(w) ? GetWindowLongPtrW(w, GWLP_WNDPROC) : GetWindowLongPtrA(w, GWLP_WNDPROC)); if (a != proc) { antesW = a; if (IsWindowUnicode(w)) SetWindowLongPtrW(w, GWLP_WNDPROC, (LONG_PTR)proc); else SetWindowLongPtrA(w, GWLP_WNDPROC, (LONG_PTR)proc); } vent = w; di("window %ldx%ld", r.right, r.bottom); } if (GetForegroundWindow() == vent) PostMessageW(vent, aviso, 0, 0); ensayo(); } return 0;
}
static void mueve(u8 *m) {
  if (m[oA] || m[oB]) { orig(m); ux = -9999; return; } DWORD t = GetTickCount();
  int dx = *(int *)(m + oX), dy = *(int *)(m + oX + 4), s = *(int *)(m + oS); RECT r; POINT p;
  /* the arrow goes exactly where the Windows pointer is */
  if (sigue && vent && GetForegroundWindow() == vent && GetCursorPos(&p) && GetClientRect(vent, &r) && r.right > 0 && r.bottom > 0) {
    if (p.x != ult.x || p.y != ult.y) { ult = p; quieto = 0; ScreenToClient(vent, &p); fx = limite(640 + (p.x - r.right * .5f) * 1280.f * (razon < .5625f || r.right * 9 <= r.bottom * 16 ? 1.f / r.right : 9.f / 16 / r.bottom), 1279.9f); fy = limite(p.y * 720.f / r.bottom, 719.9f); ux = (int)fx - ox; uy = (int)fy - oy; *px = ux < 0 ? 0 : ux; *py = uy < 0 ? 0 : uy; ux = *px; uy = *py; return; }
    if (!dx && !dy) return; if (++quieto < 6) return;
  }
  if (!dx && !dy) return;
  if (t - hora > 1000) { hora = t; HWND w = GetForegroundWindow(); DWORD id = 0; GetWindowThreadProcessId(w, &id); if (id == GetCurrentProcessId() && GetClientRect(w, &r) && r.right > 0 && r.bottom > 0) kx = (16.f / 9.f) / ((float)r.right / r.bottom); }
  if (*px != ux || *py != uy) { fx = *px + .5f; fy = *py + .5f; }
  fx = limite(fx + dx * s * .1f * vel * kx, 1279.9f); fy = limite(fy + dy * s * .1f * vel, 719.9f); *px = ux = (int)fx; *py = uy = (int)fy;
}
typedef u8 *(*Vista)(void *); static Vista vista; static void **duena; static float ancho = 1; static DWORD hora2; 
static float num(const wchar_t *k, const wchar_t *d, const wchar_t *i) { wchar_t t[32]; GetPrivateProfileStringW(L"Pointer", k, d, t, 32, i); return (float)_wtof(t); }
static void punta(void *a) {
  int x = *px, y = *py; DWORD t = GetTickCount();
  /* On screens wider than 16:9 the game looks for the tile as if the screen were 16:9, so it selects further out than the arrow */
  if (t - hora2 > 1000) { hora2 = t; static float u; u8 *v = *duena ? vista(*duena) : NULL; if (v) { float *m = (float *)(v + 0x100); float q = m[5] != 0 ? m[0] / m[5] : 0; if (q > .1f && q < 2) { razon = q; if (q != u) { u = q; di("view ratio %.4f", q); } } } ancho = num(L"Width", L"0", ini); if (!(ancho > .3f && ancho < 3)) ancho = razon < .5625f ? razon / .5625f : 1; }
  static int ax, ay; if (x != ax || y != ay) { ax = x; ay = y; if ((int)GetPrivateProfileIntW(L"Pointer", L"TestX", -1, ini) >= 0) { POINT c; GetCursorPos(&c); di("at %ld,%ld grid %d,%d", c.x, c.y, x, y); } }
  int nx = (int)(640 + (x + ox - 640) * ancho + .5f), ny = y + oy; *px = nx < 0 ? 0 : nx > 1279 ? 1279 : nx; *py = ny > 719 ? 719 : ny; rayo(a); *px = x; *py = y;
}
static u8 *cerca(u8 *q) { SYSTEM_INFO i; GetSystemInfo(&i); for (uintptr_t d = i.dwAllocationGranularity; d < 0x70000000; d += i.dwAllocationGranularity) { u8 *r = VirtualAlloc(q - d - ((uintptr_t)q % i.dwAllocationGranularity), 4096, MEM_COMMIT | MEM_RESERVE, PAGE_EXECUTE_READWRITE); if (r) return r; } return NULL; }
static int salto(u8 *p, void *a) { p[0] = 0xff; p[1] = 0x25; memset(p + 2, 0, 4); memcpy(p + 6, &a, 8); return 14; }
static void escribe(u8 *p, const void *b, int n) { DWORD o; if (VirtualProtect(p, n, PAGE_EXECUTE_READWRITE, &o)) { memcpy(p, b, n); VirtualProtect(p, n, o, &o); FlushInstructionCache(GetCurrentProcess(), p, n); } }
static void pon(void) {
  wchar_t i[MAX_PATH], g[MAX_PATH]; swprintf(i, MAX_PATH, L"%ls.ini", base); swprintf(g, MAX_PATH, L"%ls.log", base); DeleteFileW(g); if (!GetPrivateProfileIntW(L"Pointer", L"Enabled", 1, i)) return;
  vel = num(L"Speed", L"1.0", i); if (!(vel >= .1f && vel <= 5)) vel = 1; sigue = GetPrivateProfileIntW(L"Pointer", L"Follow", 1, i); ox = (int)num(L"TipX", L"4", i); oy = (int)num(L"TipY", L"5", i); if (ox < 0 || ox > 20) ox = 4; if (oy < 0 || oy > 20) oy = 5;
  int a, b, c; u8 *f = busca("48 83 EC 28 80 B9 ? ? 02 00 00 4C 8B C1 0F 85 ? ? ? ? 80 B9 ? ? 02 00 00 0F 85 ? ? ? ? 8B 81 ? ? 02 00 45 33 C9 85 C0 74 38 8B 91 ? ? 02 00", &a); u8 *y = busca("8B 05 ? ? ? ? 03 C2 85 C0 41 0F 4E C1 3B C1 0F 4D C1 89 05", &b); u8 *r = busca("3B 05 ? ? ? ? 74 05 E8 ? ? ? ? 48 8B 4C 24 40 8B 44 24 48 48 8D 54 24 30", &c);
  if (a != 1 || b != 1 || c != 1) { di("unknown game version (%d %d %d): nothing changed", a, b, c); return; }
  oA = *(int *)(f + 6); oB = *(int *)(f + 22); oX = *(int *)(f + 35); oS = *(int *)(f + 48);
  py = (int *)(y + 6 + *(int *)(y + 2)); px = py - 1; if ((int *)(r + 6 + *(int *)(r + 2)) != py) { di("addresses do not match: nothing changed"); return; }
  u8 *z = cerca(f); if (!z) { di("no memory near the game"); return; }
  memcpy(z, f, 14); salto(z + 14, f + 14); orig = (Mueve)(void *)z; u8 *w = z + 64; salto(w, (void *)punta); u8 *l = r + 8; rayo = (Rayo)(void *)(l + 5 + *(int *)(l + 1)); u8 *q = (u8 *)(void *)rayo; if (q[0x13] != 0x48 || q[0x14] != 0x8b || q[0x15] != 0x0d || q[0x1a] != 0xe8) { di("unknown view: nothing changed"); return; } duena = (void **)(q + 0x1a + *(int *)(q + 0x16)); vista = (Vista)(void *)(q + 0x1f + *(int *)(q + 0x1b)); wcscpy(ini, i);
  u8 j[14]; salto(j, (void *)mueve); escribe(f, j, 14); int64_t d = w - (l + 5); if (d == (int32_t)d) { int32_t e = (int32_t)d; escribe(l + 1, &e, 4); }
  if (sigue) CloseHandle(CreateThread(NULL, 0, vigila, NULL, 0, NULL));
  di("ready: speed %.2f, tip %d,%d (%x %x %x)", vel, ox, oy, oA, oX, oS);
}
BOOL WINAPI DllMain(HINSTANCE h, DWORD r, LPVOID x) { (void)x; if (r != DLL_PROCESS_ATTACH) return TRUE; DisableThreadLibraryCalls(h); GetModuleFileNameW(h, base, MAX_PATH); wchar_t *e = wcsrchr(base, L'.'); if (e) *e = 0; pon(); return TRUE; }
