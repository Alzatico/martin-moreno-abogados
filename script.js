/**
 * ============================================================================
 * MARTÍN MORENO ABOGADOS — LÓGICA DE INTERFAZ, VALIDACIÓN Y CONEXIÓN IA
 * ============================================================================
 */

const CONFIG = {
  N8N_WEBHOOK_URL:
    'https://script.google.com/macros/s/AKfycbzcjU-0vR-pgUfsE8i4d3R6jF3XS5pUPkPcB1h6hYEjg9xyHNffTcby9cs7Rui_2JGeww/exec',
  WHATSAPP_NUMBER: '573197136329',
  DEMO_DELAY_MS: 900,
};

/**
 * Contenido detallado de los 5 Servicios Jurídicos para el Modal Ejecutivo.
 */
const SERVICE_DETAILS = {
  'Derecho Administrativo': {
    title: 'DERECHO ADMINISTRATIVO',
    audience: 'Dirigido a: Funcionarios públicos, contratistas, Policía, FF.MM. y ciudadanos',
    description:
      'Prestamos asesoría y representación con abogados expertos en Derecho Administrativo para la presentación de las diferentes acciones ante entidades públicas y la jurisdicción contencioso-administrativa.',
    items: [
      'Acción de nulidad',
      'Acción de nulidad y restablecimiento del derecho',
      'Responsabilidad del Estado (Acción de reparación directa)',
      'Acción popular',
      'Acción de cumplimiento',
      'Acción de tutela',
      'Acción contractual',
    ],
  },
  'Derecho Disciplinario': {
    title: 'DERECHO DISCIPLINARIO',
    audience: 'Dirigido a: Servidores públicos, Policía Nacional y Fuerzas Militares',
    description:
      'Nuestros abogados tienen amplia experiencia en Derecho Disciplinario en el ámbito de función pública, Fuerzas Militares y Policía Nacional, haciendo seguimiento constante a cada diligencia o prueba.',
    items: [
      'Defensa desde el inicio de la indagación preliminar',
      'Descargos, solicitud y práctica de pruebas en etapa de investigación',
      'Representación y recursos hasta el fallo de primera o segunda instancia',
      'Atención integral de asuntos disciplinarios, prestacionales y administrativos',
      'Contacto permanente y reporte directo al investigado',
    ],
  },
  'Derecho Penal': {
    title: 'DERECHO PENAL',
    audience: 'Dirigido a: Personas naturales privadas o públicas en defensa o representación de víctimas',
    description:
      'Ofrecemos asesoría y defensa técnica integral en procesos penales en todas sus etapas, tanto para defensa como para representación de personas perjudicadas por conductas delictivas.',
    items: [
      'Defensa técnica en todas las etapas del proceso penal (Ley 906 de 2004)',
      'Representación en audiencias preliminares, preparatorias y juicio oral',
      'Representación de víctimas (personas naturales privadas o públicas)',
      'Garantía de los derechos a la verdad, la justicia y la reparación integral',
    ],
  },
  'Derecho Penal Militar': {
    title: 'DERECHO PENAL MILITAR',
    audience: 'Dirigido a: Miembros activos y en retiro de las Fuerzas Militares y Policía Nacional',
    description:
      'Realizamos el acompañamiento, asesoría y defensa especializada en cada uno de los procesos en los que, por razones del servicio, se vea inmerso el personal de las Fuerzas Militares o de la Policía Nacional.',
    items: [
      'Defensa especializada ante la Justicia Penal Militar por actos relacionados con el servicio',
      'Atención directa por abogados especialistas en derecho operacional y militar',
      'Coordinación estratégica con investigaciones disciplinarias paralelas',
      'Gestión de colisiones de competencia frente a la jurisdicción ordinaria',
    ],
  },
  'Derecho de Familia': {
    title: 'DERECHO DE FAMILIA',
    audience: 'Dirigido a: Familias, servidores públicos, miembros de la fuerza pública y particulares',
    description:
      'Asesoramos de manera integral y cercana en todos los asuntos de familia buscando la mejor fórmula de solución jurídica y protección patrimonial.',
    items: [
      'Divorcios, cesación de efectos civiles y nulidades matrimoniales',
      'Custodia de hijos, regulación de visitas y fijación de alimentos',
      'Sucesiones, acción de petición de herencia y nulidad de testamentos',
      'Unión marital de hecho, sociedad patrimonial y separación de bienes',
      'Patria potestad, privación de patria potestad, capitulaciones y adopciones',
    ],
  },
};

/* ============================================================================
   1. UTILIDADES DE VALIDACIÓN Y FORMATEO EN TIEMPO REAL
   ============================================================================ */

function extractColombianCellDigits(rawValue) {
  let digits = rawValue.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('57')) {
    digits = digits.slice(2);
  }
  return digits;
}

const Validators = {
  nombre(value) {
    const clean = value.trim();
    if (!clean) return 'Por favor ingresa tu nombre completo.';
    if (clean.length < 3) return 'El nombre debe tener al menos 3 caracteres.';
    return '';
  },

  telefono(value) {
    const digits = extractColombianCellDigits(value);
    if (!digits) return 'Ingresa tu número celular de 10 dígitos.';
    if (digits.length !== 10) {
      return 'Ingresa un número celular válido de 10 dígitos (sin el +57).';
    }
    return '';
  },

  email(value) {
    const clean = value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!clean) return 'Por favor ingresa tu correo electrónico.';
    if (!emailPattern.test(clean)) return 'El formato del correo electrónico no es válido.';
    return '';
  },

  servicio(value) {
    if (!value || !value.trim()) return 'Selecciona el área legal de interés.';
    return '';
  },

  otro_servicio() {
    return '';
  },

  mensaje() {
    return '';
  },

  politica(checked) {
    if (!checked) {
      return 'Debes autorizar el tratamiento de datos personales (Ley 1581) para continuar.';
    }
    return '';
  },
};

function setFieldFeedback(fieldEl, errorMessage) {
  const errorEl = document.getElementById(`error-${fieldEl.name}`);
  if (errorEl) {
    errorEl.textContent = errorMessage;
  }

  if (fieldEl.type === 'checkbox') {
    fieldEl.setAttribute('aria-invalid', errorMessage ? 'true' : 'false');
    return !errorMessage;
  }

  const visualTarget =
    fieldEl.name === 'telefono'
      ? document.getElementById('phone-input-group') || fieldEl
      : fieldEl;

  if (errorMessage) {
    visualTarget.classList.add('is-invalid');
    visualTarget.classList.remove('is-valid');
    fieldEl.setAttribute('aria-invalid', 'true');
  } else {
    visualTarget.classList.remove('is-invalid');
    if (fieldEl.value.trim() !== '') {
      visualTarget.classList.add('is-valid');
    } else {
      visualTarget.classList.remove('is-valid');
    }
    fieldEl.setAttribute('aria-invalid', 'false');
  }

  return !errorMessage;
}

function validateSingleField(fieldEl, formEl) {
  const validator = Validators[fieldEl.name];
  if (!validator) return true;

  const value = fieldEl.type === 'checkbox' ? fieldEl.checked : fieldEl.value;
  const errorMessage = validator(value, formEl || fieldEl.form);
  return setFieldFeedback(fieldEl, errorMessage);
}

function syncOtherServiceField(formEl) {
  const serviceSelect = formEl?.elements?.servicio;
  const otherGroup = document.getElementById('otro-servicio-group');
  const otherInput = document.getElementById('otro_servicio');

  if (!serviceSelect || !otherGroup || !otherInput) return;

  const isOther = serviceSelect.value === 'Otro';
  otherGroup.hidden = !isOther;
  otherInput.required = false;

  if (!isOther) {
    otherInput.value = '';
    otherInput.classList.remove('is-valid', 'is-invalid');
    otherInput.removeAttribute('aria-invalid');
    const errorEl = document.getElementById('error-otro_servicio');
    if (errorEl) errorEl.textContent = '';
  }
}

function validateForm(formEl) {
  const fieldNames = ['nombre', 'telefono', 'email', 'servicio', 'otro_servicio', 'mensaje', 'politica'];

  let allValid = true;
  let firstInvalidEl = null;

  fieldNames.forEach((name) => {
    const fieldEl = formEl.elements[name];
    if (!fieldEl) return;

    const isFieldValid = validateSingleField(fieldEl, formEl);
    if (!isFieldValid) {
      allValid = false;
      if (!firstInvalidEl) {
        firstInvalidEl = fieldEl;
      }
    }
  });

  if (firstInvalidEl) {
    firstInvalidEl.focus();
  }

  return allValid;
}

/* ============================================================================
   2. MANEJO DE ESTADO VISUAL DEL FORMULARIO Y CONEXIÓN CON GOOGLE APPS SCRIPT
   ============================================================================ */

function setSubmitLoadingState(submitBtn, isLoading) {
  const labelEl = submitBtn.querySelector('.btn-label');

  if (isLoading) {
    submitBtn.classList.add('is-loading');
    submitBtn.disabled = true;
    if (labelEl) labelEl.textContent = 'Enviando solicitud...';
  } else {
    submitBtn.classList.remove('is-loading');
    submitBtn.disabled = false;
    if (labelEl) labelEl.textContent = 'Solicitar Agendamiento';
  }
}

function buildConsultationPayload(formEl) {
  const cleanCellDigits = extractColombianCellDigits(formEl.elements.telefono.value);
  const formattedPhone = `57${cleanCellDigits}`;

  const selectedService = formEl.elements.servicio.value.trim();
  const otherServiceText = formEl.elements.otro_servicio?.value.trim() || '';
  const resolvedService =
    selectedService === 'Otro' && otherServiceText
      ? `Otro: ${otherServiceText}`
      : selectedService;

  return {
    nombre: formEl.elements.nombre.value.trim(),
    telefono: formattedPhone,
    correo: formEl.elements.email.value.trim().toLowerCase(),
    email: formEl.elements.email.value.trim().toLowerCase(),
    servicio: resolvedService,
    mensaje: formEl.elements.mensaje.value.trim(),
    acepta_politica_ley_1581: Boolean(formEl.elements.politica.checked),
    origen: 'Formulario Web - Martín Moreno Abogados',
    fecha_solicitud: new Date().toISOString(),
  };
}

function showSuccessScreen(formEl, payload) {
  const successBox = document.getElementById('form-success');
  const summaryBox = document.getElementById('success-summary');
  const successWaBtn = document.getElementById('success-whatsapp-btn');

  if (summaryBox) {
    summaryBox.replaceChildren();

    const rows = [
      ['Solicitante', payload.nombre],
      ['Área legal', payload.servicio],
      ['Teléfono / WhatsApp', `+${payload.telefono}`],
      ['Correo electrónico', payload.email],
    ];

    rows.forEach(([label, value]) => {
      const rowEl = document.createElement('div');
      const labelStrong = document.createElement('strong');
      labelStrong.textContent = `${label}: `;
      rowEl.appendChild(labelStrong);
      rowEl.appendChild(document.createTextNode(value));
      summaryBox.appendChild(rowEl);
    });
  }

  if (successWaBtn) {
    const waText =
      `Hola Dr. Martín, soy ${payload.nombre}. Acabo de enviar una solicitud en el sitio web ` +
      `sobre ${payload.servicio} y deseo atención inmediata.`;
    successWaBtn.href = `https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`;
  }

  formEl.hidden = true;
  if (successBox) {
    successBox.hidden = false;
  }
}

async function sendFormToGoogleAppsScript(payload) {
  if (!CONFIG.N8N_WEBHOOK_URL) {
    await new Promise((resolve) => setTimeout(resolve, CONFIG.DEMO_DELAY_MS));
    return;
  }

  await fetch(CONFIG.N8N_WEBHOOK_URL, {
    method: 'POST',
    mode: 'no-cors',
    body: JSON.stringify(payload),
  });
}

async function handleFormSubmit(event) {
  event.preventDefault();

  const formEl = event.currentTarget;
  const submitBtn = document.getElementById('submit-btn');
  const submitErrorEl = document.getElementById('form-submit-error');

  if (submitErrorEl) {
    submitErrorEl.hidden = true;
    submitErrorEl.textContent = '';
  }

  if (!validateForm(formEl)) {
    return;
  }

  const payload = buildConsultationPayload(formEl);
  setSubmitLoadingState(submitBtn, true);

  try {
    await sendFormToGoogleAppsScript(payload);
    showSuccessScreen(formEl, payload);
  } catch (error) {
    console.error('Error al enviar la solicitud de consulta:', error);
    if (submitErrorEl) {
      submitErrorEl.textContent =
        'No fue posible enviar tu solicitud en este momento. Por favor intenta de nuevo o contáctanos directamente por WhatsApp.';
      submitErrorEl.hidden = false;
    }
  } finally {
    setSubmitLoadingState(submitBtn, false);
  }
}

/* ============================================================================
   3. INICIALIZACIÓN DE COMPONENTES DE LA INTERFAZ
   ============================================================================ */

function preselectServiceAndScroll(serviceName) {
  const formEl = document.getElementById('consultation-form');
  const successBox = document.getElementById('form-success');
  const consultationSection = document.getElementById('consulta');
  const serviceSelect = document.getElementById('servicio');

  if (formEl && successBox && !successBox.hidden) {
    successBox.hidden = true;
    formEl.hidden = false;
  }

  if (serviceSelect && serviceName) {
    const optionExists = Array.from(serviceSelect.options).some(
      (opt) => opt.value === serviceName
    );
    if (optionExists) {
      serviceSelect.value = serviceName;
      syncOtherServiceField(formEl);
      validateSingleField(serviceSelect, formEl);
    }
  }

  if (consultationSection) {
    consultationSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function initConsultationForm() {
  const formEl = document.getElementById('consultation-form');
  const resetBtn = document.getElementById('reset-form-btn');
  const successBox = document.getElementById('form-success');
  const serviceSelect = document.getElementById('servicio');
  const phoneGroup = document.getElementById('phone-input-group');

  if (!formEl) return;

  if (serviceSelect) {
    serviceSelect.addEventListener('change', () => {
      syncOtherServiceField(formEl);
      if (serviceSelect.value === 'Otro') {
        document.getElementById('otro_servicio')?.focus();
      }
    });
    syncOtherServiceField(formEl);
  }

  const interactiveFields = formEl.querySelectorAll('input, select, textarea');
  interactiveFields.forEach((field) => {
    const eventType = field.type === 'checkbox' || field.tagName === 'SELECT' ? 'change' : 'blur';

    field.addEventListener(eventType, () => validateSingleField(field, formEl));

    if (field.type !== 'checkbox' && field.tagName !== 'SELECT') {
      field.addEventListener('input', () => {
        const visualTarget = field.name === 'telefono' && phoneGroup ? phoneGroup : field;
        if (visualTarget.classList.contains('is-invalid')) {
          validateSingleField(field, formEl);
        }
      });
    }
  });

  formEl.addEventListener('submit', handleFormSubmit);

  if (resetBtn && successBox) {
    resetBtn.addEventListener('click', () => {
      formEl.reset();
      syncOtherServiceField(formEl);
      phoneGroup?.classList.remove('is-valid', 'is-invalid');
      interactiveFields.forEach((field) => {
        field.classList.remove('is-valid', 'is-invalid');
        field.removeAttribute('aria-invalid');
        const errorEl = document.getElementById(`error-${field.name}`);
        if (errorEl) errorEl.textContent = '';
      });
      successBox.hidden = true;
      formEl.hidden = false;
      formEl.elements.nombre?.focus();
    });
  }
}

function initServiceDetailsModal() {
  const modal = document.getElementById('service-modal');
  const titleEl = document.getElementById('service-modal-title');
  const audienceEl = document.getElementById('service-modal-audience');
  const descEl = document.getElementById('service-modal-desc');
  const listEl = document.getElementById('service-modal-list');
  const closeBtn = document.getElementById('close-service-modal');
  const cancelBtn = document.getElementById('cancel-service-modal');
  const scheduleBtn = document.getElementById('schedule-service-modal');
  const triggers = document.querySelectorAll('.js-open-service-modal');

  if (!modal || !triggers.length) return;

  let activeServiceKey = '';

  const openModal = (serviceKey) => {
    const data = SERVICE_DETAILS[serviceKey];
    if (!data) return;

    activeServiceKey = serviceKey;
    if (titleEl) titleEl.textContent = data.title;
    if (audienceEl) audienceEl.textContent = data.audience;
    if (descEl) descEl.textContent = data.description;

    if (listEl) {
      listEl.replaceChildren();
      data.items.forEach((itemText) => {
        const li = document.createElement('li');
        li.textContent = itemText;
        listEl.appendChild(li);
      });
    }

    modal.hidden = false;
    closeBtn?.focus();
  };

  const closeModal = () => {
    modal.hidden = true;
  };

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const serviceKey = trigger.getAttribute('data-service') || '';
      openModal(serviceKey);
    });
  });

  closeBtn?.addEventListener('click', closeModal);
  cancelBtn?.addEventListener('click', closeModal);

  scheduleBtn?.addEventListener('click', () => {
    const selected = activeServiceKey;
    closeModal();
    preselectServiceAndScroll(selected);
  });

  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) {
      closeModal();
    }
  });
}

function initAboutTabs() {
  const tabButtons = document.querySelectorAll('[data-about-tab]');
  const panels = document.querySelectorAll('.about-panel[role="tabpanel"]');

  if (!tabButtons.length || !panels.length) return;

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetKey = btn.getAttribute('data-about-tab');

      tabButtons.forEach((item) => {
        const active = item === btn;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', String(active));
      });

      panels.forEach((panel) => {
        const isMatch = panel.id === `panel-${targetKey}`;
        panel.hidden = !isMatch;
        panel.classList.toggle('is-active', isMatch);
      });
    });
  });
}

function initProcessQueryModal() {
  const modal = document.getElementById('process-modal');
  const openTriggers = document.querySelectorAll('.js-open-process-modal');
  const closeBtn = document.getElementById('close-process-modal');
  const cancelBtn = document.getElementById('cancel-process-modal');
  const formEl = document.getElementById('process-query-form');
  const nombreInput = document.getElementById('proc-nombre');
  const docInput = document.getElementById('proc-documento');
  const notaInput = document.getElementById('proc-nota');
  const fileInput = document.getElementById('proc-archivo');
  const fileLabel = document.getElementById('proc-archivo-label');

  if (!modal || !formEl) return;

  const defaultFileText = 'Adjuntar archivo de referencia (PDF, imagen o documento)';

  const openModal = () => {
    modal.hidden = false;
    nombreInput?.focus();
  };

  const closeModal = () => {
    modal.hidden = true;
  };

  openTriggers.forEach((trigger) => {
    trigger.addEventListener('click', openModal);
  });

  closeBtn?.addEventListener('click', closeModal);
  cancelBtn?.addEventListener('click', closeModal);

  if (fileInput && fileLabel) {
    fileInput.addEventListener('change', () => {
      const selectedFile = fileInput.files?.[0];
      fileLabel.textContent = selectedFile
        ? `Archivo seleccionado: ${selectedFile.name}`
        : defaultFileText;
    });
  }

  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) {
      closeModal();
    }
  });

  formEl.addEventListener('submit', (event) => {
    event.preventDefault();

    const nombre = nombreInput?.value.trim() || '';
    const documento = docInput?.value.trim() || '';
    const tipoSelected = formEl.querySelector('input[name="proc_tipo"]:checked')?.value || 'Estado del proceso';
    const nota = notaInput?.value.trim() || '';
    const fileName = fileInput?.files?.[0]?.name || '';

    const parts = ['Hola Martín Moreno Abogados, deseo realizar una consulta de cliente:'];
    if (nombre) parts.push(`• Nombre: ${nombre}`);
    if (documento) parts.push(`• Cédula / Radicado: ${documento}`);
    if (tipoSelected) parts.push(`• Tipo de consulta: ${tipoSelected}`);
    if (nota) parts.push(`• Nota adicional: ${nota}`);
    if (fileName) parts.push(`• Archivo adjunto de referencia: ${fileName}`);

    const whatsappUrl = `https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(parts.join('\n'))}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    closeModal();
  });
}

function initNavbar() {
  const wrapper = document.querySelector('.navbar-wrapper');
  const toggleBtn = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  const updateScrollState = () => {
    if (!wrapper) return;
    wrapper.classList.toggle('is-scrolled', window.scrollY > 24);
  };

  window.addEventListener('scroll', updateScrollState, { passive: true });
  updateScrollState();

  if (!toggleBtn || !mobileMenu) return;

  const closeMenu = () => {
    toggleBtn.setAttribute('aria-expanded', 'false');
    mobileMenu.hidden = true;
  };

  toggleBtn.addEventListener('click', () => {
    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    toggleBtn.setAttribute('aria-expanded', String(!isExpanded));
    mobileMenu.hidden = isExpanded;
  });

  mobileMenu.querySelectorAll('a, button').forEach((item) => {
    item.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !mobileMenu.hidden) {
      closeMenu();
    }
  });
}

function initPolicyModal() {
  const modal = document.getElementById('policy-modal');
  const openBtns = [
    document.getElementById('open-policy-modal'),
    document.getElementById('open-policy-footer'),
  ].filter(Boolean);
  const closeBtn = document.getElementById('close-policy-modal');
  const acceptBtn = document.getElementById('accept-policy-modal');
  const policyCheckbox = document.getElementById('politica');

  if (!modal) return;

  const openModal = () => {
    modal.hidden = false;
    closeBtn?.focus();
  };

  const closeModal = () => {
    modal.hidden = true;
  };

  openBtns.forEach((btn) => btn.addEventListener('click', openModal));
  closeBtn?.addEventListener('click', closeModal);

  acceptBtn?.addEventListener('click', () => {
    if (policyCheckbox) {
      policyCheckbox.checked = true;
      validateSingleField(policyCheckbox, policyCheckbox.form);
    }
    closeModal();
  });

  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) {
      closeModal();
    }
  });
}

function initScrollReveal() {
  const revealItems = document.querySelectorAll('.reveal');
  if (!revealItems.length) return;

  if (!('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  revealItems.forEach((el) => observer.observe(el));
}

function initDynamicLinksAndYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const defaultMessage = encodeURIComponent(
    'Hola, deseo agendar una consulta legal con Martín Moreno Abogados.'
  );
  const waLinks = document.querySelectorAll('.js-whatsapp-link');
  waLinks.forEach((link) => {
    link.href = `https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${defaultMessage}`;
  });
}

/* ============================================================================
   4. CANAL C: ASISTENTE JURÍDICO IA ILIMITADO (CONECTADO A GEMINI EN APPS SCRIPT)
   ============================================================================ */

function initLegalAssistant() {
  const toggleBtn = document.getElementById('assistant-toggle-btn');
  const closeBtn = document.getElementById('assistant-close-btn');
  const resetBtn = document.getElementById('assistant-reset-btn');
  const chatWindow = document.getElementById('assistant-window');
  const messagesBox = document.getElementById('assistant-messages');
  const chatForm = document.getElementById('assistant-chat-form');
  const chatInput = document.getElementById('assistant-chat-input');
  const sendBtn = document.getElementById('assistant-send-btn');

  if (!toggleBtn || !chatWindow || !messagesBox || !chatForm || !chatInput) return;

  let conversationHistory = [];
  let isSending = false;

  const SUGGESTED_QUESTIONS = [
    '¿Atienden procesos disciplinarios de Policía o FF.MM.?',
    '¿Cómo funciona una demanda de reparación directa?',
    'Necesito asesoría en divorcio o custodia',
  ];

  const scrollChatToBottom = () => {
    messagesBox.scrollTop = messagesBox.scrollHeight;
  };

  const appendMessage = (text, sender = 'bot', extraClass = '') => {
    const bubble = document.createElement('div');
    bubble.className = `assistant-msg assistant-msg--${sender}${extraClass ? ` ${extraClass}` : ''}`;
    bubble.textContent = text;
    messagesBox.appendChild(bubble);
    scrollChatToBottom();
    return bubble;
  };

  const resetChat = () => {
    conversationHistory = [];
    messagesBox.replaceChildren();
    appendMessage(
      'Bienvenido al Asistente Jurídico IA de Martín Moreno Abogados. Puedo orientarte de forma ilimitada sobre Derecho Administrativo, Disciplinario, Penal, Penal Militar y de Familia en Colombia. ¿Cuál es tu consulta?',
      'bot'
    );

    const quickGrid = document.createElement('div');
    quickGrid.className = 'assistant-quick-grid';
    SUGGESTED_QUESTIONS.forEach((qText) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'assistant-quick-btn';
      btn.textContent = qText;
      btn.addEventListener('click', () => {
        quickGrid.remove();
        sendQuestionToAI(qText);
      });
      quickGrid.appendChild(btn);
    });

    messagesBox.appendChild(quickGrid);
    scrollChatToBottom();
  };

  const sendQuestionToAI = async (questionText) => {
    const cleanQuestion = questionText.trim();
    if (!cleanQuestion || isSending) return;

    isSending = true;
    chatInput.disabled = true;
    if (sendBtn) sendBtn.disabled = true;

    appendMessage(cleanQuestion, 'user');
    const typingBubble = appendMessage('Analizando consulta jurídica...', 'bot', 'assistant-msg--typing');

    try {
      const response = await fetch(CONFIG.N8N_WEBHOOK_URL, {
        method: 'POST',
        redirect: 'follow',
        body: JSON.stringify({
          tipo: 'chat_ia',
          mensaje: cleanQuestion,
          historial: conversationHistory.slice(-6),
        }),
      });

      const rawText = await response.text();
      let replyText = '';

      try {
        const parsed = JSON.parse(rawText);
        replyText = parsed.reply || parsed.message || '';
      } catch {
        replyText = rawText;
      }

      typingBubble.remove();

      if (!replyText) {
        replyText =
          'No recibí respuesta del servidor en este instante. Verifica que tu Google Apps Script tenga configurada la API Key de Gemini y publicada su Nueva versión.';
      }

      appendMessage(replyText, 'bot');
      conversationHistory.push(
        { role: 'user', text: cleanQuestion },
        { role: 'model', text: replyText }
      );
    } catch (error) {
      console.error('Error en Asistente Jurídico IA:', error);
      typingBubble.remove();
      appendMessage(
        'Ocurrió un problema de conexión con el asistente. Puedes intentarlo de nuevo o escribirnos directamente por el botón de WhatsApp.',
        'bot'
      );
    } finally {
      isSending = false;
      chatInput.disabled = false;
      if (sendBtn) sendBtn.disabled = false;
      chatInput.focus();
    }
  };

  chatForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = chatInput.value;
    chatInput.value = '';
    const existingSuggestions = messagesBox.querySelector('.assistant-quick-grid');
    if (existingSuggestions) existingSuggestions.remove();
    sendQuestionToAI(text);
  });

  const openChat = () => {
    chatWindow.hidden = false;
    toggleBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('assistant-is-open');
    if (!messagesBox.childElementCount) {
      resetChat();
    }
    setTimeout(() => chatInput.focus(), 80);
  };

  const closeChat = () => {
    chatWindow.hidden = true;
    toggleBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('assistant-is-open');
  };

  toggleBtn.addEventListener('click', () => {
    if (chatWindow.hidden) {
      openChat();
    } else {
      closeChat();
    }
  });

  closeBtn?.addEventListener('click', closeChat);
  resetBtn?.addEventListener('click', resetChat);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !chatWindow.hidden) {
      closeChat();
    }
  });

  resetChat();
}

document.addEventListener('DOMContentLoaded', () => {
  initDynamicLinksAndYear();
  initNavbar();
  initScrollReveal();
  initAboutTabs();
  initServiceDetailsModal();
  initProcessQueryModal();
  initPolicyModal();
  initConsultationForm();
  initLegalAssistant();
});