const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxO6tS94QvBinp5sYZkm4fWERQve-yGRuDnRxZPQJ4d9TaTUpOgx7IdVykek1qfkWqS/exec";

async function postToAppsScript(payload) {
  if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL === "PEGA_AQUI_TU_URL_EXEC") {
    throw new Error("Falta configurar la URL de implementación de la aplicación web de Google Apps Script.");
  }

  let endpoint;
  try {
    endpoint = new URL(APPS_SCRIPT_URL);
  } catch {
    throw new Error("La URL de Apps Script no es válida. Pega la dirección de implementación que termina en /exec.");
  }
  if (
    endpoint.protocol !== "https:" ||
    endpoint.hostname !== "script.google.com" ||
    !/^\/macros\/s\/[^/]+\/exec\/?$/.test(endpoint.pathname)
  ) {
    throw new Error(
      "La URL configurada no es una aplicación web de Apps Script. Has pegado un enlace de Google Sheets; usa la URL de implementación con formato https://script.google.com/macros/s/…/exec."
    );
  }

  const response = await fetch(APPS_SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
  });
  const rawText = await response.text();

  let data;
  try {
    data = JSON.parse(rawText);
  } catch (error) {
    const looksLikeHtml = /<!doctype html|<html[\s>]/i.test(rawText);
    if (looksLikeHtml) {
      const pageNotFound = /Page Not Found|unable to open the file|check the address/i.test(rawText);
      throw new Error(
        pageNotFound
          ? "Google devolvió «Page Not Found». La dirección usada no corresponde a una implementación web activa de Apps Script. Publica el proyecto como aplicación web y pega su URL terminada en /exec."
          : `Google devolvió una página HTML en lugar de JSON (HTTP ${response.status}). Comprueba la URL /exec, que la implementación esté activa y que el acceso esté autorizado.`
      );
    }
    const detail = rawText ? rawText.slice(0, 500) : error.message || "La respuesta del servidor está vacía.";
    throw new Error(`El servidor no devolvió JSON válido: ${detail}`);
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error(rawText || "El servidor devolvió una respuesta JSON inesperada.");
  }

  if (!response.ok || data.ok === false || data.error) {
    throw new Error(data.error || data.message || rawText || `Error HTTP ${response.status}.`);
  }

  return data;
}

function initNavigation() {
  const menuToggle = document.getElementById("menu-toggle");
  const menu = document.getElementById("primary-menu");
  if (!menuToggle || !menu) return;

  const closeMenu = () => {
    menu.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menú");
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
    menu.classList.toggle("is-open", isOpen);
  });

  menu.querySelectorAll("a, button").forEach((item) => item.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 680) closeMenu();
  });
}

function initScrollEffects() {
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  const footer = document.querySelector(".site-footer");
  if (footer && "IntersectionObserver" in window) {
    const footerObserver = new IntersectionObserver(([entry]) => {
      document.body.classList.toggle("footer-visible", entry.isIntersecting);
    }, { threshold: 0.01 });
    footerObserver.observe(footer);
  }
}

function normalizeColombianPhone(value) {
  let digits = value.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("57")) digits = digits.slice(2);
  return digits;
}

function buildWhatsAppUrl(message) {
  return `https://wa.me/573142734514?text=${encodeURIComponent(message)}`;
}

function initGeneralWhatsAppLinks() {
  const defaultMessage =
    "Hola, vengo de la página web de Martín Moreno Abogados. Quisiera recibir asesoría jurídica y conocer cómo funciona el acompañamiento en mi caso.";
  document.querySelectorAll("[data-general-whatsapp]").forEach((link) => {
    link.href = buildWhatsAppUrl(defaultMessage);
  });
}

function initConsultationForm() {
  const form = document.getElementById("consultation-form");
  const submitButton = document.getElementById("submit-btn");
  const statusBox = document.getElementById("form-status");
  if (!form || !submitButton || !statusBox) return;

  const fields = {
    nombre: form.elements.nombre,
    telefono: form.elements.telefono,
    correo: form.elements.correo,
    servicio: form.elements.servicio,
    mensaje: form.elements.mensaje,
    autorizacion: form.elements.autorizacion,
  };
  const otherServiceField = document.getElementById("servicio-otro-field");
  const otherServiceInput = document.getElementById("servicio-otro");

  const toggleOtherService = () => {
    const showOther = fields.servicio.value === "Otro";
    if (otherServiceField) otherServiceField.hidden = !showOther;
    if (!showOther && otherServiceInput) otherServiceInput.value = "";
  };
  fields.servicio.addEventListener("change", toggleOtherService);
  toggleOtherService();

  const showFieldError = (name, message) => {
    const error = document.getElementById(`error-${name}`);
    const field = fields[name];
    if (error) error.textContent = message;
    if (field && field.classList) field.classList.toggle("input-invalid", Boolean(message));
    if (field) field.setAttribute("aria-invalid", String(Boolean(message)));
  };

  const validate = () => {
    let firstInvalid = null;
    const values = {
      nombre: fields.nombre.value.trim(),
      telefono: normalizeColombianPhone(fields.telefono.value),
      correo: fields.correo.value.trim(),
      servicio: fields.servicio.value === "Otro"
        ? (otherServiceInput?.value.trim() || "Otro")
        : fields.servicio.value,
      mensaje: fields.mensaje.value.trim(),
    };
    const errors = {
      nombre: values.nombre.length < 3 ? "Ingresa tu nombre completo (mínimo 3 caracteres)." : "",
      telefono: values.telefono.length !== 10 ? "Ingresa un celular colombiano válido de 10 dígitos." : "",
      correo: !fields.correo.validity.valid ? "Ingresa un correo electrónico válido." : "",
      servicio: !values.servicio ? "Selecciona el área legal de interés." : "",
      mensaje: "",
      autorizacion: !fields.autorizacion.checked ? "Debes autorizar el tratamiento de datos para continuar." : "",
    };

    Object.entries(errors).forEach(([name, error]) => {
      showFieldError(name, error);
      if (error && !firstInvalid) firstInvalid = fields[name];
    });

    if (firstInvalid) firstInvalid.focus();
    return { valid: !firstInvalid, values };
  };

  Object.entries(fields).forEach(([name, field]) => {
    const eventName = name === "servicio" || name === "autorizacion" ? "change" : "input";
    field.addEventListener(eventName, () => {
      if (field.getAttribute("aria-invalid") === "true") validate();
    });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    statusBox.hidden = true;
    statusBox.textContent = "";
    statusBox.className = "form-status";

    const result = validate();
    if (!result.valid) return;

    const payload = {
      tipo: "formulario",
      nombre: result.values.nombre,
      telefono: `+57 ${result.values.telefono}`,
      correo: result.values.correo,
      servicio: result.values.servicio,
      mensaje: result.values.mensaje || "No proporcionada",
    };

    submitButton.disabled = true;
    submitButton.classList.add("is-loading");
    submitButton.querySelector(".button-label").textContent = "Enviando solicitud...";
    statusBox.className = "form-status status-loading";
    statusBox.textContent = "Estamos enviando tu solicitud de forma segura…";
    statusBox.hidden = false;

    try {
      const data = await postToAppsScript(payload);
      statusBox.className = "form-status status-success";
      statusBox.textContent = data.message || "Solicitud recibida. Nos pondremos en contacto contigo a la brevedad.";
      form.reset();
      toggleOtherService();
      Object.keys(fields).forEach((name) => showFieldError(name, ""));
    } catch (error) {
      console.error("No se pudo enviar la solicitud de contacto:", error);
      statusBox.className = "form-status status-error";
      statusBox.textContent = `No fue posible registrar tu solicitud. ${error.message}`;
    } finally {
      submitButton.disabled = false;
      submitButton.classList.remove("is-loading");
      submitButton.querySelector(".button-label").textContent = "Enviar solicitud";
    }
  });
}

function initProcessModal() {
  const modal = document.getElementById("process-modal");
  const dialog = modal?.querySelector(".process-dialog");
  const openButtons = document.querySelectorAll("[data-open-process]");
  const closeButton = document.getElementById("process-close");
  const lookupForm = document.getElementById("process-lookup-form");
  const cedulaInput = document.getElementById("process-cedula");
  const accessCodeInput = document.getElementById("process-access-code");
  const lookupButton = document.getElementById("process-lookup-submit");
  const lookupError = document.getElementById("process-cedula-error");
  const accessCodeError = document.getElementById("process-access-code-error");
  const form = document.getElementById("process-form");
  const nameInput = document.getElementById("process-name");
  const identificationInput = document.getElementById("process-identification");
  const queryInput = document.getElementById("process-query");
  const statusBox = document.getElementById("process-status");
  const submitButton = document.getElementById("process-submit");
  const resultCard = document.getElementById("process-result");
  const notFound = document.getElementById("process-not-found");
  const resultWhatsapp = document.getElementById("process-result-whatsapp");
  const menuToggle = document.getElementById("menu-toggle");

  if (
    !modal || !dialog || !openButtons.length || !closeButton || !lookupForm ||
    !cedulaInput || !accessCodeInput || !lookupButton || !form || !nameInput || !identificationInput ||
    !queryInput || !statusBox || !submitButton || !resultCard || !notFound || !resultWhatsapp
  ) return;

  let returnFocus = null;
  const fields = [
    { input: nameInput, error: document.getElementById("process-name-error"), message: "Escribe tu nombre completo." },
    { input: identificationInput, error: document.getElementById("process-identification-error"), message: "Escribe tu número de cédula o radicado." },
    { input: queryInput, error: document.getElementById("process-query-error"), message: "Indica qué deseas consultar." },
  ];

  const setStatus = (message, type) => {
    statusBox.replaceChildren();
    statusBox.className = `process-status status-${type}`;
    statusBox.hidden = false;
    statusBox.textContent = message;
  };

  const resetModal = () => {
    lookupForm.reset();
    form.reset();
    statusBox.hidden = true;
    statusBox.textContent = "";
    statusBox.className = "process-status";
    lookupError.textContent = "";
    lookupError.hidden = true;
    accessCodeError.textContent = "";
    accessCodeError.hidden = true;
    resultCard.hidden = true;
    notFound.hidden = true;
    form.hidden = true;
    lookupForm.hidden = false;
    fields.forEach(({ input, error }) => {
      input.classList.remove("input-invalid");
      input.removeAttribute("aria-invalid");
      if (error) error.textContent = "";
    });
  };

  const openModal = (event) => {
    returnFocus = event.currentTarget;
    resetModal();
    modal.hidden = false;
    document.body.classList.add("process-modal-open");
    window.setTimeout(() => cedulaInput.focus(), 30);
  };

  const closeModal = () => {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("process-modal-open");
    const focusTarget =
      returnFocus?.closest(".nav-menu") && window.matchMedia("(max-width: 680px)").matches
        ? menuToggle
        : returnFocus;
    focusTarget?.focus();
  };

  openButtons.forEach((button) => button.addEventListener("click", openModal));
  closeButton.addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (modal.hidden) return;
    if (event.key === "Escape") {
      closeModal();
      return;
    }
    if (event.key === "Tab") {
      const focusable = Array.from(
        dialog.querySelectorAll('button:not(:disabled), input:not(:disabled), textarea:not(:disabled), a[href]')
      ).filter((element) => !element.closest("[hidden]"));
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  lookupForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const cedula = cedulaInput.value.trim();
    const codigoAcceso = accessCodeInput.value.trim();
    lookupError.hidden = true;
    lookupError.textContent = "";
    accessCodeError.hidden = true;
    accessCodeError.textContent = "";
    cedulaInput.classList.remove("input-invalid");
    cedulaInput.removeAttribute("aria-invalid");
    accessCodeInput.classList.remove("input-invalid");
    accessCodeInput.removeAttribute("aria-invalid");
    resultCard.hidden = true;
    notFound.hidden = true;
    form.hidden = true;

    let firstInvalid = null;
    if (!cedula) {
      lookupError.textContent = "Ingresa tu número de cédula.";
      lookupError.hidden = false;
      cedulaInput.classList.add("input-invalid");
      cedulaInput.setAttribute("aria-invalid", "true");
      firstInvalid = cedulaInput;
    }
    if (!/^\d{4}$/.test(codigoAcceso)) {
      accessCodeError.textContent = codigoAcceso
        ? "Ingresa los 4 dígitos numéricos de tu PIN."
        : "Ingresa el PIN de acceso de 4 dígitos.";
      accessCodeError.hidden = false;
      accessCodeInput.classList.add("input-invalid");
      accessCodeInput.setAttribute("aria-invalid", "true");
      if (!firstInvalid) firstInvalid = accessCodeInput;
    }
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    lookupButton.disabled = true;
    setStatus("Consultando el estado del proceso…", "warning");
    try {
      const data = await postToAppsScript({ tipo: "buscar_cedula", cedula, codigoAcceso });
      statusBox.hidden = true;
      if (data.encontrado === false) {
        lookupForm.hidden = true;
        notFound.querySelector("p").textContent =
          "No encontramos un proceso activo con esa cédula y PIN. Verifica los datos o envíanos tu consulta por WhatsApp.";
        notFound.hidden = false;
        form.hidden = false;
        identificationInput.value = cedula;
        nameInput.focus();
        return;
      }
      if (data.encontrado !== true) {
        throw new Error(data.error || "La respuesta del servidor no indicó si encontró un proceso.");
      }

      const record = data.proceso && typeof data.proceso === "object"
        ? data.proceso
        : data.data && typeof data.data === "object"
          ? data.data
          : data;
      const readValue = (...keys) => {
        for (const key of keys) {
          if (record[key] !== undefined && record[key] !== null && String(record[key]).trim()) return record[key];
        }
        return "—";
      };
      const asCurrency = (value) => {
        if (value === "—") return "—";
        const amount = typeof value === "number"
          ? value
          : Number(String(value).replace(/[^\d,-]/g, "").replace(/\./g, "").replace(",", "."));
        return Number.isFinite(amount)
          ? new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(amount)
          : String(value);
      };

      document.getElementById("process-result-name").textContent = readValue("nombre", "nombreCliente", "cliente");
      document.getElementById("process-result-radicado").textContent = readValue("radicado", "numeroRadicado");
      document.getElementById("process-result-area").textContent = readValue("areaLegal", "servicio", "area");
      document.getElementById("process-result-action").textContent = readValue("ultimaActuacion", "últimaActuación", "actuacion");
      document.getElementById("process-result-fees").textContent = asCurrency(readValue("honorarios"));
      document.getElementById("process-result-payments").textContent = asCurrency(readValue("abonos"));
      document.getElementById("process-result-balance").textContent = asCurrency(readValue("saldoPendiente", "saldo"));

      const paymentStatus = String(readValue("estadoPago", "estadoDePago")).trim();
      const statusBadge = document.getElementById("process-payment-status");
      statusBadge.textContent = paymentStatus;
      const normalizedStatus = paymentStatus.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      const isPaid = ["al dia", "pagado", "al corriente", "saldado"].includes(normalizedStatus);
      statusBadge.className = `payment-status ${isPaid ? "payment-status-paid" : "payment-status-pending"}`;

      const clientName = String(readValue("nombre", "nombreCliente", "cliente"));
      resultWhatsapp.href = buildWhatsAppUrl([
        "Hola, tengo una consulta sobre mi proceso.",
        `Nombre: ${clientName}`,
        `Cédula: ${cedula}`,
      ].join("\n"));
      lookupForm.hidden = true;
      resultCard.hidden = false;
    } catch (error) {
      console.error("No se pudo consultar el estado del proceso:", error);
      setStatus(`No fue posible consultar el estado. ${error.message}`, "error");
    } finally {
      lookupButton.disabled = false;
    }
  });

  fields.forEach(({ input, error }) => {
    input.addEventListener("input", () => {
      if (!input.value.trim()) return;
      input.classList.remove("input-invalid");
      input.removeAttribute("aria-invalid");
      if (error) error.textContent = "";
    });
  });
  [cedulaInput, accessCodeInput].forEach((input) => {
    input.addEventListener("input", () => {
      input.classList.remove("input-invalid");
      input.removeAttribute("aria-invalid");
      const error = input === cedulaInput ? lookupError : accessCodeError;
      error.textContent = "";
      error.hidden = true;
    });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    statusBox.hidden = true;
    fields.forEach(({ input, error }) => {
      input.classList.remove("input-invalid");
      input.removeAttribute("aria-invalid");
      if (error) error.textContent = "";
    });

    const values = {
      nombre: nameInput.value.trim(),
      identificacion: identificationInput.value.trim(),
      consulta: queryInput.value.trim(),
    };
    const firstInvalid = fields.find(({ input }) => !input.value.trim());
    if (firstInvalid) {
      firstInvalid.input.classList.add("input-invalid");
      firstInvalid.input.setAttribute("aria-invalid", "true");
      if (firstInvalid.error) firstInvalid.error.textContent = firstInvalid.message;
      firstInvalid.input.focus();
      return;
    }

    const payload = {
      tipo: "consulta_proceso",
      nombre: values.nombre,
      identificacion: values.identificacion,
      consulta: values.consulta,
    };
    const whatsappText = [
      "Hola, deseo consultar el estado de mi proceso.",
      "",
      `Nombre: ${values.nombre}`,
      `Cédula/Radicado: ${values.identificacion}`,
      `Consulta: ${values.consulta}`,
    ].join("\n");
    const whatsappUrl = buildWhatsAppUrl(whatsappText);
    const whatsappWindow = window.open(whatsappUrl, "_blank");
    if (whatsappWindow) whatsappWindow.opener = null;

    setStatus("Registrando tu consulta y preparando WhatsApp…", "warning");
    submitButton.disabled = true;
    try {
      const data = await postToAppsScript(payload);
      form.reset();
      const confirmation = data.message || "Tu consulta quedó registrada.";
      setStatus(
        `${confirmation} ${whatsappWindow
          ? "WhatsApp se abrió con el mensaje listo; revísalo y pulsa Enviar para contactar al asesor."
          : "WhatsApp no se abrió automáticamente. Usa el botón para continuar."}`,
        "success"
      );
      if (!whatsappWindow) {
        statusBox.appendChild(document.createElement("br"));
        const link = document.createElement("a");
        link.href = whatsappUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.className = "button button-whatsapp process-whatsapp";
        link.textContent = "Abrir WhatsApp con la consulta";
        statusBox.appendChild(link);
      }
    } catch (error) {
      console.error("No se pudo registrar la consulta de proceso en Apps Script:", error);
      setStatus(
        `No se pudo registrar la consulta automáticamente: ${error.message} WhatsApp puede seguir abierto con el mensaje listo para enviar.`,
        "error"
      );
      if (!whatsappWindow) {
        statusBox.appendChild(document.createElement("br"));
        const link = document.createElement("a");
        link.href = whatsappUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.className = "button button-whatsapp process-whatsapp";
        link.textContent = "Abrir WhatsApp con la consulta";
        statusBox.appendChild(link);
      }
    } finally {
      submitButton.disabled = false;
    }
  });
}

function initPrivacyModal() {
  const modal = document.getElementById("privacy-modal");
  const dialog = modal?.querySelector(".privacy-dialog");
  const openButton = document.getElementById("privacy-open");
  const closeButton = document.getElementById("privacy-close");
  if (!modal || !dialog || !openButton || !closeButton) return;

  let returnFocus = null;
  const closeModal = () => {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("process-modal-open");
    returnFocus?.focus();
  };
  openButton.addEventListener("click", (event) => {
    event.preventDefault();
    returnFocus = openButton;
    modal.hidden = false;
    document.body.classList.add("process-modal-open");
    closeButton.focus();
  });
  closeButton.addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (modal.hidden) return;
    if (event.key === "Escape") {
      closeModal();
      return;
    }
    if (event.key === "Tab") {
      const focusable = Array.from(dialog.querySelectorAll('button:not(:disabled), a[href]'));
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}

function initLegalAssistant() {
  const toggleButton = document.getElementById("assistant-toggle");
  const closeButton = document.getElementById("assistant-close");
  const resetButton = document.getElementById("assistant-reset");
  const chatWindow = document.getElementById("assistant-window");
  const messages = document.getElementById("assistant-messages");
  const chatForm = document.getElementById("assistant-form");
  const input = document.getElementById("assistant-input");
  const sendButton = document.getElementById("assistant-send");
  if (!toggleButton || !closeButton || !resetButton || !chatWindow || !messages || !chatForm || !input || !sendButton) return;

  let isSending = false;
  let chatHistory = [];
  let contactFlow = null;
  let appointmentFlow = null;
  const suggestedQuestions = [
    "¿Qué asuntos atienden en Derecho Administrativo?",
    "¿A quiénes asesoran en Derecho Disciplinario?",
    "¿Qué servicios ofrecen en Derecho Penal Militar?",
  ];

  const appendMessage = (text, type = "assistant") => {
    const bubble = document.createElement("div");
    bubble.className = `chat-message${type === "user" ? " chat-message-user" : ""}${type === "error" ? " chat-message-error" : ""}`;
    bubble.textContent = text;
    messages.appendChild(bubble);
    chatHistory.push({ role: type === "user" ? "user" : "assistant", content: text });
    messages.scrollTop = messages.scrollHeight;
    return bubble;
  };

  const appendActionMessage = (text, label, url) => {
    const bubble = appendMessage(text);
    bubble.classList.add("chat-message-card");
    const link = document.createElement("a");
    link.className = "chat-action-button";
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = label;
    bubble.appendChild(link);
    messages.scrollTop = messages.scrollHeight;
  };

  const showWelcome = (clearHistory = false) => {
    if (clearHistory) chatHistory = [];
    messages.replaceChildren();
    appendMessage(
      "Hola, soy el Asistente Jurídico IA de Martín Moreno Abogados. Puedo ofrecer orientación general sobre las cinco áreas de la firma: Derecho Administrativo, Disciplinario, Penal, Penal Militar y de Familia en Colombia. También puedo ayudarte a agendar una cita o comunicarte con el abogado. ¿Cuál es tu consulta?"
    );
    const suggestions = document.createElement("div");
    suggestions.className = "suggestion-list";
    suggestedQuestions.forEach((question) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "suggestion-button";
      button.textContent = question;
      button.addEventListener("click", () => {
        suggestions.remove();
        sendMessage(question);
      });
      suggestions.appendChild(button);
    });
    messages.appendChild(suggestions);
    messages.scrollTop = messages.scrollHeight;
  };

  const normalizedText = (text) =>
    text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  const isQuestionDuringAppointment = (text) =>
    /[¿?]/.test(text) ||
    /^\s*(como|que|cual|antes una pregunta|explicame|no entiendo)\b/i.test(normalizedText(text));

  const appointmentStepReminder = () => {
    if (!appointmentFlow) return "";
    const prompts = [
      "tu nombre completo",
      "tu teléfono o WhatsApp",
      "el área legal de interés",
      "el día y la hora que prefieres",
    ];
    return `Cuando quieras, continuamos con tu cita: falta ${prompts[appointmentFlow.step]}. También puedes escribir “cancelar” para detener el agendamiento.`;
  };

  const showTyping = () => {
    const typing = document.createElement("div");
    typing.className = "chat-message chat-message-typing";
    typing.setAttribute("aria-label", "Escribiendo");
    typing.innerHTML = 'Escribiendo<span class="typing-dots" aria-hidden="true"><i></i><i></i><i></i></span>';
    messages.appendChild(typing);
    messages.scrollTop = messages.scrollHeight;
    return typing;
  };

  const appointmentWhatsAppUrl = (appointment) => buildWhatsAppUrl([
    "Hola Dr. Martín Moreno, solicito agendar una cita desde la web:",
    `• Nombre: ${appointment.nombre}`,
    `• Teléfono: ${appointment.telefono}`,
    `• Área / Caso: ${appointment.servicio}`,
    `• Día y hora preferida: ${appointment.fechaHora}`,
  ].join("\n"));

  const sendAppointment = async () => {
    const appointment = appointmentFlow;
    if (!appointment) return;
    const payload = {
      tipo: "cita_ia",
      nombre: appointment.nombre,
      telefono: appointment.telefono,
      servicio: appointment.servicio,
      fechaHora: appointment.fechaHora,
    };
    const whatsappUrl = appointmentWhatsAppUrl(appointment);
    const typing = showTyping();

    try {
      const data = await postToAppsScript(payload);
      typing.remove();
      appendActionMessage(
        data.ok === true
          ? "✅ Cita agendada y notificada al correo del despacho. También puedes enviarla directo al WhatsApp del abogado:"
          : data.message || "No fue posible confirmar la cita.",
        "Enviar cita al WhatsApp del Abogado",
        whatsappUrl
      );
      appointmentFlow = null;
    } catch (error) {
      typing.remove();
      console.error("No se pudo enviar la solicitud de cita desde el asistente:", error);
      const retryBubble = appendMessage(`No fue posible registrar o notificar la cita. ${error.message}`);
      retryBubble.classList.add("chat-message-card");
      const retryButton = document.createElement("button");
      retryButton.type = "button";
      retryButton.className = "chat-action-button";
      retryButton.textContent = "Reintentar envío de cita";
      retryButton.addEventListener("click", () => {
        if (isSending) return;
        isSending = true;
        input.disabled = true;
        sendButton.disabled = true;
        sendAppointment().finally(() => {
          isSending = false;
          input.disabled = false;
          sendButton.disabled = false;
          input.focus();
        });
      });
      retryBubble.appendChild(retryButton);
      messages.scrollTop = messages.scrollHeight;
    }
  };

  const handleGuidedFlow = async (userMessage) => {
    if (appointmentFlow) {
      if (/\bcancelar\b|\bcancela\b/.test(normalizedText(userMessage))) {
        appointmentFlow = null;
        appendMessage("De acuerdo, cancelé el agendamiento. Puedes retomarlo cuando quieras escribiendo “agendar cita”.");
        return true;
      }
      if (isQuestionDuringAppointment(userMessage)) {
        return false;
      }
      const appointmentFields = ["nombre", "telefono", "servicio", "fechaHora"];
      const currentField = appointmentFields[appointmentFlow.step];
      appointmentFlow[currentField] = userMessage;
      appointmentFlow.step += 1;
      if (appointmentFlow.step < appointmentFields.length) {
        const prompts = [
          "¿Cuál es tu número de teléfono o WhatsApp de contacto?",
          "¿Cuál es el área legal de interés? (Administrativo, Disciplinario, Penal, Penal Militar o Familia)",
          "¿Qué día y hora prefieres para la cita?",
        ];
        appendMessage(prompts[appointmentFlow.step - 1]);
        return;
      }
      await sendAppointment();
      return;
    }

    if (contactFlow) {
      if (contactFlow.step === "name") {
        contactFlow.nombre = userMessage;
        contactFlow.step = "consultation";
        appendMessage("Gracias. Ahora cuéntame brevemente cuál es tu consulta.");
        return;
      }
      contactFlow.consulta = userMessage;
      const whatsappUrl = buildWhatsAppUrl([
        "Hola, quiero comunicarme con el Dr. Martín Moreno.",
        `Nombre: ${contactFlow.nombre}`,
        `Consulta: ${contactFlow.consulta}`,
      ].join("\n"));
      appendActionMessage(
        "Ya preparé tu mensaje con el nombre y el resumen de tu consulta.",
        "Continuar en WhatsApp con el Abogado",
        whatsappUrl
      );
      contactFlow = null;
      return;
    }

    const normalized = normalizedText(userMessage);
    if (/\b(agendar|agenda|reservar|reserva|quiero una cita|cita)\b/.test(normalized)) {
      appointmentFlow = { step: 0 };
      appendMessage("Con gusto. Para solicitar tu cita, dime tu nombre completo.");
      return;
    }
    if (
      /\b(hablar|comunicarme|comunicar|contactar|contactarme)\b.{0,45}\b(abogado|martin|doctor|dr)\b/.test(normalized) ||
      /\b(no entiendo|quiero hablar con alguien|asesor humano)\b/.test(normalized)
    ) {
      contactFlow = { step: "name" };
      appendMessage("Con gusto te comunico directamente con el Dr. Martín Moreno. Por favor déjame aquí tu nombre completo y un breve resumen de tu consulta para enviarte directo a WhatsApp.");
      return;
    }
    return false;
  };

  const sendMessage = async (text) => {
    const userMessage = text.trim();
    if (!userMessage || isSending) return;

    isSending = true;
    input.disabled = true;
    sendButton.disabled = true;
    appendMessage(userMessage, "user");

    const hadAppointmentInProgress = Boolean(appointmentFlow);
    const flowHandled = await handleGuidedFlow(userMessage);
    if (flowHandled !== false) {
      isSending = false;
      input.disabled = false;
      sendButton.disabled = false;
      input.focus();
      return;
    }

    const typing = showTyping();

    try {
      const data = await postToAppsScript({ tipo: "chat", message: userMessage });
      typing.remove();
      const reply = typeof data.reply === "string" ? data.reply : data.message;
      if (typeof reply !== "string" || !reply.trim()) {
        throw new Error(data.error || "El asistente no devolvió una respuesta.");
      }
      appendMessage(reply);
      if (hadAppointmentInProgress && appointmentFlow) {
        appendMessage(appointmentStepReminder());
      }
    } catch (error) {
      console.error("Error en el Asistente Jurídico IA:", error);
      typing.remove();
      appendMessage(`No fue posible obtener una respuesta. ${error.message}`, "error");
      if (hadAppointmentInProgress && appointmentFlow) {
        appendMessage(appointmentStepReminder());
      }
    } finally {
      isSending = false;
      input.disabled = false;
      sendButton.disabled = false;
      input.focus();
    }
  };

  const openChat = () => {
    chatWindow.hidden = false;
    toggleButton.setAttribute("aria-expanded", "true");
    if (!messages.childElementCount) showWelcome();
    window.setTimeout(() => input.focus(), 60);
  };

  const closeChat = () => {
    chatWindow.hidden = true;
    toggleButton.setAttribute("aria-expanded", "false");
    toggleButton.focus();
  };

  toggleButton.addEventListener("click", () => {
    if (chatWindow.hidden) openChat();
    else closeChat();
  });
  closeButton.addEventListener("click", closeChat);
  resetButton.addEventListener("click", () => {
    appointmentFlow = null;
    contactFlow = null;
    showWelcome(true);
    input.focus();
  });
  chatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input.value;
    input.value = "";
    messages.querySelector(".suggestion-list")?.remove();
    sendMessage(text);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !chatWindow.hidden) closeChat();
  });

  showWelcome(true);
}

document.addEventListener("DOMContentLoaded", () => {
  document.documentElement.classList.add("js-ready");
  const year = document.getElementById("current-year");
  if (year) year.textContent = String(new Date().getFullYear());
  initNavigation();
  initScrollEffects();
  initGeneralWhatsAppLinks();
  initConsultationForm();
  initProcessModal();
  initPrivacyModal();
  initLegalAssistant();
});
