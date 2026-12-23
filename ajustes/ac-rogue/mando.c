/* Controller reconnect for Assassin's Creed Rogue, PC (MIT, RFC12).
 * Once a controller turns off, the game only looks for it again at the instant Windows announces a new device. If the controller needs a
 * moment to be ready, it is lost until the game restarts. This keeps the game looking for it, twice a second per slot so it costs nothing.
 * The game already changes between controller and keyboard by itself with whichever is used last. Memory only; on an unknown version it changes nothing.
 * Build: x86_64-w64-mingw32-gcc -O2 -s -shared -static mando.c -o AC-Rogue-Controller.asi */
#include <windows.h>
#include <stdio.h>
#include <string.h>
typedef unsigned char u8; typedef DWORD (WINAPI *Lee)(DWORD, void *);
static wchar_t base[MAX_PATH]; static Lee viejo; static volatile LONG esta[4]; static DWORD hora[4];
static void di(const char *f, ...) { wchar_t p[MAX_PATH]; _snwprintf(p, MAX_PATH, L"%ls.log", base); FILE *h = _wfopen(p, L"a"); if (h) { SYSTEMTIME t; GetLocalTime(&t); fprintf(h, "%02d:%02d:%02d ", t.wHour, t.wMinute, t.wSecond); va_list a; va_start(a, f); vfprintf(h, f, a); va_end(a); fputc('\n', h); fclose(h); } }
static DWORD WINAPI lee(DWORD i, void *s) {
  if (i > 3) return viejo(i, s);
  DWORD t = GetTickCount(); if (!esta[i] && hora[i] && t - hora[i] < 500 + i * 60) return ERROR_DEVICE_NOT_CONNECTED;
  hora[i] = t ? t : 1; DWORD r = viejo(i, s);
#ifdef LAB
  { static DWORD u; static int no; static long n; wchar_t p[MAX_PATH]; n++; if (t - u > 250) { u = t; _snwprintf(p, MAX_PATH, L"%ls.off", base); int a = GetFileAttributesW(p) != INVALID_FILE_ATTRIBUTES; if (a != no) di("lab off=%d after %ld reads", no = a, n); n = 0; } if (no) r = ERROR_DEVICE_NOT_CONNECTED; }
#endif
  LONG e = r == ERROR_SUCCESS; if (InterlockedExchange(&esta[i], e) != e) di("controller %lu %s", i + 1, e ? "connected" : "disconnected"); return r;
}
/* cmp byte [rax+0Eh],0 / jne poll / test dil,dil / jne poll : only looks again when Windows has just announced a device */
static u8 *busca(void) { static const short P[] = {0x80, 0x78, 0x0e, 0, 0x75, 0x1c, 0x40, 0x84, 0xff, 0x75, 0x17, 0x48, 0x8b, 0x03, 0x48, 0x8b, 0xcb, 0xff, 0x90}; u8 *b = (u8 *)GetModuleHandleW(NULL), *r = NULL; IMAGE_NT_HEADERS *nt = (IMAGE_NT_HEADERS *)(b + ((IMAGE_DOS_HEADER *)b)->e_lfanew); IMAGE_SECTION_HEADER *t = IMAGE_FIRST_SECTION(nt); u8 *a = b + t->VirtualAddress, *f = a + t->Misc.VirtualSize - 19; int n = 0; for (; a < f; a++) { int i = 0; if (*a != 0x80) continue; while (i < 19 && a[i] == P[i]) i++; if (i == 19) { r = a; n++; } } return n == 1 ? r : NULL; }
static void **tabla(void) {
  u8 *b = (u8 *)GetModuleHandleW(NULL); IMAGE_NT_HEADERS *nt = (IMAGE_NT_HEADERS *)(b + ((IMAGE_DOS_HEADER *)b)->e_lfanew); IMAGE_IMPORT_DESCRIPTOR *d = (IMAGE_IMPORT_DESCRIPTOR *)(b + nt->OptionalHeader.DataDirectory[1].VirtualAddress);
  for (; d->Name; d++) if (!_strnicmp((char *)b + d->Name, "xinput", 6)) { IMAGE_THUNK_DATA *o = (IMAGE_THUNK_DATA *)(b + d->OriginalFirstThunk), *p = (IMAGE_THUNK_DATA *)(b + d->FirstThunk); for (; o->u1.Ordinal; o++, p++) if (IMAGE_SNAP_BY_ORDINAL(o->u1.Ordinal) ? IMAGE_ORDINAL(o->u1.Ordinal) == 2 : !strcmp(((IMAGE_IMPORT_BY_NAME *)(b + o->u1.AddressOfData))->Name, "XInputGetState")) return (void **)&p->u1.Function; } return NULL;
}
BOOL WINAPI DllMain(HINSTANCE h, DWORD r, LPVOID x) {
  (void)x; if (r != DLL_PROCESS_ATTACH) return TRUE; DisableThreadLibraryCalls(h); GetModuleFileNameW(h, base, MAX_PATH); wchar_t *e = wcsrchr(base, L'.'), g[MAX_PATH]; if (e) *e = 0; _snwprintf(g, MAX_PATH, L"%ls.log", base); DeleteFileW(g);
  u8 *p = busca(); void **t = tabla(); DWORD o; if (!p || !t) { di("unknown game version: nothing changed"); return TRUE; }
  if (!VirtualProtect(t, 8, PAGE_READWRITE, &o)) return TRUE; viejo = (Lee)*t; *t = (void *)lee; VirtualProtect(t, 8, o, &o);
#ifndef SINPARCHE
  if (VirtualProtect(p + 4, 1, PAGE_EXECUTE_READWRITE, &o)) { p[4] = 0xEB; VirtualProtect(p + 4, 1, o, &o); FlushInstructionCache(GetCurrentProcess(), p, 8); }
#endif
  di("ready"); return TRUE;
}
