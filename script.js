const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxvFcsQ0IDM3qO-iSjG6Gp99tp4GHXvKP6086fiqYrgA_qnBLIMYIRBypBVy9G2QoTd/exec";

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

  menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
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
      servicio: fields.servicio.value,
      mensaje: fields.mensaje.value.trim(),
    };
    const errors = {
      nombre: values.nombre.length < 3 ? "Ingresa tu nombre completo (mínimo 3 caracteres)." : "",
      telefono: values.telefono.length !== 10 ? "Ingresa un celular colombiano válido de 10 dígitos." : "",
      correo: !fields.correo.validity.valid ? "Ingresa un correo electrónico válido." : "",
      servicio: !values.servicio ? "Selecciona el área legal de interés." : "",
      mensaje: values.mensaje.length < 8 ? "Cuéntanos brevemente tu situación (mínimo 8 caracteres)." : "",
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
      mensaje: result.values.mensaje,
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
  const suggestedQuestions = [
    "¿Atienden procesos disciplinarios de Policía o FF. MM.?",
    "¿Qué servicios prestan en Derecho Policivo o Civil?",
    "Necesito orientación en un asunto laboral o de familia.",
  ];

  const appendMessage = (text, type = "assistant") => {
    const bubble = document.createElement("div");
    bubble.className = `chat-message${type === "user" ? " chat-message-user" : ""}${type === "error" ? " chat-message-error" : ""}`;
    bubble.textContent = text;
    messages.appendChild(bubble);
    messages.scrollTop = messages.scrollHeight;
    return bubble;
  };

  const showWelcome = () => {
    messages.replaceChildren();
    appendMessage(
      "Hola, soy el Asistente Jurídico IA de Martín Moreno Abogados. Puedo ofrecer orientación general sobre Derecho Administrativo, Disciplinario, Policivo, Penal, Penal Militar, Civil, de Familia y Laboral en Colombia. ¿Cuál es tu consulta?"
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

  const sendMessage = async (text) => {
    const userMessage = text.trim();
    if (!userMessage || isSending) return;

    isSending = true;
    input.disabled = true;
    sendButton.disabled = true;
    appendMessage(userMessage, "user");

    const typing = document.createElement("div");
    typing.className = "chat-message chat-message-typing";
    typing.setAttribute("aria-label", "Escribiendo");
    typing.innerHTML = 'Escribiendo<span class="typing-dots" aria-hidden="true"><i></i><i></i><i></i></span>';
    messages.appendChild(typing);
    messages.scrollTop = messages.scrollHeight;

    try {
      const data = await postToAppsScript({ tipo: "chat", message: userMessage });
      typing.remove();
      const reply = typeof data.reply === "string" ? data.reply : data.message;
      if (typeof reply !== "string" || !reply.trim()) {
        throw new Error(data.error || "El asistente no devolvió una respuesta.");
      }
      appendMessage(reply);
    } catch (error) {
      console.error("Error en el Asistente Jurídico IA:", error);
      typing.remove();
      appendMessage(`No fue posible obtener una respuesta. ${error.message}`, "error");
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
    showWelcome();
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

  showWelcome();
}

document.addEventListener("DOMContentLoaded", () => {
  document.documentElement.classList.add("js-ready");
  const year = document.getElementById("current-year");
  if (year) year.textContent = String(new Date().getFullYear());
  initNavigation();
  initScrollEffects();
  initConsultationForm();
  initLegalAssistant();
});
