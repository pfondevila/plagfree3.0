param(
    [Parameter(Mandatory = $true, Position = 0)]
    [ValidateSet("list-agents", "route")]
    [string]$Command,

    [Parameter(Position = 1)]
    [string]$Message = ""
)

$ProjectRoot = Split-Path -Parent $PSScriptRoot
$AgentsPath = Join-Path $ProjectRoot "config\agents.json"
$RulesPath = Join-Path $ProjectRoot "config\business_rules.json"

$Registry = Get-Content -Raw -LiteralPath $AgentsPath | ConvertFrom-Json
$Rules = Get-Content -Raw -LiteralPath $RulesPath | ConvertFrom-Json

function Get-Urgency {
    param([string]$Text)

    $normalized = $Text.ToLowerInvariant()
    foreach ($level in @("alta", "media", "baja")) {
        foreach ($keyword in $Rules.urgency_keywords.$level) {
            if ($normalized.Contains($keyword)) {
                return $level
            }
        }
    }
    return "media"
}

if ($Command -eq "list-agents") {
    Write-Output "Proyecto: $($Registry.project)"
    Write-Output "Equipo: $($Registry.team_name)"
    foreach ($agent in $Registry.agents) {
        Write-Output "- $($agent.id): $($agent.name) ($($agent.role))"
        Write-Output "  $($agent.mission)"
    }
    exit 0
}

if ([string]::IsNullOrWhiteSpace($Message)) {
    Write-Error "Para usar 'route', escribi una solicitud despues del comando."
    exit 1
}

$normalized = $Message.ToLowerInvariant()

if ($normalized -match "campana|marketing|promo|promocion|cliente nuevo|publicidad") {
    $destination = "john_marketing"
}
elseif ($normalized -match "pago|cobranza|cobrar|factura|deuda|finanza") {
    $destination = "hector_finanzas"
}
elseif ($normalized -match "turno|agenda|visita|ruta|servicio|confirmacion|nps") {
    $destination = "tito_coord_operativo"
}
else {
    $destination = "sandro_coord_gral"
}

$agent = $Registry.agents | Where-Object { $_.id -eq $destination } | Select-Object -First 1
$urgency = Get-Urgency -Text $Message

Write-Output "Solicitud recibida"
Write-Output "Mensaje: $Message"
Write-Output "Urgencia estimada: $urgency"
Write-Output "Agente recomendado: $($agent.name) ($($agent.role), $($agent.id))"
Write-Output "Mision del agente: $($agent.mission)"
Write-Output "Nota: las acciones comerciales o sensibles requieren aprobacion humana."
