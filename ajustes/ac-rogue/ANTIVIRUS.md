> **Rogue Overhaul now has its own repository.** The current version of this page is [here](https://github.com/RFC12/Assassins-Creed-Rogue-Overhaul/blob/main/ANTIVIRUS.md).

# "Trojan:Win32/Wacatac.B!ml": what it is and how to check the files

Windows Defender can flag some plugins of Rogue Overhaul, most often `AC-Rogue-Red-Blades.asi` and `AC-Rogue-Menu-Background.asi`. The `!ml` at the end means that no known virus was matched: it is the guess of an automatic model. These files look unusual to it because they are small, not signed, new, and they do what every mod of this kind does: load inside the game and change what it draws.

What they do **not** do: connect to the internet, run commands, start with Windows, or touch anything outside the game. The two above only use `KERNEL32`, `USER32` and `msvcrt`; none of the plugins loads a network library. The debug menu listens on a pipe of your own PC, closed to other computers, so that the Rogue Overhaul app can switch the cheats. You don't have to take our word for it.

## Check it yourself

**1. Read the source.** Each plugin is one or a few files of C:

| File | Source |
| --- | --- |
| `AC-Rogue-Red-Blades.asi` | [`hojas/hojas.c`](hojas/hojas.c) |
| `AC-Rogue-Menu-Background.asi` | [`fondo/`](fondo) |
| `AC-Rogue-Menu-Pointer.asi` | [`puntero.c`](puntero.c) |
| `AC-Rogue-Templar-Outfit.asi` | [`traje/`](traje) |
| `AC-Rogue-Cheats.asi` | [`trucos/`](trucos) |

**2. Build it and compare.** Since 2.11.0 the same source gives the same file, byte by byte. On Ubuntu 24.04:

```
sudo apt install gcc-mingw-w64-x86-64 libz-mingw-w64-dev
sh compila.sh /tmp/check
```

It prints the SHA-256 of each file (the debug menu has its own script, `trucos/haz.sh`, and needs an `ACC.exe` to take its landmarks from). They have to be these:

```
47917279dba28d30edbcd062538c66fb5616e6e216ce77f4bee2c4fabb4a9826  AC-Rogue-Red-Blades.asi
b0775785cd6b35f14ddaa263bea7aeba61e74b4c590483d9af93ade074587947  AC-Rogue-Menu-Background.asi
acfba77b43b5f366f67aa8d8d775a8e7d0a971602d47590dbfd24c7937dcbd9f  AC-Rogue-Templar-Outfit.asi
bac634fdea348df1fb1550575321b1a2c8f5f0d6121684a7b5612593171edc1f  AC-Rogue-Menu-Pointer.asi
ab986da0f50eb13f81ef46947a8326cef161a46ff013a329f2cc1005b48ecb3a  AC-Rogue-Cheats.asi
```

**3. The 2.9.0 and 2.10.0 files.** They carry the date they were built, so they can't come out identical. Built again from [the source of `rogue-v2.10.0`](https://github.com/RFC12/Latinizalo/tree/rogue-v2.10.0/ajustes/ac-rogue), only 9 bytes change in each: the date (twice) and the checksum that depends on it. All the code is the same.

| File | SHA-256 | VirusTotal, 25 December 2026 |
| --- | --- | --- |
| `AC-Rogue-Red-Blades.asi` | `ffea97dc…20fb374` | [1 of 70](https://www.virustotal.com/gui/file/ffea97dcec2466283d76d4944f36a4d567345484938ec165d9d90699720fb374), only Microsoft |
| `AC-Rogue-Menu-Background.asi` | `c484d688…7f610ee` | [1 of 66](https://www.virustotal.com/gui/file/c484d68895a53e7be71007387aeae75ab32d7bd281d65e72778256eaf7f610ee), only Microsoft |

**4. The files of 2.11.0 and 2.11.1.** On VirusTotal, 25 December 2026, no engine flags the [Menu background](https://www.virustotal.com/gui/file/b0775785cd6b35f14ddaa263bea7aeba61e74b4c590483d9af93ade074587947), and only Microsoft flags the [Red blades](https://www.virustotal.com/gui/file/47917279dba28d30edbcd062538c66fb5616e6e216ce77f4bee2c4fabb4a9826), with the same guess.

If you are not comfortable with a file, don't run it: every part works without the others.
