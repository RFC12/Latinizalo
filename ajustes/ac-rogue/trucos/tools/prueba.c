/* runs the search of the menu on an image of the game kept in a file. prueba.exe image positions.txt */
#include <windows.h>
#include <stdio.h>
typedef unsigned long long Q; typedef unsigned char B; static char dir[MAX_PATH];
static void nota(const char *f, ...) { va_list a; va_start(a, f); vprintf(f, a); va_end(a); puts(""); }
#define VERSION_MENU "test"
#define SIEMPRE 0
#define GetModuleHandleA(x) otroH(x)
static HMODULE img; static HMODULE otroH(const char *x);
#include "../obra/busca.h"
#undef GetModuleHandleA
static HMODULE otroH(const char *x) { return x ? GetModuleHandleA(x) : img; }
static B *copia; static Q ta, tn; static DWORD WINAPI luego(void *z) { (void)z; Sleep(4000); memcpy((void *)ta, copia, tn); return 0; }
static void cambiaFunciones(int cuantas) { int i; srand(5); for (i = 0; i < cuantas; i++) { int h = rand() % NHUELLA; Q x; int k; if (HUELLA[h].t == 3) continue; for (x = ta; x + HUELLA[h].n < ta + tn; x++) if (*(B *)x == (B)HUELLA[h].p[0] && casa(x, h)) { for (k = 0; k < HUELLA[h].n; k += 7) ((B *)x)[k] ^= 0x5a; break; } } }
int main(int n, char **v) { FILE *f = fopen(v[1], "rb"); long z; int c, mal = 0; unsigned r; fseek(f, 0, SEEK_END); z = ftell(f); rewind(f); img = VirtualAlloc(0, z, MEM_COMMIT | MEM_RESERVE, PAGE_READWRITE); fread(img, 1, z, f); fclose(f); deEntrada();
  /* tables hold absolute places: they move with the image */
  { Q p; for (p = (Q)img; p + 8 <= (Q)img + z; p += 8) if (*(Q *)p > 0x140001000ull && *(Q *)p < 0x140000000ull + z) *(Q *)p += (Q)img - 0x140000000ull; }
  { IMAGE_NT_HEADERS64 *N = (void *)(BASE + ((IMAGE_DOS_HEADER *)BASE)->e_lfanew); IMAGE_SECTION_HEADER *k = IMAGE_FIRST_SECTION(N); ta = BASE + k->VirtualAddress; tn = k->Misc.VirtualSize; }
  if (n > 3 && !strcmp(v[3], "tarde")) { copia = malloc(tn); memcpy(copia, (void *)ta, tn); for (Q x = 0; x < tn; x++) ((B *)ta)[x] ^= (B)(x * 31 + 7); CreateThread(0, 0, luego, 0, 0, 0); buscaTodo(); } else if (n > 3) { cambiaFunciones(atoi(v[3])); buscaTodo(); } else
  { DWORD t = GetTickCount(); c = intenta(); printf("missing %d, same %d, %lu ms\n", c, nIgual, GetTickCount() - t); }
  f = fopen(v[2], "r"); for (c = 0; c < NCOSA && fscanf(f, "%x", &r) == 1; c++) if (falta[c]) printf("  %llx missing\n", COSA[c].era); else if (DIR_[c] - (Q)img != r) { printf("  %llx WRONG: %llx instead of %x\n", COSA[c].era, DIR_[c] - (Q)img, r); mal++; } printf("%d checked, %d wrong\n", c, mal); return mal; }
