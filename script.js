/**
 * ============================================================================
 * MARTÍN MORENO ABOGADOS — LÓGICA DE INTERFAZ, VALIDACIÓN Y CONEXIÓN N8N
 * ============================================================================
 * Arquitectura modular en JavaScript puro (ES6+), sin dependencias externas.
 * Listo para despliegue directo en hosting compartido (Hostinger).
 */

/**
 * CONFIGURACIÓN CENTRALIZADA
 * Conserva CONFIG.N8N_WEBHOOK_URL y CONFIG.WHATSAPP_NUMBER.
 */
const CONFIG = {
  N8N_WEBHOOK_URL:
    'https://script.google.com/macros/s/AKfycbzcjU-0vR-pgUfsE8i4d3R6jF3XS5pUPkPcB1h6hYEjg9xyHNffTcby9cs7Rui_2JGeww/exec',
  WHATSAPP_NUMBER: '573142734514',
  DEMO_DELAY_MS: 900,
};

/**
 * Contenido detallado de los 5 Servicios Jurídicos para el Modal Informativo.
 */
const SERVICE_DETAILS = {
  'Derecho Administrativo': {
    title: 'DERECHO ADMINISTRATIVO',
    description:
      'Prestamos asesoría y representación con abogados expertos en Derecho Administrativo para la presentación de las diferentes acciones ante entidades públicas: Acción de nulidad, Acción de nulidad y restablecimiento del derecho, Responsabilidad del Estado (Acción de reparación directa), Acción popular, Acción de cumplimiento, Acción de tutela y Acción contractual.',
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
    description:
      'Nuestros abogados tienen amplia experiencia en Derecho Disciplinario en el ámbito de función pública, Fuerzas Militares y Policía Nacional. Asumimos temas disciplinarios, prestacionales y administrativos desde el inicio de la indagación preliminar hasta el fallo de primera o segunda instancia, haciendo seguimiento a cada diligencia o prueba y manteniendo contacto constante con el investigado.',
    items: [
      'Derecho Disciplinario en función pública, Fuerzas Militares y Policía Nacional',
      'Asuntos disciplinarios, prestacionales y administrativos',
      'Defensa desde el inicio de la indagación preliminar',
      'Representación hasta el fallo de primera o segunda instancia',
      'Seguimiento permanente a cada diligencia o prueba y contacto constante con el investigado',
    ],
  },
  'Derecho Penal': {
    title: 'DERECHO PENAL',
    description:
      'Ofrecemos asesoría y defensa técnica integral en procesos penales en todas sus etapas, tanto para defensa como para representación de personas naturales privadas o públicas perjudicadas por conductas delictivas, buscando garantizar sus derechos a la verdad, la justicia y la reparación en todas sus formas.',
    items: [
      'Asesoría y defensa técnica integral en procesos penales en todas sus etapas',
      'Representación de personas naturales privadas o públicas perjudicadas por conductas delictivas',
      'Garantía de los derechos a la verdad, la justicia y la reparación en todas sus formas',
    ],
  },
  'Derecho Penal Militar': {
    title: 'DERECHO PENAL MILITAR',
    description:
      'Realizamos el acompañamiento, asesoría y defensa especializada en cada uno de los procesos en los que, por razones del servicio, se vea inmerso el personal de las Fuerzas Militares o de la Policía Nacional. Procesos atendidos por especialistas y coordinados con las investigaciones disciplinarias paralelas y colisiones de competencia con la jurisdicción ordinaria.',
    items: [
      'Acompañamiento, asesoría y defensa especializada por actos del servicio (FF.MM. y Policía Nacional)',
      'Atención directa por abogados especialistas en Justicia Penal Militar',
      'Coordinación estratégica con investigaciones disciplinarias paralelas',
      'Gestión de colisiones de competencia con la jurisdicción ordinaria',
    ],
  },
  'Derecho de Familia': {
    title: 'DERECHO DE FAMILIA',
    description:
      'Asesoramos de manera integral y cercana en todos los asuntos de familia buscando la mejor fórmula de solución jurídica: Nulidades matrimoniales, Sucesiones, Separación de bienes, Patria potestad, Capitulaciones matrimoniales, Divorcios, Acción de petición de herencia, Custodia de hijos, Procesos de adopción, Unión marital de hecho, Nulidad de testamentos y Privación de patria potestad.',
    items: [
      'Nulidades matrimoniales y Divorcios',
      'Sucesiones y Acción de petición de herencia',
      'Separación de bienes y Capitulaciones matrimoniales',
      'Patria potestad y Privación de patria potestad',
      'Custodia de hijos y Procesos de adopción',
      'Unión marital de hecho y Nulidad de testamentos',
    ],
  },
};

/* ============================================================================
   1. UTILIDADES DE VALIDACIÓN Y FORMATEO EN TIEMPO REAL
   ============================================================================ */

/**
 * Extrae exactamente los 10 dígitos del celular colombiano (sin duplicar el 57
 * si el usuario lo pegó desde el portapapeles).
 */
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
    // Campo opcional cuando se selecciona "Otro"
    return '';
  },

  mensaje() {
    // Campo opcional según especificación del formulario de asesoría legal
    return '';
  },

  politica(checked) {
    if (!checked) {
      return 'Debes autorizar el tratamiento de datos personales (Ley 1581) para continuar.';
    }
    return '';
  },
};

/**
 * Muestra u oculta el error visual y accesible de un campo del formulario.
 */
function setFieldFeedback(fieldEl, errorMessage) {
  const errorEl = document.getElementById(`error-${fieldEl.name}`);
  if (errorEl) {
    errorEl.textContent = errorMessage;
  }

  if (fieldEl.type === 'checkbox') {
    fieldEl.setAttribute('aria-invalid', errorMessage ? 'true' : 'false');
    return !errorMessage;
  }

  // En el campo teléfono el borde visual pertenece al contenedor .phone-input-group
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

/**
 * Valida un campo individual según su atributo `name`.
 */
function validateSingleField(fieldEl, formEl) {
  const validator = Validators[fieldEl.name];
  if (!validator) return true;

  const value = fieldEl.type === 'checkbox' ? fieldEl.checked : fieldEl.value;
  const errorMessage = validator(value, formEl || fieldEl.form);
  return setFieldFeedback(fieldEl, errorMessage);
}

/**
 * Muestra u oculta el campo opcional `otro_servicio` cuando se selecciona "Otro".
 */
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

/**
 * Valida todos los campos requeridos del formulario.
 */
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
   2. MANEJO DE ESTADO VISUAL DEL FORMULARIO Y CONEXIÓN CON N8N
   ============================================================================ */

/**
 * Alterna el estado visual de carga en el botón de envío.
 */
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

/**
 * Construye el objeto JSON limpio y estructurado para el Webhook de n8n.
 * - Concatena automáticamente `"57"` + los 10 dígitos limpios del teléfono.
 * - Si se seleccionó `"Otro"` y hay texto en `otro_servicio`, envía `"Otro: <texto>"`.
 */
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
    email: formEl.elements.email.value.trim().toLowerCase(),
    servicio: resolvedService,
    mensaje: formEl.elements.mensaje.value.trim(),
    acepta_politica_ley_1581: Boolean(formEl.elements.politica.checked),
    origen: 'Landing Page - Martín Moreno Abogados',
    portal_referencia: 'martinmorenoabogados.digitalcard.lat',
    fecha_solicitud: new Date().toISOString(),
  };
}

/**
 * Muestra la pantalla elegante de confirmación con resumen de la solicitud.
 */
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

/**
 * Envía un objeto JSON a Google Apps Script usando `method: 'POST'` y `mode: 'no-cors'`
 * para evitar bloqueos CORS desde Vercel o hosting estático.
 */
async function sendToGoogleAppsScript(payload) {
  if (!CONFIG.N8N_WEBHOOK_URL) {
    console.info('[Demo Mode] Payload JSON listo:', payload);
    await new Promise((resolve) => setTimeout(resolve, CONFIG.DEMO_DELAY_MS));
    return;
  }

  await fetch(CONFIG.N8N_WEBHOOK_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify(payload),
  });
}

/**
 * Función principal modular y comentada para enviar el formulario a Google Apps Script.
 * Captura todos los campos en JSON y los envía mediante fetch (POST, mode: 'no-cors').
 *
 * @param {SubmitEvent} event - Evento submit del formulario de consulta.
 */
async function handleFormSubmit(event) {
  event.preventDefault();

  const formEl = event.currentTarget;
  const submitBtn = document.getElementById('submit-btn');
  const submitErrorEl = document.getElementById('form-submit-error');

  if (submitErrorEl) {
    submitErrorEl.hidden = true;
    submitErrorEl.textContent = '';
  }

  // 1. Validar todos los campos requeridos antes de enviar
  if (!validateForm(formEl)) {
    return;
  }

  // 2. Construir el payload JSON (telefono: "57" + 10 dígitos)
  const payload = buildConsultationPayload(formEl);

  // 3. Activar estado visual de carga ("Enviando solicitud...")
  setSubmitLoadingState(submitBtn, true);

  try {
    // 4. Envío HTTP POST (no-cors) en formato JSON hacia Google Apps Script
    await sendToGoogleAppsScript(payload);

    // 5. Mostrar pantalla elegante de confirmación con opción directa a WhatsApp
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

/**
 * Selecciona el área legal en el formulario y hace scroll suave hasta `#consulta`.
 */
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

  // Sincronizar campo condicional "Otro" al cambiar el área legal
  if (serviceSelect) {
    serviceSelect.addEventListener('change', () => {
      syncOtherServiceField(formEl);
      if (serviceSelect.value === 'Otro') {
        document.getElementById('otro_servicio')?.focus();
      }
    });
    syncOtherServiceField(formEl);
  }

  // Validación en tiempo real al perder foco o corregir errores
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

/**
 * Modal informativo de Servicios Jurídicos ("Ver detalles del servicio" +
 * botón "Agendar asesoría en esta área").
 */
function initServiceDetailsModal() {
  const modal = document.getElementById('service-modal');
  const titleEl = document.getElementById('service-modal-title');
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

/**
 * Pestañas interactivas de la sección "Conócenos" (Quiénes Somos, Misión, Visión).
 */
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

/**
 * Modal "Consulta tu Proceso y Estado de Cuenta" con campos opcionales,
 * archivo/nota opcional y redirección directa a WhatsApp.
 */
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

/**
 * Controla el menú móvil y el estado visual del navbar al hacer scroll.
 */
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

/**
 * Controla la ventana modal de Política de Tratamiento de Datos (Ley 1581).
 */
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

/**
 * Animaciones sutiles al entrar en pantalla (IntersectionObserver).
 */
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

/**
 * Sincroniza enlaces de WhatsApp desde CONFIG.WHATSAPP_NUMBER y año en footer.
 */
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

/**
 * Widget Flotante "Asistente Jurídico Virtual" con flujo guiado en 3 pasos:
 * 1) Saludo y selección rápida de área jurídica
 * 2) Orientación breve (experiencia desde 2013) + captura de Nombre y WhatsApp
 * 3) Registro silencioso en Google Apps Script + botón hacia WhatsApp del Dr. Martín
 */
function initLegalAssistant() {
  const toggleBtn = document.getElementById('assistant-toggle-btn');
  const closeBtn = document.getElementById('assistant-close-btn');
  const resetBtn = document.getElementById('assistant-reset-btn');
  const chatWindow = document.getElementById('assistant-window');
  const messagesBox = document.getElementById('assistant-messages');

  if (!toggleBtn || !chatWindow || !messagesBox) return;

  const AREA_GUIDANCE = {
    'Derecho Administrativo':
      'Desde 2013 asesoramos a funcionarios públicos, Policía, FF.MM. y ciudadanía en nulidades, reparación directa, tutelas y contratación estatal. Déjanos tus datos para darte una ruta jurídica clara.',
    'Derecho Disciplinario':
      'Contamos con amplia trayectoria desde 2013 defendiendo a funcionarios públicos, Policía Nacional y FF.MM. desde la indagación preliminar hasta el fallo. Compártenos tus datos para revisar tu caso.',
    'Derecho Penal':
      'Desde 2013 brindamos defensa técnica y representación penal integral para servidores públicos, fuerza pública y ciudadanía en todas las etapas. Indícanos tus datos para orientarte de inmediato.',
    'Derecho Penal Militar':
      'Nuestra firma respalda desde 2013 a integrantes de las FF.MM. y Policía Nacional en procesos por actos del servicio y colisiones de competencia. Déjanos tu contacto para atenderte.',
    'Derecho de Familia':
      'Desde 2013 acompañamos a familias, funcionarios públicos y miembros de la fuerza pública en divorcios, sucesiones, alimentos y custodia. Compártenos tus datos para agendar tu orientación.',
    'Otro asunto':
      'Desde 2013 ofrecemos consultoría jurídica integral a funcionarios públicos, Policía, FF.MM. y ciudadanía en general. Déjanos tus datos para que un especialista evalúe tu caso.',
  };

  const scrollChatToBottom = () => {
    messagesBox.scrollTop = messagesBox.scrollHeight;
  };

  const appendMessage = (text, sender = 'bot') => {
    const bubble = document.createElement('div');
    bubble.className = `assistant-msg assistant-msg--${sender}`;
    bubble.textContent = text;
    messagesBox.appendChild(bubble);
    scrollChatToBottom();
    return bubble;
  };

  const renderStepOne = () => {
    messagesBox.replaceChildren();
    appendMessage(
      'Bienvenido a Martín Moreno Abogados. ¿En qué área jurídica necesitas orientación hoy?',
      'bot'
    );

    const quickGrid = document.createElement('div');
    quickGrid.className = 'assistant-quick-grid';

    Object.keys(AREA_GUIDANCE).forEach((areaName) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'assistant-quick-btn';
      btn.textContent = areaName;
      btn.addEventListener('click', () => {
        quickGrid.remove();
        renderStepTwo(areaName);
      });
      quickGrid.appendChild(btn);
    });

    messagesBox.appendChild(quickGrid);
    scrollChatToBottom();
  };

  const renderStepTwo = (selectedArea) => {
    appendMessage(selectedArea, 'user');
    appendMessage(AREA_GUIDANCE[selectedArea], 'bot');

    const form = document.createElement('form');
    form.className = 'assistant-inline-form';
    form.noValidate = true;

    const nameLabel = document.createElement('label');
    nameLabel.setAttribute('for', 'assistant-name');
    nameLabel.textContent = 'Nombre completo';

    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.id = 'assistant-name';
    nameInput.placeholder = 'Ej. Laura Gómez';

    const phoneLabel = document.createElement('label');
    phoneLabel.setAttribute('for', 'assistant-phone');
    phoneLabel.textContent = 'Número de WhatsApp (10 dígitos)';

    const phoneInput = document.createElement('input');
    phoneInput.type = 'tel';
    phoneInput.id = 'assistant-phone';
    phoneInput.inputMode = 'numeric';
    phoneInput.placeholder = 'Ej. 314 273 4514';

    const errorMsg = document.createElement('div');
    errorMsg.className = 'assistant-inline-error';
    errorMsg.hidden = true;

    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = 'btn btn-gold btn-full';
    submitBtn.textContent = 'Registrar y continuar';

    form.append(nameLabel, nameInput, phoneLabel, phoneInput, errorMsg, submitBtn);
    messagesBox.appendChild(form);
    scrollChatToBottom();
    nameInput.focus();

    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      const fullName = nameInput.value.trim();
      const digits = extractColombianCellDigits(phoneInput.value);

      if (fullName.length < 3) {
        errorMsg.textContent = 'Por favor ingresa tu nombre completo.';
        errorMsg.hidden = false;
        nameInput.focus();
        return;
      }

      if (digits.length !== 10) {
        errorMsg.textContent = 'Ingresa un número de WhatsApp válido de 10 dígitos.';
        errorMsg.hidden = false;
        phoneInput.focus();
        return;
      }

      errorMsg.hidden = true;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Registrando...';

      const formattedPhone = `57${digits}`;
      const assistantPayload = {
        nombre: fullName,
        telefono: formattedPhone,
        email: '',
        servicio: selectedArea,
        mensaje: `Consulta iniciada desde Asistente Jurídico Virtual (${selectedArea}).`,
        acepta_politica_ley_1581: true,
        origen: 'Asistente Jurídico Virtual - Martín Moreno Abogados',
        portal_referencia: 'martinmorenoabogados.digitalcard.lat',
        fecha_solicitud: new Date().toISOString(),
      };

      try {
        await sendToGoogleAppsScript(assistantPayload);
      } catch (error) {
        console.error('Error al registrar desde el asistente virtual:', error);
      }

      form.remove();
      renderStepThree(fullName, formattedPhone, selectedArea);
    });
  };

  const renderStepThree = (fullName, formattedPhone, selectedArea) => {
    appendMessage(`${fullName} · +${formattedPhone}`, 'user');
    appendMessage(
      `¡Gracias, ${fullName}! Ya registramos tu consulta sobre ${selectedArea}. Puedes hablar ahora mismo con nuestro equipo dando clic abajo:`,
      'bot'
    );

    const waMessage =
      `Hola Dr. Martín, soy ${fullName}. Realicé una consulta en el Asistente Virtual sobre ` +
      `${selectedArea} y deseo continuar mi asesoría.`;
    const waLink = document.createElement('a');
    waLink.className = 'btn-assistant-wa';
    waLink.href = `https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(waMessage)}`;
    waLink.target = '_blank';
    waLink.rel = 'noopener noreferrer';
    waLink.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<path d="M12 21a9 9 0 1 0-7.605-4.18L3 21l4.324-1.352A8.96 8.96 0 0 0 12 21Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M9.5 8.8c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.3 0 .5-.1.7l-.4.5c-.1.1-.2.3-.1.5.3.6.9 1.3 1.5 1.7.7.5 1.3.7 1.6.8.2.1.4 0 .5-.1l.6-.7c.2-.2.4-.2.7-.1l1.5.7c.3.1.4.3.4.6 0 .7-.4 1.4-1.1 1.7-.6.3-1.4.3-2.5-.1-1.3-.4-2.8-1.4-4-2.8-1.2-1.4-1.8-2.7-1.9-3.9-.1-.9.3-1.5.8-1.7Z" fill="currentColor"/>' +
      '</svg>' +
      '<span>Continuar por WhatsApp con el Dr. Martín</span>';

    const restartBtn = document.createElement('button');
    restartBtn.type = 'button';
    restartBtn.className = 'assistant-restart-link';
    restartBtn.textContent = 'Realizar otra consulta';
    restartBtn.addEventListener('click', renderStepOne);

    messagesBox.append(waLink, restartBtn);
    scrollChatToBottom();
  };

  const openChat = () => {
    chatWindow.hidden = false;
    toggleBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('assistant-is-open');
    if (!messagesBox.childElementCount) {
      renderStepOne();
    }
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
  resetBtn?.addEventListener('click', renderStepOne);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !chatWindow.hidden) {
      closeChat();
    }
  });

  // Inicializar primer mensaje listo para cuando se abra
  renderStepOne();
}

/* Arranque seguro cuando el DOM esté listo */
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
