<#
  Análisis de calidad de Texticode con SonarQube (Community) en Docker.
  Uso, desde la raíz del repositorio:
      powershell -ExecutionPolicy Bypass -File sonar\analizar-sonar.ps1
  Pasos: 1) levanta SonarQube  2) pide el token  3) corre Jest con cobertura
         4) analiza con sonar-scanner  5) guarda métricas  6) toma las capturas
#>
# 'Continue': en PowerShell 5.1 la salida de error de npm/docker no debe cortar el script;
# los fallos reales se revisan con $LASTEXITCODE.
$ErrorActionPreference = 'Continue'
$repo  = Split-Path $PSScriptRoot -Parent
$sonar = $PSScriptRoot
$ev    = Join-Path $sonar 'evidencias'
$cob   = Join-Path $sonar 'cobertura'
$url   = 'http://localhost:9000'
New-Item -ItemType Directory -Force -Path $ev, $cob | Out-Null
function Paso($t) { Write-Host "`n==== $t ====" -ForegroundColor Cyan }

# ---------- 1. SonarQube en Docker ----------
Paso '1/6 SonarQube en Docker'
docker info *> $null
if ($LASTEXITCODE -ne 0) { throw 'Docker no responde. Abre Docker Desktop y vuelve a ejecutar el script.' }
# Imagen de SonarQube: se prueba la última Community y, si no se puede ejecutar en este Docker,
# se usa la versión fija 10.7 Community (capas distintas). Cada versión usa sus propios volúmenes.
function ImagenCorre($img) {
  $r = docker run --rm --platform linux/amd64 --entrypoint /bin/sh $img -c 'echo ok' 2>&1 | Out-String
  return ($r -match '(?m)^ok')
}
$imagen = 'sonarqube:community'; $vol = 'sonarqube'
if (-not (ImagenCorre $imagen)) {
  Write-Host "La imagen $imagen no se puede ejecutar en este Docker; se usa sonarqube:10.7.0-community." -ForegroundColor Yellow
  $imagen = 'sonarqube:10.7.0-community'; $vol = 'sonarqube107'
  docker pull --platform linux/amd64 $imagen
  if (-not (ImagenCorre $imagen)) { throw "Tampoco se puede ejecutar $imagen. Pégame esta salida." }
}
Write-Host "Imagen: $imagen"
# Si el contenedor existe pero no está sano (o es de una versión anterior del script), se recrea.
# Los volúmenes sonarqube_* se conservan, así que no se pierden usuarios, tokens ni análisis.
$existe = docker ps -a --filter 'name=^sonarqube$' --format '{{.Names}}'
$opts = ''
if ($existe) { $opts = docker inspect sonarqube --format '{{range .Config.Env}}{{println .}}{{end}}' | Out-String }
$imgActual = ''
if ($existe) { $imgActual = docker inspect sonarqube --format '{{.Config.Image}}' }
if ($existe -and ($imgActual -ne $imagen -or $opts -notmatch 'allow_mmap=false' -or (docker inspect sonarqube --format '{{.State.ExitCode}}') -ne '0')) { docker rm -f sonarqube | Out-Null; $existe = $null }
if (-not $existe) {
  # allow_mmap=false evita el error de Elasticsearch "vm.max_map_count is too low" en Docker Desktop (WSL2)
  docker run -d --name sonarqube --platform linux/amd64 -p 9000:9000 `
    -e SONAR_ES_BOOTSTRAP_CHECKS_DISABLE=true `
    -e SONAR_SEARCH_JAVAADDITIONALOPTS="-Dnode.store.allow_mmap=false" `
    -v ${vol}_data:/opt/sonarqube/data `
    -v ${vol}_logs:/opt/sonarqube/logs `
    -v ${vol}_extensions:/opt/sonarqube/extensions `
    $imagen | Out-Null
} else { docker start sonarqube | Out-Null }
Write-Host 'Esperando a que SonarQube termine de arrancar (puede tardar 1-3 minutos)...'
$listo = $false
for ($i = 0; $i -lt 120; $i++) {
  try { if ((Invoke-RestMethod "$url/api/system/status" -ErrorAction Stop).status -eq 'UP') { $listo = $true; break } } catch {}
  Start-Sleep -Seconds 4
}
if (-not $listo) {
  docker logs sonarqube --tail 60 2>&1 | Tee-Object -FilePath (Join-Path $ev 'sonarqube-error.txt')
  throw 'SonarQube no arrancó. El log de arriba quedó en sonar\evidencias\sonarqube-error.txt (pégamelo).'
}
docker ps --filter 'name=sonarqube' --format 'table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}' | Out-File -Encoding utf8 (Join-Path $ev 'docker-ps.txt')
Write-Host "SonarQube listo en $url" -ForegroundColor Green

# ---------- 2. Token ----------
Paso '2/6 Token de SonarQube'
$token = $env:SONAR_TOKEN
if (-not $token) {
  Write-Host 'Se abrirá SonarQube en el navegador. Si es la primera vez:'
  Write-Host '  - Entra con admin / admin y cambia la contraseña.'
  Write-Host '  - Clic en tu avatar (arriba a la derecha) > My Account > Security.'
  Write-Host '  - Generate Tokens: nombre texticode-token, tipo "User Token", 30 días.'
  Start-Process $url
  $seguro = Read-Host 'Pega el token (no se muestra ni se guarda en disco)' -AsSecureString
  $token = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($seguro))
}
$h = @{ Authorization = "Bearer $token" }
try { $yo = Invoke-RestMethod "$url/api/users/current" -Headers $h -ErrorAction Stop } catch { throw 'El token no es válido.' }
if (-not $yo.isLoggedIn) { throw 'El token no es válido.' }
$proy = Invoke-RestMethod "$url/api/projects/search?projects=texticode" -Headers $h
if ($proy.paging.total -eq 0) {
  Invoke-RestMethod -Method Post "$url/api/projects/create?project=texticode&name=Texticode&mainBranch=main" -Headers $h | Out-Null
  Write-Host 'Proyecto "texticode" creado en SonarQube.'
}

# ---------- 3. Jest con cobertura ----------
Paso '3/6 Pruebas Jest con cobertura'
foreach ($capa in 'BACKEND', 'FRONTEND') {
  Push-Location (Join-Path $repo $capa)
  if (-not (Test-Path node_modules)) { npm ci }
  $json = Join-Path $ev ("jest-" + $capa.ToLower() + ".json")
  npm run test:coverage -- --json --outputFile="$json" 2>&1 | Tee-Object -FilePath (Join-Path $ev ("jest-" + $capa.ToLower() + ".txt"))
  if ($LASTEXITCODE -ne 0) { Pop-Location; throw "Fallaron pruebas de $capa. Revisa la salida antes de analizar." }
  # Rutas del lcov relativas a la raíz del repo para que SonarQube las reconozca
  (Get-Content coverage\lcov.info) -replace '^SF:', "SF:$capa/" -replace '\\', '/' |
    Set-Content -Encoding ascii (Join-Path $cob ("lcov-" + $capa.ToLower() + ".info"))
  Pop-Location
}

# ---------- 4. sonar-scanner ----------
Paso '4/6 Análisis con sonar-scanner (Docker)'
docker run --rm --platform linux/amd64 `
  -e SONAR_HOST_URL="http://host.docker.internal:9000" `
  -e SONAR_TOKEN="$token" `
  -v "${repo}:/usr/src" `
  sonarsource/sonar-scanner-cli `
  "-Dsonar.qualitygate.wait=true" "-Dsonar.qualitygate.timeout=600" 2>&1 |
  Tee-Object -FilePath (Join-Path $ev 'scanner.txt')
if ($LASTEXITCODE -ne 0) {
  Write-Host 'El scanner terminó con código distinto de 0 (normal si el Quality Gate no pasa). Se continúa.' -ForegroundColor Yellow
}

# ---------- 5. Métricas ----------
Paso '5/6 Métricas'
$m = 'ncloc,files,functions,coverage,line_coverage,branch_coverage,lines_to_cover,uncovered_lines,tests,test_success_density,bugs,vulnerabilities,security_hotspots,code_smells,sqale_index,sqale_debt_ratio,duplicated_lines_density,duplicated_blocks,cognitive_complexity,complexity,reliability_rating,security_rating,sqale_rating,security_review_rating,alert_status'
$datos = [ordered]@{
  fecha       = (Get-Date).ToString('yyyy-MM-dd HH:mm:ss')
  version     = (Invoke-RestMethod "$url/api/server/version" -Headers $h)
  rama        = (git -C $repo rev-parse --abbrev-ref HEAD)
  commit      = (git -C $repo rev-parse --short HEAD)
  proyecto    = (Invoke-RestMethod "$url/api/measures/component?component=texticode&metricKeys=$m" -Headers $h)
  backend     = (Invoke-RestMethod "$url/api/measures/component?component=texticode:BACKEND&metricKeys=$m" -Headers $h)
  frontend    = (Invoke-RestMethod "$url/api/measures/component?component=texticode:FRONTEND/src&metricKeys=$m" -Headers $h)
  qualitygate = (Invoke-RestMethod "$url/api/qualitygates/project_status?projectKey=texticode" -Headers $h)
  issues      = (Invoke-RestMethod "$url/api/issues/search?componentKeys=texticode&resolved=false&ps=1&facets=types,severities,impactSeverities,impactSoftwareQualities,rules" -Headers $h)
  hotspots    = (Invoke-RestMethod "$url/api/hotspots/search?projectKey=texticode&ps=1" -Headers $h)
}
$datos | ConvertTo-Json -Depth 12 | Out-File -Encoding utf8 (Join-Path $ev 'metricas.json')

# ---------- 6. Capturas ----------
Paso '6/6 Capturas'
foreach ($capa in 'BACKEND', 'FRONTEND') {
  $dest = Join-Path $ev ("lcov-report-" + $capa.ToLower())
  if (Test-Path $dest) { Remove-Item -Recurse -Force $dest }
  Copy-Item -Recurse (Join-Path $repo "$capa\coverage\lcov-report") $dest
}
$env:SONAR_TOKEN_CAPTURA = $token
node (Join-Path $sonar 'capturar-sonar.mjs')
Remove-Item Env:\SONAR_TOKEN_CAPTURA
Write-Host "`nListo. Evidencias en sonar\evidencias" -ForegroundColor Green
Start-Process "$url/dashboard?id=texticode"
