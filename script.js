/**
 * ============================================================================
 * MARTÍN MORENO ABOGADOS — LÓGICA DE INTERFAZ, VALIDACIÓN Y CONEXIÓN N8N
 * ============================================================================
 * Arquitectura modular en JavaScript puro (ES6+), sin dependencias externas.
 * Listo para despliegue directo en hosting compartido (Hostinger).
 */

/**
 * CONFIGURACIÓN CENTRALIZADA
 * En el siguiente paso, reemplaza N8N_WEBHOOK_URL con la URL real de tu
 * nodo Webhook en n8n y WHATSAPP_NUMBER con el número oficial de la firma.
 */
const CONFIG = {
  // Ejemplo: 'https://n8n.tudominio.com/webhook/consulta-martin-moreno'
  N8N_WEBHOOK_URL: 'http://localhost:5678/webhook-test/consulta-abogados',
  // Número con indicativo de país sin '+' ni espacios (Colombia: 57...)
  WHATSAPP_NUMBER: '573197136329',
  // Tiempo simulado (ms) solo cuando N8N_WEBHOOK_URL aún no está configurada
  DEMO_DELAY_MS: 900,
};

/* ============================================================================
   1. UTILIDADES DE VALIDACIÓN EN TIEMPO REAL
   ============================================================================ */
const Validators = {
  nombre(value) {
    const clean = value.trim();
    if (!clean) return 'Por favor ingresa tu nombre completo.';
    if (clean.length < 3) return 'El nombre debe tener al menos 3 caracteres.';
    return '';
  },

  telefono(value) {
    const clean = value.trim();
    const digitsOnly = clean.replace(/\D/g, '');
    if (!clean) return 'Ingresa un número de teléfono o WhatsApp.';
    if (digitsOnly.length < 7 || digitsOnly.length > 15) {
      return 'Ingresa un número válido (entre 7 y 15 dígitos, con indicativo si aplica).';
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

  mensaje(value) {
    const clean = value.trim();
    if (!clean) return 'Por favor describe brevemente tu caso.';
    if (clean.length < 15) {
      return 'Cuéntanos un poco más sobre tu caso (mínimo 15 caracteres).';
    }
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

  if (errorMessage) {
    fieldEl.classList.add('is-invalid');
    fieldEl.classList.remove('is-valid');
    fieldEl.setAttribute('aria-invalid', 'true');
  } else {
    fieldEl.classList.remove('is-invalid');
    fieldEl.classList.add('is-valid');
    fieldEl.setAttribute('aria-invalid', 'false');
  }

  return !errorMessage;
}

/**
 * Valida un campo individual según su atributo `name`.
 */
function validateSingleField(fieldEl) {
  const validator = Validators[fieldEl.name];
  if (!validator) return true;

  const value = fieldEl.type === 'checkbox' ? fieldEl.checked : fieldEl.value;
  const errorMessage = validator(value);
  return setFieldFeedback(fieldEl, errorMessage);
}

/**
 * Valida todos los campos requeridos del formulario.
 */
function validateForm(formEl) {
  const fieldNames = ['nombre', 'telefono', 'email', 'servicio', 'mensaje', 'politica'];
  let allValid = true;
  let firstInvalidEl = null;

  fieldNames.forEach((name) => {
    const fieldEl = formEl.elements[name];
    if (!fieldEl) return;

    const isFieldValid = validateSingleField(fieldEl);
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
 */
function buildConsultationPayload(formEl) {
  return {
    nombre: formEl.elements.nombre.value.trim(),
    telefono: formEl.elements.telefono.value.trim(),
    email: formEl.elements.email.value.trim().toLowerCase(),
    servicio: formEl.elements.servicio.value.trim(),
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

  if (summaryBox) {
    summaryBox.replaceChildren();

    const rows = [
      ['Solicitante', payload.nombre],
      ['Área legal', payload.servicio],
      ['Teléfono / WhatsApp', payload.telefono],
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

  formEl.hidden = true;
  if (successBox) {
    successBox.hidden = false;
  }
}

/**
 * Función principal modular y comentada para enviar el formulario al Webhook de n8n.
 * Captura todos los campos en JSON y los envía mediante fetch (POST).
 *
 * @param {SubmitEvent} event - Evento submit del formulario de consulta.
 */
async function handleFormSubmit(event) {
  event.preventDefault();

  const formEl = event.currentTarget;
  const submitBtn = document.getElementById('submit-btn');
  const submitErrorEl = document.getElementById('form-submit-error');

  // Ocultar alertas de envíos anteriores
  if (submitErrorEl) {
    submitErrorEl.hidden = true;
    submitErrorEl.textContent = '';
  }

  // 1. Validar todos los campos antes de enviar
  if (!validateForm(formEl)) {
    return;
  }

  // 2. Construir el payload JSON listo para n8n
  const payload = buildConsultationPayload(formEl);

  // 3. Activar estado visual de carga ("Enviando solicitud...")
  setSubmitLoadingState(submitBtn, true);

  try {
    // 4. Envío HTTP POST en formato JSON al Webhook de n8n
    if (CONFIG.N8N_WEBHOOK_URL) {
      const response = await fetch(CONFIG.N8N_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Error del servidor (${response.status})`);
      }
    } else {
      // Modo demostración local mientras se configura CONFIG.N8N_WEBHOOK_URL
      console.info('[n8n Demo Mode] Payload JSON listo para Webhook:', payload);
      await new Promise((resolve) => setTimeout(resolve, CONFIG.DEMO_DELAY_MS));
    }

    // 5. Mostrar pantalla elegante de confirmación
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
function initConsultationForm() {
  const formEl = document.getElementById('consultation-form');
  const resetBtn = document.getElementById('reset-form-btn');
  const successBox = document.getElementById('form-success');

  if (!formEl) return;

  // Validación en tiempo real al perder foco o corregir errores
  const interactiveFields = formEl.querySelectorAll('input, select, textarea');
  interactiveFields.forEach((field) => {
    const eventType = field.type === 'checkbox' || field.tagName === 'SELECT' ? 'change' : 'blur';

    field.addEventListener(eventType, () => validateSingleField(field));

    if (field.type !== 'checkbox' && field.tagName !== 'SELECT') {
      field.addEventListener('input', () => {
        if (field.classList.contains('is-invalid')) {
          validateSingleField(field);
        }
      });
    }
  });

  // Listener principal de envío
  formEl.addEventListener('submit', handleFormSubmit);

  // Botón para enviar otra consulta desde la pantalla de confirmación
  if (resetBtn && successBox) {
    resetBtn.addEventListener('click', () => {
      formEl.reset();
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
 * Permite que al hacer clic en "Consultar sobre esta área" en cualquiera de las
 * tarjetas de práctica, se haga scroll suave al formulario, se restaure si estaba
 * en pantalla de confirmación y se preseleccione automáticamente la opción.
 */
function initPracticeAreaQuickSelect() {
  const formEl = document.getElementById('consultation-form');
  const successBox = document.getElementById('form-success');
  const consultationSection = document.getElementById('consulta');
  const serviceSelect = document.getElementById('servicio');
  const triggers = document.querySelectorAll('.js-select-service');

  if (!serviceSelect || !triggers.length) return;

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      event.preventDefault();

      const targetService = trigger.getAttribute('data-service');
      if (formEl && successBox && !successBox.hidden) {
        successBox.hidden = true;
        formEl.hidden = false;
      }

      if (targetService) {
        const optionExists = Array.from(serviceSelect.options).some(
          (opt) => opt.value === targetService
        );
        if (optionExists) {
          serviceSelect.value = targetService;
          validateSingleField(serviceSelect);
        }
      }

      if (consultationSection) {
        consultationSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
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

  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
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
      validateSingleField(policyCheckbox);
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

/* Arranque seguro cuando el DOM esté listo */
document.addEventListener('DOMContentLoaded', () => {
  initDynamicLinksAndYear();
  initNavbar();
  initScrollReveal();
  initPracticeAreaQuickSelect();
  initPolicyModal();
  initConsultationForm();
});
