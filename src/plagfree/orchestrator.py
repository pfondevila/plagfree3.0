import argparse
import json
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parents[2]
AGENTS_PATH = PROJECT_ROOT / "config" / "agents.json"
RULES_PATH = PROJECT_ROOT / "config" / "business_rules.json"


def load_json(path: Path):
    with path.open("r", encoding="utf-8") as file:
        return json.load(file)


def list_agents() -> int:
    registry = load_json(AGENTS_PATH)
    print(f"Proyecto: {registry['project']}")
    print(f"Equipo: {registry.get('team_name', 'Agentes')}")
    for agent in registry["agents"]:
        print(f"- {agent['id']}: {agent['name']} ({agent['role']})")
        print(f"  {agent['mission']}")
    return 0


def infer_urgency(message: str, rules: dict) -> str:
    normalized = message.lower()
    for level, keywords in rules["urgency_keywords"].items():
        if any(keyword in normalized for keyword in keywords):
            return level
    return "media"


def route_request(message: str) -> int:
    registry = load_json(AGENTS_PATH)
    rules = load_json(RULES_PATH)
    normalized = message.lower()

    if any(word in normalized for word in ["campana", "marketing", "promo", "promocion", "cliente nuevo", "publicidad"]):
        destination = "john_marketing"
    elif any(word in normalized for word in ["pago", "cobranza", "cobrar", "factura", "deuda", "finanza"]):
        destination = "hector_finanzas"
    elif any(word in normalized for word in ["turno", "agenda", "visita", "ruta", "servicio", "confirmacion", "nps"]):
        destination = "tito_coord_operativo"
    else:
        destination = "sandro_coord_gral"

    agent = next(agent for agent in registry["agents"] if agent["id"] == destination)
    urgency = infer_urgency(message, rules)

    print("Solicitud recibida")
    print(f"Mensaje: {message}")
    print(f"Urgencia estimada: {urgency}")
    print(f"Agente recomendado: {agent['name']} ({agent['role']}, {agent['id']})")
    print(f"Mision del agente: {agent['mission']}")
    print("Nota: las acciones comerciales o sensibles requieren aprobacion humana.")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Prototipo de orquestador para Plagfree 3.0")
    subparsers = parser.add_subparsers(dest="command", required=True)

    subparsers.add_parser("list-agents", help="Lista los agentes configurados")

    route_parser = subparsers.add_parser("route", help="Sugiere que agente deberia atender una solicitud")
    route_parser.add_argument("message", help="Mensaje del cliente o solicitud interna")

    args = parser.parse_args()

    if args.command == "list-agents":
        return list_agents()
    if args.command == "route":
        return route_request(args.message)
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
