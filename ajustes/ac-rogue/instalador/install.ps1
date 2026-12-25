# Rogue Overhaul: installer, check and uninstaller. Plain text: open it and read what it does.
# It only copies the files of this package next to ACC.exe. No downloads, ACC.exe is not modified and nothing is deleted without a copy.
param([string]$Game, [ValidateSet('', 'install', 'check', 'uninstall')][string]$Do = '', [switch]$Quiet)
$ErrorActionPreference = 'Stop'
$Version = '2.11.0'
$Pkg = Split-Path (Split-Path $MyInvocation.MyCommand.Path)
$es = (Get-UICulture).TwoLetterISOLanguageName -eq 'es'
function T($en, $sp) { if ($es) { $sp } else { $en } }
function Ok($t) { Write-Host "  [OK] $t" -ForegroundColor Green }
function Bad($t) { Write-Host "  [!!] $t" -ForegroundColor Yellow }
function Say($t) { Write-Host "  $t" }
function Hash($f) { $s = [Security.Cryptography.SHA256]::Create(); $r = [IO.File]::Open($f, 'Open', 'Read', 'ReadWrite'); try { [BitConverter]::ToString($s.ComputeHash($r)) } finally { $r.Close() } }
function End($code) { if (-not $Quiet) { Write-Host ''; [void](Read-Host (T '  Press Enter to close' '  Pulsa Enter para cerrar')) }; exit $code }
function In($a, $b) { try { [IO.Path]::Combine($a, $b) } catch {} } # also for drives that are not connected now
function IsRogue($d) { $d -and [IO.File]::Exists((In $d 'ACC.exe')) -and [IO.File]::Exists((In $d 'DataPC_RiverValley.forge')) }

# ---- where the game is: Steam (every library) and Ubisoft Connect
function Find-Games {
  $c = @()
  foreach ($k in 'HKCU:\Software\Valve\Steam', 'HKLM:\SOFTWARE\WOW6432Node\Valve\Steam') {
    $v = Get-ItemProperty $k -ErrorAction SilentlyContinue
    foreach ($r in @($v.SteamPath, $v.InstallPath)) {
      if (-not $r) { continue }
      $c += In $r "steamapps\common\Assassin's Creed Rogue"
      $l = In $r 'steamapps\libraryfolders.vdf'
      if ([IO.File]::Exists($l)) { foreach ($m in [regex]::Matches([IO.File]::ReadAllText($l), '"path"\s+"([^"]+)"')) { $c += In $m.Groups[1].Value.Replace('\\', '\') "steamapps\common\Assassin's Creed Rogue" } }
    }
  }
  foreach ($k in 'HKLM:\SOFTWARE\WOW6432Node\Ubisoft\Launcher\Installs', 'HKLM:\SOFTWARE\Ubisoft\Launcher\Installs') {
    Get-ChildItem $k -ErrorAction SilentlyContinue | ForEach-Object { $c += (Get-ItemProperty $_.PSPath -ErrorAction SilentlyContinue).InstallDir }
  }
  foreach ($k in 'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*', 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*') {
    Get-ItemProperty $k -ErrorAction SilentlyContinue | Where-Object { $_.DisplayName -match 'Assassin.*Rogue' } | ForEach-Object { $c += $_.InstallLocation }
  }
  foreach ($d in [IO.DriveInfo]::GetDrives()) {
    if ($d.DriveType -ne 'Fixed' -or -not $d.IsReady) { continue }
    foreach ($s in "Program Files (x86)\Ubisoft\Ubisoft Game Launcher\games", "Ubisoft\Ubisoft Game Launcher\games", "Ubisoft Game Launcher\games", 'Games', 'Ubisoft', 'SteamLibrary\steamapps\common') { $c += In $d.Name "$s\Assassin's Creed Rogue" }
  }
  $seen = @{}
  foreach ($p in @($Pkg) + $c) { if (-not $p) { continue }; try { $f = [IO.Path]::GetFullPath($p).TrimEnd('\') } catch { continue }; if (-not $seen[$f.ToLower()]) { $seen[$f.ToLower()] = 1; if (IsRogue $f) { $f } } }
}
function Pick-Folder {
  Say (T 'I could not find the game by myself. Choose the folder that has ACC.exe.' 'No encontre el juego. Elige la carpeta donde esta ACC.exe.')
  if (-not $es) { Say 'Steam: right click the game > Manage > Browse local files.  Ubisoft Connect: Properties > Open folder.' } else { Say 'Steam: clic derecho en el juego > Administrar > Ver archivos locales.  Ubisoft Connect: Propiedades > Abrir carpeta.' }
  try { Add-Type -AssemblyName System.Windows.Forms; $w = New-Object Windows.Forms.FolderBrowserDialog; $w.Description = T 'The folder that has ACC.exe' 'La carpeta donde esta ACC.exe'; if ($w.ShowDialog() -eq 'OK') { return $w.SelectedPath } } catch { return (Read-Host (T '  Paste the folder here' '  Pega aqui la carpeta')).Trim('" ') }
}

Write-Host ''; Write-Host "  ROGUE OVERHAUL $Version" -ForegroundColor Red; Write-Host ''
if (-not (Test-Path -LiteralPath (Join-Path $Pkg 'plugins'))) { Bad (T 'The "plugins" folder is missing. Extract the whole zip and open INSTALL.bat again.' 'Falta la carpeta "plugins". Extrae todo el zip y vuelve a abrir INSTALL.bat.'); End 1 }
if (-not $Do) {
  if ($Quiet) { $Do = 'install' } else {
    Say (T '1. Install or update' '1. Instalar o actualizar'); Say (T '2. Check it (after playing once): is the map changing?' '2. Comprobar (despues de jugar una vez): cambia el mapa?'); Say (T '3. Uninstall' '3. Quitar'); Write-Host ''
    $a = Read-Host (T '  Type 1, 2 or 3 and press Enter' '  Escribe 1, 2 o 3 y pulsa Enter'); $Do = switch ($a.Trim()) { '2' { 'check' } '3' { 'uninstall' } '1' { 'install' } '' { 'install' } default { '' } }
    if (-not $Do) { Say (T 'Nothing was changed.' 'No se cambio nada.'); End 0 }
    Write-Host ''
  }
}
if ($Game) { $Game = $Game.Trim('" ').TrimEnd('\') } else {
  $g = @(Find-Games)
  if ($g.Count -gt 1 -and -not $Quiet) {
    Say (T 'The game is in more than one place. Which one do you play?' 'El juego esta en mas de un sitio. En cual juegas?'); for ($i = 0; $i -lt $g.Count; $i++) { Say "$($i + 1). $($g[$i])" }
    $a = Read-Host (T '  Number' '  Numero'); $n = 0; if (-not [int]::TryParse($a, [ref]$n) -or $n -lt 1 -or $n -gt $g.Count) { Say (T 'Nothing was changed.' 'No se cambio nada.'); End 0 }; $Game = $g[$n - 1]
  } elseif ($g.Count) { $Game = $g[0] } elseif (-not $Quiet) { $Game = Pick-Folder }
}
if ($Game -and (Test-Path -LiteralPath $Game -PathType Leaf)) { $Game = Split-Path $Game }
if (-not (IsRogue $Game)) { Bad (T "Assassin's Creed Rogue is not in that folder (ACC.exe). Nothing was changed." "Assassin's Creed Rogue no esta en esa carpeta (ACC.exe). No se cambio nada."); End 1 }
Say "$(T 'Game' 'Juego'): $Game"
$plug = Join-Path $Game 'plugins'; $back = Join-Path $Game '_RogueOverhaul_backup'; $dll = Join-Path $Game 'dinput8.dll'; $mine = @(Get-ChildItem -LiteralPath (Join-Path $Pkg 'plugins') -File | Where-Object { $_.Extension -ne '.log' })
$same = [IO.Path]::GetFullPath($Pkg).TrimEnd('\') -eq [IO.Path]::GetFullPath($Game).TrimEnd('\')
$names = 'AC-Rogue-Cheats', 'AC-Rogue-Menu-Background', 'AC-Rogue-Menu-Pointer', 'AC-Rogue-Sharp-Textures', 'AC-Rogue-Templar-Outfit', 'AC-Rogue-Controller', 'AC-Rogue-Red-Blades', 'AC.Rogue.PatchFix'
function Keep($f, $why) { $k = Join-Path $back $why; [void][IO.Directory]::CreateDirectory($k); $t = Join-Path $k (Split-Path $f -Leaf); $i = 1; while (Test-Path -LiteralPath $t) { $t = Join-Path $k ("$i-" + (Split-Path $f -Leaf)); $i++ }; [IO.File]::Move($f, $t) }

# ---- what the plugins themselves wrote
if ($Do -eq 'check') {
  $rep = @("Rogue Overhaul $Version", "ACC.exe: $((Get-Item -LiteralPath (Join-Path $Game 'ACC.exe')).Length) bytes, $((Get-Item -LiteralPath (Join-Path $Game 'ACC.exe')).LastWriteTime.ToString('yyyy-MM-dd'))"); $bad_ = 0
  if (-not (Test-Path -LiteralPath $dll)) { Bad (T 'dinput8.dll is missing: no plugin is being loaded. Use option 1.' 'Falta dinput8.dll: no se carga nada. Usa la opcion 1.'); $bad_++; $rep += 'dinput8.dll missing' }
  foreach ($m in $mine | Where-Object { $_.Extension -eq '.asi' }) { $f = Join-Path $plug $m.Name; $s = if (-not (Test-Path -LiteralPath $f)) { 'missing' } elseif ((Hash $f) -ne (Hash $m.FullName)) { 'other version' } else { 'ok' }; $rep += "$($m.Name): $s"; if ($s -eq 'ok') { Ok $m.Name } else { $bad_++; Bad "$($m.Name): $(if ($s -eq 'missing') { T 'missing. Use option 1.' 'falta. Usa la opcion 1.' } else { T 'an older version is still there. Use option 1.' 'sigue ahi una version vieja. Usa la opcion 1.' })" } }
  $l = Join-Path $plug 'AC-Rogue-Menu-Background.log'
  if (Test-Path -LiteralPath (Join-Path $plug 'AC-Rogue-Menu-Background.asi')) {
    if (-not (Test-Path -LiteralPath $l)) { $bad_++; Bad (T 'The map plugin has never run. Play once (open the map) and check again. If it stays like this, your antivirus or another dinput8.dll is stopping it.' 'El complemento del mapa no ha arrancado nunca. Juega una vez (abre el mapa) y comprueba de nuevo. Si sigue igual, lo frena tu antivirus u otro dinput8.dll.') }
    else {
      $s = [IO.File]::Open($l, 'Open', 'Read', 'ReadWrite'); $r = New-Object IO.StreamReader($s); $t = $r.ReadToEnd(); $r.Close(); $q = @([regex]::Matches($t, '(?m)^map: .*$') | ForEach-Object { $_.Value.Trim() }) | Select-Object -Last 1
      if ($q -match 'chart ON') { Ok (T 'The map is being changed to the nautical chart.' 'El mapa se esta cambiando a la carta nautica.') } elseif ($q -match 'ChartMinimap') { $bad_++; Bad (T 'The map is switched off in plugins\AC-Rogue-Menu-Background.ini (ChartMinimap). Option 1 turns it on.' 'El mapa esta apagado en plugins\AC-Rogue-Menu-Background.ini (ChartMinimap). La opcion 1 lo enciende.') } elseif ($q -match 'NOT changed|could not') { $bad_++; Bad $q } else { Bad (T 'No map has been on screen yet. Load your game, look at the minimap and check again.' 'Aun no ha salido ningun mapa. Carga tu partida, mira el minimapa y comprueba de nuevo.') }
    }
  }
  foreach ($n in $names) { $l = Join-Path $plug "$n.log"; if (Test-Path -LiteralPath $l) { $s = [IO.File]::Open($l, 'Open', 'Read', 'ReadWrite'); $r = New-Object IO.StreamReader($s); $rep += "`r`n== $n.log"; $rep += ($r.ReadToEnd() -split "`r?`n" | Where-Object { $_ } | Select-Object -First 60); $r.Close() } }
  $txt = ($rep -join "`r`n").Replace($Game, '<game>'); if ($env:USERNAME) { $txt = $txt -replace [regex]::Escape($env:USERNAME), '<user>' }
  $o = Join-Path $Pkg 'RogueOverhaul-report.txt'; try { [IO.File]::WriteAllText($o, $txt) } catch { $o = Join-Path $env:TEMP 'RogueOverhaul-report.txt'; [IO.File]::WriteAllText($o, $txt) }
  Write-Host ''; if ($bad_) { Say "$(T 'If it still fails, send me this file' 'Si sigue fallando, mandame este archivo'): $o" } else { Say (T 'Everything is fine.' 'Todo esta bien.') }; End 0
}

# ---- the game closed, and permission to write
for ($i = 0; Get-Process ACC -ErrorAction SilentlyContinue; $i++) { if ($Quiet -or $i -gt 4) { Bad (T 'The game is open. Close it and try again.' 'El juego esta abierto. Cierralo y vuelve a intentarlo.'); End 1 }; [void](Read-Host (T '  The game is open. Close it and press Enter' '  El juego esta abierto. Cierralo y pulsa Enter')) }
$can = $true; try { $p = Join-Path $Game ('ro-' + [guid]::NewGuid().ToString('N')); [IO.File]::WriteAllText($p, ''); [IO.File]::Delete($p) } catch { $can = $false }
if (-not $can) {
  if (([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator) -or $Quiet) { Bad (T 'Windows does not let me write in that folder.' 'Windows no me deja escribir en esa carpeta.'); End 1 }
  Say (T 'Windows asks for permission to write in that folder. Accept it to go on.' 'Windows pide permiso para escribir en esa carpeta. Acepta para seguir.')
  try { Start-Process powershell.exe -Verb RunAs -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$($MyInvocation.MyCommand.Path)`" -Do $Do -Game `"$Game`"" } catch { Bad (T 'Without permission nothing can be installed. Nothing was changed.' 'Sin permiso no se puede instalar. No se cambio nada.'); End 1 }
  exit 0
}

if ($Do -eq 'uninstall') {
  $u = Join-Path $plug 'AC-Rogue-Templar-Outfit.undo'
  if ((Test-Path -LiteralPath $u) -and (Test-Path -LiteralPath (Join-Path $plug 'AC-Rogue-Templar-Outfit.asi'))) {
    $k = Join-Path $plug 'AC-Rogue-Templar-Outfit.ini'; $t = if (Test-Path -LiteralPath $k) { [IO.File]::ReadAllText($k) } else { "[Outfit]`r`nEnabled = 1`r`n" }; [IO.File]::WriteAllText($k, ($t -replace '(?m)^\s*Enabled\s*=\s*\d+', 'Enabled = 0'))
    Bad (T 'The Templar outfit has to come off first: start the game once, close it, and choose Uninstall again.' 'Primero hay que quitar el traje templario: abre el juego una vez, cierralo y elige Quitar otra vez.'); End 0
  }
  $n = 0; if (Test-Path -LiteralPath $plug) { foreach ($f in Get-ChildItem -LiteralPath $plug -File) { if ($f.Extension -in '.undo', '.png', '.jpg', '.jpeg', '.bmp' -and $f.Name -notlike '*-Story.*') { continue }; foreach ($x in $names) { if ($f.Name -eq "$x$($f.Extension)" -or $f.Name -like "$x-Story.*" -or $f.Name -like "$x.*.log" -or $f.Name -like "$x.*.dmp") { [IO.File]::Delete($f.FullName); $n++; break } } } }
  $left = @(Get-ChildItem -LiteralPath $plug -Filter *.asi -ErrorAction SilentlyContinue).Count + @(Get-ChildItem -LiteralPath $Game -Filter *.asi -ErrorAction SilentlyContinue).Count
  $src = Join-Path $Pkg 'dinput8.dll'; if (-not $left -and -not $same -and (Test-Path -LiteralPath $dll) -and (Test-Path -LiteralPath $src) -and (Hash $dll) -eq (Hash $src)) { [IO.File]::Delete($dll); $h = Join-Path $Game 'dinput8Hooked.dll'; if (Test-Path -LiteralPath $h) { [IO.File]::Move($h, $dll) } }
  if ((Test-Path -LiteralPath $plug) -and -not (Get-ChildItem -LiteralPath $plug)) { [IO.Directory]::Delete($plug) }
  Ok "$(T 'Removed. The game is as it was' 'Quitado. El juego queda como estaba') ($n)"; End 0
}

# ---- install
[void][IO.Directory]::CreateDirectory($plug)
# copies in the wrong place load too, or load instead of the new ones
$lost = 0; foreach ($d in $Game, (Join-Path $Game 'scripts'), (Join-Path $Game 'update'), (Join-Path $plug 'plugins')) { foreach ($x in $names) { $f = Join-Path $d "$x.asi"; if (Test-Path -LiteralPath $f) { Keep $f 'wrong-place'; $lost++ } } }
if ($lost) { Ok "$(T 'Old copies in the wrong folder, set aside' 'Copias viejas en la carpeta equivocada, apartadas'): $lost" }
$old = 0
foreach ($m in $mine) {
  $t = Join-Path $plug $m.Name
  if (-not $same) {
    if ((Test-Path -LiteralPath $t) -and $m.Extension -eq '.ini') { continue } # your settings stay
    if ((Test-Path -LiteralPath $t) -and (Hash $t) -ne (Hash $m.FullName)) { $old++; (Get-Item -LiteralPath $t).IsReadOnly = $false }
    [IO.File]::Copy($m.FullName, $t, $true)
    if ((Hash $t) -ne (Hash $m.FullName)) { Bad "$(T 'It was not copied well' 'No se copio bien'): $($m.Name)"; End 1 }
  }
  Unblock-File -LiteralPath $t -ErrorAction SilentlyContinue
}
$src = Join-Path $Pkg 'dinput8.dll'
if (-not $same) {
  if ((Test-Path -LiteralPath $dll) -and (Hash $dll) -ne (Hash $src)) {
    $v = (Get-Item -LiteralPath $dll).VersionInfo
    if ("$($v.ProductName) $($v.FileDescription) $($v.InternalName)" -match 'ASI.?Loader') { Ok (T 'You already have a loader for plugins: kept' 'Ya tienes un cargador de complementos: se conserva') }
    else { $h = Join-Path $Game 'dinput8Hooked.dll'; if (Test-Path -LiteralPath $h) { Keep $dll 'other-dinput8' } else { [IO.File]::Move($dll, $h) }; [IO.File]::Copy($src, $dll, $true); Ok (T 'Another mod had a dinput8.dll: both work now (it is dinput8Hooked.dll)' 'Otro mod tenia un dinput8.dll: ahora funcionan los dos (es dinput8Hooked.dll)') }
  } elseif (-not (Test-Path -LiteralPath $dll)) { [IO.File]::Copy($src, $dll, $true) }
}
Unblock-File -LiteralPath $dll -ErrorAction SilentlyContinue
# the map on, whatever an older ini said
$k = Join-Path $plug 'AC-Rogue-Menu-Background.ini'
if ((Test-Path -LiteralPath $k) -and ($mine.Name -contains 'AC-Rogue-Menu-Background.asi')) { $t = [IO.File]::ReadAllText($k); $n = $t -replace '(?m)^(\s*ChartMinimap\s*=\s*)0+(\.0*)?\s*$', '${1}1'; if ($t -notmatch '(?m)^\s*ChartMinimap\s*=') { $n = $t.TrimEnd() + "`r`n`r`n[HUD]`r`nChartMinimap = 1`r`n" }; if ($n -ne $t) { [IO.File]::WriteAllText($k, $n) } }
foreach ($n in $names) { $l = Join-Path $plug "$n.log"; if (Test-Path -LiteralPath $l) { try { [IO.File]::Delete($l) } catch {} } }
foreach ($m in $mine | Where-Object { $_.Extension -eq '.asi' }) { if (-not (Test-Path -LiteralPath (Join-Path $plug $m.Name))) { Bad "$(T 'Your antivirus removed' 'Tu antivirus ha quitado') $($m.Name)"; End 1 }; Ok $m.Name }
if ($old) { Ok "$(T 'Older files replaced' 'Archivos viejos reemplazados'): $old" }
Write-Host ''; Write-Host "  $(T 'INSTALLED. Open the game as always.' 'INSTALADO. Abre el juego como siempre.')" -ForegroundColor Green
if ($mine.Name -contains 'AC-Rogue-Menu-Background.asi') { Say (T 'The map and the minimap change by themselves: there is nothing to turn on.' 'El mapa y el minimapa cambian solos: no hay que activar nada.') }
if ($mine.Name -contains 'AC-Rogue-Cheats.asi') { Say (T 'F1, or Back + Start on the controller, opens the debug menu.' 'F1, o Back + Start en el mando, abre el menu debug.') }
Say (T 'If something does not change, open INSTALL.bat again and choose 2.' 'Si algo no cambia, abre INSTALL.bat otra vez y elige 2.')
End 0
