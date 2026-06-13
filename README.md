# Plagfree 3.0

Plagfree 3.0 es un proyecto para automatizar una empresa de fumigacion usando varios agentes especializados.

La idea central es que cada agente tenga una responsabilidad clara dentro del nuevo equipo AI: direccion general, marketing, finanzas y operacion.

## Objetivos

- Reducir trabajo manual repetitivo.
- Responder mas rapido a clientes y prospectos.
- Organizar agenda, rutas y tecnicos con menos friccion.
- Mejorar seguimiento de servicios recurrentes.
- Cuidar cumplimiento, seguridad y trazabilidad.
- Crear una base escalable para integrar WhatsApp, CRM, calendario, facturacion y reportes.

## Nuevo Equipo AI

- Sandro, Coordinador General: cuida la salud de la empresa, da visibilidad y busca oportunidades de mejora y crecimiento.
- John, Marketing: lanza campanas, arma promociones y busca clientes nuevos.
- Hector, Gerente Financiero: concreta pagos, impulsa cobranza y da visibilidad financiera.
- Tito, Coordinador Operativo: registra servicios, coordina agendas, planea rutas, pide confirmaciones y manda NPS.

## Estructura

```text
Plagfree-3.0/
  config/              Configuracion de agentes y reglas operativas
  data/samples/        Datos de ejemplo para probar flujos
  docs/                Documentacion del proyecto
  prompts/             Prompts base de cada agente
  src/plagfree/        Prototipo tecnico en Python
  web/                 App web local para dialogar con agentes
  workflows/           Flujos de trabajo del negocio
```

## Primeros pasos

1. Revisar `docs/vision.md`.
2. Ajustar los agentes en `config/agents.json`.
3. Completar datos reales de servicios, zonas, precios y tecnicos.
4. Elegir el primer flujo a automatizar: marketing, finanzas, agenda/rutas o visibilidad general.
5. Conectar canales reales como WhatsApp, email, calendario o planillas.

## App web

Abrir `web/index.html` en el navegador o levantar un servidor local desde la carpeta `web`.

La app permite dialogar con los agentes usando menciones:

```text
@Sandro dame visibilidad de la salud de la empresa
@John armÃ¡ una campaÃ±a para clientes nuevos
@Hector revisÃ¡ pagos pendientes
@Tito coordinÃ¡ agenda, rutas y confirmaciones
```


## Prototipo local sin instalar nada

Para listar agentes desde PowerShell:

```powershell
.\scripts\plagfree.ps1 list-agents
```

Para simular una solicitud:

```powershell
.\scripts\plagfree.ps1 route "Cliente pide fumigacion por cucarachas en Palermo"
```

## Prototipo local con Python

Para listar agentes:

```powershell
python -m src.plagfree.orchestrator list-agents
```

Para simular una solicitud:

```powershell
python -m src.plagfree.orchestrator route "Cliente pide fumigacion por cucarachas en Palermo"
```

