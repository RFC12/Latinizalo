# DmC All in One Fix: finds the game, copies the plugins and sets your screen resolution. Works offline.
param([ValidateSet('install', 'uninstall')][string]$Action = 'install', [string]$Game, [string]$Config, [int]$Width, [int]$Height)
$ErrorActionPreference = 'Stop'
$es = (Get-UICulture).TwoLetterISOLanguageName -eq 'es'
function T($en, $sp) { if ($es) { $sp } else { $en } }
$files = 'dinput8.dll', 'DMC-DevilMayCry_ARFix.asi', 'DMC-DevilMayCry_ARFix.ini', 'DmC-Steam-Language-Fix.asi', 'DmC-Steam-Language-Fix.ini', 'DmC-Ultrawide-Movies-Menus.asi', 'DmC-Ultrawide-Movies-Menus.ini'
$logs = 'DMC-DevilMayCry_ARFix.log', 'DmC-Steam-Language-Fix.log', 'DmC-Ultrawide-Movies-Menus.log'
$src = Join-Path (Split-Path $PSScriptRoot) 'Binaries\Win32'
$exe = 'Binaries\Win32\DMC-DevilMayCry.exe'

function Find-Game {
  if (Test-Path -LiteralPath (Join-Path (Split-Path $PSScriptRoot) $exe)) { return (Split-Path $PSScriptRoot) }
  $roots = @()
  foreach ($k in 'HKCU:\Software\Valve\Steam', 'HKLM:\SOFTWARE\WOW6432Node\Valve\Steam') {
    $v = Get-ItemProperty $k -ErrorAction SilentlyContinue
    if ($v.SteamPath) { $roots += $v.SteamPath }; if ($v.InstallPath) { $roots += $v.InstallPath }
  }
  foreach ($r in @($roots)) {
    $vdf = Join-Path $r 'steamapps\libraryfolders.vdf'
    if (Test-Path -LiteralPath $vdf) { foreach ($m in [regex]::Matches([IO.File]::ReadAllText($vdf), '"path"\s+"([^"]+)"')) { $roots += $m.Groups[1].Value.Replace('\\', '\') } }
  }
  foreach ($r in $roots) { $d = Join-Path $r 'steamapps\common\DmC Devil May Cry'; if (Test-Path -LiteralPath (Join-Path $d $exe)) { return $d } }
}

function Set-Key([string]$file, [hashtable]$v) {
  $t = [IO.File]::ReadAllText($file)
  foreach ($k in $v.Keys) { $t = [regex]::Replace($t, "(?m)^($k[ \t]*=[ \t]*)[^\r\n]*", ('${1}' + $v[$k])) }
  [IO.File]::WriteAllText($file, $t)
}

function Get-Screen {
  Add-Type -TypeDefinition 'using System;using System.Runtime.InteropServices;public class Scr{[DllImport("user32.dll")]static extern IntPtr GetDC(IntPtr h);[DllImport("user32.dll")]static extern int ReleaseDC(IntPtr h,IntPtr d);[DllImport("gdi32.dll")]static extern int GetDeviceCaps(IntPtr d,int i);public static int[] Size(){IntPtr d=GetDC(IntPtr.Zero);int[] r={GetDeviceCaps(d,118),GetDeviceCaps(d,117)};ReleaseDC(IntPtr.Zero,d);return r;}}'
  [Scr]::Size()
}

try {
  if (-not $Game) { $Game = Find-Game }
  if (-not $Game) { $Game = (Read-Host (T 'Game not found. Paste the path of the "DmC Devil May Cry" folder' 'No encontre el juego. Pega la ruta de la carpeta "DmC Devil May Cry"')).Trim('" ') }
  if (-not (Test-Path -LiteralPath (Join-Path $Game $exe))) { throw (T "DMC-DevilMayCry.exe is not in: $Game" "DMC-DevilMayCry.exe no esta en: $Game") }
  if (Get-Process DMC-DevilMayCry -ErrorAction SilentlyContinue) { throw (T 'Close the game and try again.' 'Cierra el juego y vuelve a intentarlo.') }
  if (-not $Config) { $Config = Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'My Games\UnrealEngine3\DevilGame\QlocConfig.ini' }
  $dst = Join-Path $Game 'Binaries\Win32'; $bak = Join-Path $Game '_DmC-All-in-One-backup'; $same = [IO.Path]::GetFullPath($src).TrimEnd('\') -eq [IO.Path]::GetFullPath($dst).TrimEnd('\')

  if ($Action -eq 'uninstall') {
    if (-not $same -and -not (Test-Path -LiteralPath $bak)) { throw (T 'It is not installed.' 'No esta instalado.') }
    foreach ($f in $files + $logs) { [IO.File]::Delete((Join-Path $dst $f)) }
    if (Test-Path -LiteralPath $bak) { foreach ($f in Get-ChildItem -LiteralPath $bak -File) { $to = if ($f.Name -eq 'QlocConfig.ini') { $Config } else { Join-Path $dst $f.Name }; [IO.File]::Copy($f.FullName, $to, $true); [IO.File]::Delete($f.FullName) }; [IO.Directory]::Delete($bak) }
    Write-Host (T 'Removed. The game is back to how it was.' 'Quitado. El juego quedo como estaba.') -ForegroundColor Green; return
  }

  # The widescreen plugin needs windowed mode, so the game must have created its settings first.
  if (-not (Test-Path -LiteralPath $Config)) { throw (T 'Open the game once, close it, and run Install again.' 'Abre el juego una vez, cierralo y vuelve a ejecutar Install.') }
  $old = Join-Path $dst 'dinput8.dll'; $keep = $false
  if (-not $same -and (Test-Path -LiteralPath $old)) {
    if ((Get-Item -LiteralPath $old).VersionInfo.ProductName -notmatch 'ASI.?Loader') { throw (T 'Another mod already uses dinput8.dll. Remove it first.' 'Otro mod ya usa dinput8.dll. Quitalo antes.') }
    $keep = $true
  }
  if (-not $same) {
    # Whatever was there before the first install is kept and comes back on uninstall.
    if (-not (Test-Path -LiteralPath $bak)) {
      [void][IO.Directory]::CreateDirectory($bak)
      [IO.File]::Copy($Config, (Join-Path $bak 'QlocConfig.ini'), $true)
      foreach ($f in $files + 'DmC-21x9-ES.asi', 'DmC-21x9-ES.ini') { $p = Join-Path $dst $f; if (Test-Path -LiteralPath $p) { [IO.File]::Copy($p, (Join-Path $bak $f), $true) } }
    }
    foreach ($f in $files) { if ($keep -and $f -eq 'dinput8.dll') { continue }; [IO.File]::Copy((Join-Path $src $f), (Join-Path $dst $f), $true) }
    # Older plugin that hooks the same places.
    foreach ($f in 'DmC-21x9-ES.asi', 'DmC-21x9-ES.ini') { [IO.File]::Delete((Join-Path $dst $f)) }
  }
  if (-not $Width -or -not $Height) { $s = Get-Screen; $Width = $s[0]; $Height = $s[1] }
  # Borderless window at the screen resolution: looks like fullscreen and Alt+Tab is instant.
  Set-Key (Join-Path $dst 'DMC-DevilMayCry_ARFix.ini') @{ Width = $Width; Height = $Height; Borderless = 'true' }
  Set-Key $Config @{ ResWidth = $Width; ResHeight = $Height; Fullscreen = 'false' }

  Write-Host (T "Installed in: $Game" "Instalado en: $Game") -ForegroundColor Green
  Write-Host (T "Screen: ${Width}x$Height, borderless fullscreen" "Pantalla: ${Width}x$Height, completa sin bordes")
  Write-Host (T 'Language: the one you choose in Steam (DmC > Properties > Language).' 'Idioma: el que elijas en Steam (DmC > Propiedades > Idioma).')
} catch { Write-Host $_.Exception.Message -ForegroundColor Red; exit 1 }
