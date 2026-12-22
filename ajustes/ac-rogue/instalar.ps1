# Assassin's Creed Rogue (PC): 21:9, sin limite de 64 FPS y con VSync.
# Descarga PatchFix y Ultimate ASI Loader de sus publicaciones oficiales y comprueba su huella antes de copiar nada.
param([ValidateSet('instalar', 'quitar')][string]$Accion = 'instalar', [string]$Juego, [string]$Ajustes)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
$Archivos = @(
  @{ n = 'AC.Rogue.PatchFix.asi'; h = '02da4f9dd5056eb5188dfdd0062ccb89be15001a875456d6b3ad33c825d6d064'; u = 'https://github.com/playday3008/PatchFix/releases/download/ac-rogue/v3.5.1/AC.Rogue.PatchFix.asi' },
  @{ n = 'AC.Rogue.PatchFix.ini'; h = 'f098d7498c8e1f4f9c864be1e15ed9819010745fbc3ae059da45c16390caae9a'; u = 'https://github.com/playday3008/PatchFix/releases/download/ac-rogue/v3.5.1/AC.Rogue.PatchFix.ini' },
  @{ n = 'cargador.zip'; h = '67f8e8e775b8144301e69c38139ac231bf496a4dcc766c12e48d864eda8608d3'; u = 'https://github.com/ThirteenAG/Ultimate-ASI-Loader/releases/download/v10.1.4/Ultimate-ASI-Loader_x64.zip' }
)

function Buscar-Juego {
  $raices = @()
  foreach ($k in 'HKCU:\Software\Valve\Steam', 'HKLM:\SOFTWARE\WOW6432Node\Valve\Steam') {
    $v = Get-ItemProperty $k -ErrorAction SilentlyContinue
    if ($v.SteamPath) { $raices += $v.SteamPath } ; if ($v.InstallPath) { $raices += $v.InstallPath }
  }
  foreach ($r in @($raices)) {
    $vdf = Join-Path $r 'steamapps\libraryfolders.vdf'
    if (Test-Path -LiteralPath $vdf) { foreach ($m in [regex]::Matches([IO.File]::ReadAllText($vdf), '"path"\s+"([^"]+)"')) { $raices += $m.Groups[1].Value.Replace('\\', '\') } }
  }
  foreach ($r in $raices) { $d = Join-Path $r "steamapps\common\Assassin's Creed Rogue"; if (Test-Path -LiteralPath (Join-Path $d 'ACC.exe')) { return $d } }
}

function Poner-VSync([string]$ini, [string]$valor) {
  $f = Get-Item -LiteralPath $ini; $leer = $f.IsReadOnly
  $t = [IO.File]::ReadAllText($ini); $n = [regex]::Replace($t, '(?m)^VSync=\d+', "VSync=$valor")
  if ($n -eq $t) { return }
  $f.IsReadOnly = $false
  try { [IO.File]::WriteAllText($ini, $n) } finally { $f.IsReadOnly = $leer }
}

if (-not $Juego) { $Juego = Buscar-Juego }
if (-not $Juego) { $Juego = (Read-Host 'No encontre el juego. Pega la ruta de la carpeta donde esta ACC.exe').Trim('" ') }
if (-not (Test-Path -LiteralPath (Join-Path $Juego 'ACC.exe'))) { throw "ACC.exe no esta en: $Juego" }
if (Get-Process ACC -ErrorAction SilentlyContinue) { throw 'Cierra el juego y vuelve a intentarlo.' }
if (-not $Ajustes) { $Ajustes = Join-Path ([Environment]::GetFolderPath('MyDocuments')) "Assassin's Creed Rogue\AssassinRogue.ini" }
$plug = Join-Path $Juego 'plugins'; $copia = Join-Path $Juego '_parche-panoramico'; $nota = Join-Path $copia 'instalado.json'; $carga = Join-Path $Juego 'dinput8.dll'

if ($Accion -eq 'quitar') {
  if (-not (Test-Path -LiteralPath $nota)) { throw 'Este instalador no dejo nada en esa carpeta.' }
  $e = [IO.File]::ReadAllText($nota) | ConvertFrom-Json
  foreach ($x in 'asi', 'ini', 'log', 'journal') { [IO.File]::Delete((Join-Path $plug "AC.Rogue.PatchFix.$x")) }
  if ($e.cargador -and (Test-Path -LiteralPath $carga) -and (Get-FileHash -LiteralPath $carga).Hash -eq $e.cargador) { [IO.File]::Delete($carga) }
  if ((Test-Path -LiteralPath $plug) -and -not (Get-ChildItem -LiteralPath $plug)) { [IO.Directory]::Delete($plug) }
  if ($null -ne $e.vsync -and (Test-Path -LiteralPath $Ajustes)) { Poner-VSync $Ajustes $e.vsync }
  [IO.File]::Delete($nota)
  Write-Host 'Listo: el juego quedo como antes.'
  return
}

$tmp = Join-Path ([IO.Path]::GetTempPath()) ('acr-' + [guid]::NewGuid().ToString('N'))
[void][IO.Directory]::CreateDirectory($tmp)
try {
  foreach ($a in $Archivos) {
    Write-Host "Descargando $($a.n)..."
    $d = Join-Path $tmp $a.n
    Invoke-WebRequest -Uri $a.u -OutFile $d -UseBasicParsing
    if ((Get-FileHash -LiteralPath $d).Hash -ne $a.h) { throw "$($a.n) no coincide con la publicacion oficial. No se cambio nada." }
  }
  Expand-Archive -LiteralPath (Join-Path $tmp 'cargador.zip') -DestinationPath (Join-Path $tmp 'c')
  $dll = Join-Path $tmp 'c\dinput8.dll'; $hash = (Get-FileHash -LiteralPath $dll).Hash
  $ya = if (Test-Path -LiteralPath $nota) { [IO.File]::ReadAllText($nota) | ConvertFrom-Json }
  $puse = $hash
  if (Test-Path -LiteralPath $carga) {
    $otro = (Get-FileHash -LiteralPath $carga).Hash
    if ($otro -ne $hash -and -not ($ya -and $ya.cargador -eq $otro)) { throw 'Ya hay un dinput8.dll de otro mod. Quitalo o cambiale el nombre antes de instalar.' }
  }
  [void][IO.Directory]::CreateDirectory($plug); [void][IO.Directory]::CreateDirectory($copia)
  $vs = if ($ya) { $ya.vsync } elseif ((Test-Path -LiteralPath $Ajustes) -and [IO.File]::ReadAllText($Ajustes) -match '(?m)^VSync=(\d+)') { $Matches[1] }
  @{ cargador = $puse; vsync = $vs } | ConvertTo-Json | Set-Content -LiteralPath $nota -Encoding UTF8
  [IO.File]::Copy($dll, $carga, $true)
  [IO.File]::Copy((Join-Path $tmp 'AC.Rogue.PatchFix.asi'), (Join-Path $plug 'AC.Rogue.PatchFix.asi'), $true)
  $ini = Join-Path $plug 'AC.Rogue.PatchFix.ini'
  if (-not (Test-Path -LiteralPath $ini)) { [IO.File]::WriteAllText($ini, [IO.File]::ReadAllText((Join-Path $tmp 'AC.Rogue.PatchFix.ini')).Replace('LanguageUnlock=true', 'LanguageUnlock=false')) }
  if (Test-Path -LiteralPath $Ajustes) { Poner-VSync $Ajustes 1 } else { Write-Host 'Abre el juego una vez y activa VSync en Opciones > Graficos.' }
  Write-Host "Listo en: $Juego"
} finally { [IO.Directory]::Delete($tmp, $true) }
