const agents = [
  {
    id: "sandro_coord_gral",
    handle: "@Sandro",
    name: "Sandro",
    role: "Coordinador General",
    summary: "Salud empresa, visibilidad, mejora y crecimiento.",
    triggers: ["sandro", "salud", "empresa", "visibilidad", "indicadores", "crecimiento", "prioridad", "estrategia"],
  },
  {
    id: "john_marketing",
    handle: "@John",
    name: "John",
    role: "Marketing",
    summary: "Campanas, promociones y clientes nuevos.",
    triggers: ["john", "campana", "marketing", "promo", "promocion", "cliente nuevo", "publicidad"],
  },
  {
    id: "hector_finanzas",
    handle: "@Hector",
    name: "Hector",
    role: "Gerente Financiero",
    summary: "Pagos, cobranzas y visibilidad financiera.",
    triggers: ["hector", "pago", "cobranza", "cobrar", "factura", "deuda", "finanza"],
  },
  {
    id: "tito_coord_operativo",
    handle: "@Tito",
    name: "Tito",
    role: "Coordinador Operativo",
    summary: "Servicios, agendas, rutas, confirmaciones y NPS.",
    triggers: ["tito", "turno", "agenda", "agendar", "visita", "ruta", "servicio", "fumigacion", "confirmacion", "nps"],
  },
];

const agentList = document.querySelector("#agentList");
const messages = document.querySelector("#messages");
const composer = document.querySelector("#composer");
const messageInput = document.querySelector("#messageInput");
const clearButton = document.querySelector("#clearButton");
const toggleContextButton = document.querySelector("#toggleContextButton");
const closeContextButton = document.querySelector("#closeContextButton");
const clearAgendaButton = document.querySelector("#clearAgendaButton");
const activeAgentName = document.querySelector("#activeAgentName");
const activeAgentRole = document.querySelector("#activeAgentRole");
const activityLog = document.querySelector("#activityLog");
const agendaList = document.querySelector("#agendaList");
const weekGrid = document.querySelector("#weekGrid");
const weekLabel = document.querySelector("#weekLabel");
const previousWeekButton = document.querySelector("#previousWeekButton");
const todayButton = document.querySelector("#todayButton");
const nextWeekButton = document.querySelector("#nextWeekButton");
const appShell = document.querySelector(".app-shell");

let activeAgent = agents[0];
let agendaItems = loadAgenda();
let visibleWeekStart = getInitialWeekStart();
let contextHidden = localStorage.getItem("plagfree_context_hidden") === "true";

function normalize(text) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function detectAgent(message) {
  const normalized = normalize(message);
  const explicit = agents.find((agent) => normalized.includes(normalize(agent.handle)));
  if (explicit) return explicit;

  return (
    agents.find((agent) => agent.triggers.some((trigger) => normalized.includes(normalize(trigger)))) ||
    activeAgent ||
    agents[0]
  );
}

function renderAgents() {
  agentList.innerHTML = "";
  agents.forEach((agent) => {
    const button = document.createElement("button");
    button.className = "agent-card";
    button.type = "button";
    button.setAttribute("aria-pressed", String(agent.id === activeAgent.id));
    button.innerHTML = `<strong>${agent.handle} - ${agent.role}</strong><span>${agent.summary}</span>`;
    button.addEventListener("click", () => {
      setActiveAgent(agent);
      messageInput.value = `${agent.handle} `;
      messageInput.focus();
    });
    agentList.appendChild(button);
  });
}

function setActiveAgent(agent) {
  activeAgent = agent;
  activeAgentName.textContent = agent.name;
  activeAgentRole.textContent = agent.role;
  renderAgents();
}

function addMessage(type, meta, text) {
  const bubble = document.createElement("article");
  bubble.className = `message ${type}`;
  bubble.innerHTML = `<span class="meta">${meta}</span>${text}`;
  messages.appendChild(bubble);
  messages.scrollTop = messages.scrollHeight;
}

function logActivity(text) {
  const item = document.createElement("li");
  item.textContent = text;
  activityLog.prepend(item);
  while (activityLog.children.length > 5) {
    activityLog.removeChild(activityLog.lastElementChild);
  }
}

function loadAgenda() {
  try {
    return JSON.parse(localStorage.getItem("plagfree_agenda") || "[]");
  } catch {
    return [];
  }
}

function saveAgenda() {
  localStorage.setItem("plagfree_agenda", JSON.stringify(agendaItems));
}

function renderContextPanelState() {
  appShell.classList.toggle("context-hidden", contextHidden);
  toggleContextButton.textContent = contextHidden ? "Mostrar panel" : "Ocultar panel";
  toggleContextButton.setAttribute("aria-pressed", String(contextHidden));
  localStorage.setItem("plagfree_context_hidden", String(contextHidden));
}

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function getStartOfWeek(date) {
  const start = new Date(date);
  const day = start.getDay();
  const distanceFromMonday = day === 0 ? -6 : 1 - day;
  start.setDate(start.getDate() + distanceFromMonday);
  start.setHours(0, 0, 0, 0);
  return start;
}

function formatShortDate(date) {
  return date.toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit" });
}

function formatWeekLabel(start) {
  const end = addDays(start, 6);
  return `${formatShortDate(start)} al ${formatShortDate(end)}`;
}

function getItemDateKey(item) {
  if (item.dateKey) return item.dateKey;
  if (item.date === "Hoy") return toDateKey(new Date());
  if (item.date === "Manana") return toDateKey(addDays(new Date(), 1));
  const legacyDateMatch = String(item.date || "").match(/\b(\d{1,2})[-/](\d{1,2})(?:[-/](\d{2,4}))?\b/);
  if (legacyDateMatch) {
    const today = new Date();
    const day = Number(legacyDateMatch[1]);
    const month = Number(legacyDateMatch[2]) - 1;
    const year = legacyDateMatch[3] ? Number(legacyDateMatch[3].padStart(4, "20")) : today.getFullYear();
    return toDateKey(new Date(year, month, day));
  }
  return "";
}

function getInitialWeekStart() {
  if (agendaItems.length > 0) {
    const firstDateKey = getItemDateKey(agendaItems[0]);
    if (firstDateKey) return getStartOfWeek(new Date(`${firstDateKey}T00:00:00`));
  }
  return getStartOfWeek(new Date());
}

function renderCalendar() {
  weekGrid.innerHTML = "";
  weekLabel.textContent = formatWeekLabel(visibleWeekStart);

  const todayKey = toDateKey(new Date());
  const dayNames = ["Lun", "Mar", "Mie", "Jue", "Vie", "Sab", "Dom"];

  for (let index = 0; index < 7; index += 1) {
    const date = addDays(visibleWeekStart, index);
    const dateKey = toDateKey(date);
    const dayItems = agendaItems
      .filter((item) => getItemDateKey(item) === dateKey)
      .sort((a, b) => (a.time || "").localeCompare(b.time || ""));

    const column = document.createElement("section");
    column.className = `day-column${dateKey === todayKey ? " today" : ""}`;
    column.innerHTML = `
      <header>
        <strong>${dayNames[index]}</strong>
        <span>${formatShortDate(date)}</span>
      </header>
      <div class="day-services"></div>
    `;

    const services = column.querySelector(".day-services");
    if (dayItems.length === 0) {
      const empty = document.createElement("p");
      empty.className = "calendar-empty";
      empty.textContent = "Sin fumigaciones";
      services.appendChild(empty);
    } else {
      dayItems.forEach((item) => {
        const card = document.createElement("article");
        card.className = "service-chip";
        card.innerHTML = `
          <strong>${item.time}</strong>
          <span>${item.client}</span>
          <small>${getDisplayAddress(item)}</small>
        `;
        services.appendChild(card);
      });
    }

    weekGrid.appendChild(column);
  }
}

function renderAgenda() {
  agendaList.innerHTML = "";
  if (agendaItems.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = "Todavia no hay servicios agendados.";
    agendaList.appendChild(empty);
    return;
  }

  agendaItems.forEach((item) => {
    const li = document.createElement("li");
    li.className = "agenda-item";
    li.innerHTML = `
      <strong>${item.service}</strong>
      <span>${item.client}</span>
      <span>${getDisplayAddress(item)}</span>
      <span>${item.date} ${item.time}</span>
      <em>${item.status}</em>
    `;
    agendaList.appendChild(li);
  });
}

function getDisplayAddress(item) {
  if (item.address && item.address !== "Direccion a confirmar") return item.address;
  if (item.zone && item.zone !== "Zona a confirmar") return item.zone;
  return "Direccion a confirmar";
}

function findAfter(text, labels) {
  const normalized = normalize(text);
  for (const label of labels) {
    const normalizedLabel = normalize(label);
    const index = normalized.indexOf(normalizedLabel);
    if (index >= 0) {
      const rest = text.slice(index + label.length).trim();
      const stop = rest.search(/\s(en|direccion|dir|domicilio|para|por|el|la|manana|hoy|lunes|martes|miercoles|jueves|viernes|sabado|domingo|\d{1,2}[:.]\d{2})\b/i);
      return (stop > 0 ? rest.slice(0, stop) : rest).replace(/[,.;]+$/, "").trim();
    }
  }
  return "";
}

function extractAddress(text) {
  const match = text.match(/\b(?:direccion|dir|domicilio)\s+(.+?)(?=\s+(?:por|para|manana|hoy|lunes|martes|miercoles|jueves|viernes|sabado|domingo|\d{1,2}[:.]\d{2})\b|$)/i);
  if (match) return match[1].replace(/[,.;]+$/, "").trim();
  return "";
}

function parseDateFromText(text) {
  const normalized = normalize(text);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (normalized.includes("manana")) return addDays(today, 1);
  if (normalized.includes("hoy")) return today;

  const weekdayMap = {
    lunes: 1,
    martes: 2,
    miercoles: 3,
    jueves: 4,
    viernes: 5,
    sabado: 6,
    domingo: 0,
  };

  const weekdayName = Object.keys(weekdayMap).find((day) => normalized.includes(day));
  if (weekdayName) {
    const target = weekdayMap[weekdayName];
    const diff = (target - today.getDay() + 7) % 7 || 7;
    return addDays(today, diff);
  }

  const dateMatch = text.match(/\b(\d{1,2})[-/](\d{1,2})(?:[-/](\d{2,4}))?\b/);
  if (dateMatch) {
    const day = Number(dateMatch[1]);
    const month = Number(dateMatch[2]) - 1;
    const year = dateMatch[3] ? Number(dateMatch[3].padStart(4, "20")) : today.getFullYear();
    return new Date(year, month, day);
  }

  return today;
}

function extractScheduleRequest(rawMessage) {
  const text = rawMessage.replace(/@Tito/gi, "").trim();
  const normalized = normalize(text);
  const timeMatch = text.match(/\b([01]?\d|2[0-3])[:.](\d{2})\b/);
  const scheduledDate = parseDateFromText(text);
  const client = findAfter(text, ["para cliente ", "cliente ", "para "]) || "Cliente sin nombre";
  const location = findAfter(text, [" en "]);
  const address = extractAddress(text) || location;
  const zone = location || "Zona a confirmar";
  const pest = findAfter(text, [" por "]) || (normalized.includes("cucaracha") ? "cucarachas" : "plaga a confirmar");

  return {
    id: `svc_${Date.now()}`,
    service: `Fumigacion - ${pest}`,
    client,
    address: address || "Direccion a confirmar",
    zone,
    date: scheduledDate.toLocaleDateString("es-AR", { weekday: "short", day: "2-digit", month: "2-digit" }),
    dateKey: toDateKey(scheduledDate),
    time: timeMatch ? `${timeMatch[1].padStart(2, "0")}:${timeMatch[2]}` : "Horario a confirmar",
    status: "Pendiente de confirmacion",
  };
}

function scheduleWithTito(rawMessage) {
  const item = extractScheduleRequest(rawMessage);
  agendaItems.unshift(item);
  visibleWeekStart = getStartOfWeek(new Date(`${item.dateKey}T00:00:00`));
  saveAgenda();
  renderAgenda();
  renderCalendar();
  logActivity(`Tito agendo ${item.service} para ${item.client}`);

  return `Listo, deje el servicio en la Agenda Tito.<br><br>
    <strong>Servicio:</strong> ${item.service}<br>
    <strong>Cliente:</strong> ${item.client}<br>
    <strong>Direccion:</strong> ${item.address}<br>
    <strong>Fecha:</strong> ${item.date}<br>
    <strong>Horario:</strong> ${item.time}<br>
    <strong>Estado:</strong> ${item.status}<br><br>
    Tambien lo vas a ver en el calendario semanal.`;
}

function makeResponse(agent, rawMessage) {
  if (agent.id === "john_marketing") {
    return "Entendido. Prepararia una accion comercial con publico objetivo, oferta concreta y canal de salida. Para avanzar necesito zona, servicio a promocionar y si apunta a clientes nuevos o reactivacion.";
  }

  if (agent.id === "hector_finanzas") {
    return "Voy por cobranzas. Separaria pagos en vencidos, por vencer y confirmados. Para preparar mensajes necesito cliente, importe, fecha de servicio y estado de factura.";
  }

  if (agent.id === "tito_coord_operativo") {
    const shouldSchedule = /agenda|agendar|turno|visita|servicio|fumigacion/i.test(normalize(rawMessage));
    if (shouldSchedule) return scheduleWithTito(rawMessage);
    return "Tomo la operacion. Puedo registrar servicios, coordinar agenda, planear rutas, pedir confirmaciones y mandar NPS. Ejemplo: @Tito agenda fumigacion para cliente Garcia manana 10:00 en direccion Av Santa Fe 1234 Palermo por cucarachas.";
  }

  return "Lo miro desde coordinacion general. Revisaria salud de empresa en operacion, ventas, finanzas y calidad. Despues marco prioridades, riesgos y oportunidades.";
}

function sendMessage(text) {
  const cleanText = text.trim();
  if (!cleanText) return;

  const agent = detectAgent(cleanText);
  setActiveAgent(agent);
  addMessage("user", "Vos", cleanText);
  addMessage("agent", `${agent.name} - ${agent.role}`, makeResponse(agent, cleanText));
  if (agent.id !== "tito_coord_operativo") {
    logActivity(`${agent.name} respondio: ${cleanText.slice(0, 58)}${cleanText.length > 58 ? "..." : ""}`);
  }
}

composer.addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage(messageInput.value);
  messageInput.value = "";
});

clearButton.addEventListener("click", () => {
  messages.innerHTML = "";
  activityLog.innerHTML = "";
  addMessage("agent", "Sandro - Coordinador General", "Bienvenido a Plagfree 3.0. Escribi @Sandro, @John, @Hector o @Tito para hablar con un agente.");
});

toggleContextButton.addEventListener("click", () => {
  contextHidden = !contextHidden;
  renderContextPanelState();
});

closeContextButton.addEventListener("click", () => {
  contextHidden = true;
  renderContextPanelState();
});

clearAgendaButton.addEventListener("click", () => {
  agendaItems = [];
  saveAgenda();
  renderAgenda();
  renderCalendar();
  logActivity("Agenda Tito borrada");
});

previousWeekButton.addEventListener("click", () => {
  visibleWeekStart = addDays(visibleWeekStart, -7);
  renderCalendar();
});

todayButton.addEventListener("click", () => {
  visibleWeekStart = getStartOfWeek(new Date());
  renderCalendar();
});

nextWeekButton.addEventListener("click", () => {
  visibleWeekStart = addDays(visibleWeekStart, 7);
  renderCalendar();
});

document.querySelectorAll(".quick-actions button").forEach((button) => {
  button.addEventListener("click", () => {
    sendMessage(button.dataset.message);
    messageInput.value = "";
  });
});

renderAgents();
setActiveAgent(agents[0]);
renderContextPanelState();
renderAgenda();
renderCalendar();
addMessage("agent", "Sandro - Coordinador General", "Bienvenido a Plagfree 3.0. Escribi @Sandro, @John, @Hector o @Tito para hablar con un agente.");
