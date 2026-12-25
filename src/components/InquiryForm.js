import { h } from '../lib/ui.js';
import { t } from '../lib/i18n.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Crea el estado y los manejadores del formulario de consulta o contacto.
 * @param {object|null} [property=null] Propiedad consultada, si existe.
 * @param {Function} [onChange] Callback que dispara un repintado.
 * @returns {{ state: object, handlers: object, property: object|null }}
 */
export function createInquiry(property = null, onChange = () => {}) {
  const state = {
    values: { name: '', email: '', phone: '', message: '' },
    errors: {},
    sent: false,
  };

  /** Devuelve un manejador de `input` que actualiza un campo y limpia su error. */
  const input = (field) => (event) => {
    state.values[field] = event.target.value;
    if (state.errors[field]) {
      delete state.errors[field];
    }
    onChange();
  };

  /** Valida nombre, correo y mensaje; marca el envío como exitoso si no hay errores. */
  const submit = (event) => {
    event.preventDefault();
    const errors = {};
    const copy = t().forms;
    if (state.values.name.trim().length < 2) errors.name = copy.errName;
    if (!EMAIL_PATTERN.test(state.values.email.trim())) errors.email = copy.errEmail;
    if (state.values.message.trim().length < 10) errors.message = copy.errMessage;
    state.errors = errors;
    if (Object.keys(errors).length === 0) state.sent = true;
    onChange();
  };

  /** Vacía los campos, los errores y el estado de envío. */
  const reset = () => {
    state.values = { name: '', email: '', phone: '', message: '' };
    state.errors = {};
    state.sent = false;
    onChange();
  };

  return { state, handlers: { input, submit, reset }, property };
}

/** Renderiza un mensaje de error de campo o `null` si no hay error. */
function errorFor(id, message) {
  if (!message) return null;
  return h('p', { class: 'form-error', id, role: 'alert' }, message);
}

/** Pinta el formulario de consulta o su panel de éxito tras enviarlo. */
export default function InquiryForm({ property = null, state, handlers }) {
  const prefix = property ? `inquiry-${property.slug}` : 'contact';

  if (state.sent) {
    return h(
      'div',
      { class: 'form-success form-success--panel', role: 'status' },
      h('span', { class: 'form-success-mark', 'aria-hidden': 'true' }, '✓'),
      h('h3', null, t().forms.successTitle.replace('{name}', state.values.name.trim())),
      h(
        'p',
        null,
        property
          ? t().forms.successInquiry.replace('{property}', property.name)
          : t().forms.successBody
      ),
      h('button', { type: 'button', class: 'text-link', onClick: handlers.reset }, t().forms.successAgain)
    );
  }

  return h(
    'form',
    { class: 'site-form', onSubmit: handlers.submit, noValidate: true },
    h(
      'div',
      null,
      h('label', { htmlFor: `${prefix}-name` }, t().forms.name),
      h('input', {
        id: `${prefix}-name`,
        type: 'text',
        name: 'name',
        value: state.values.name,
        placeholder: t().forms.namePlaceholder,
        autoComplete: 'name',
        maxLength: '120',
        'aria-invalid': state.errors.name ? 'true' : 'false',
        'aria-describedby': state.errors.name ? `${prefix}-name-error` : null,
        onInput: handlers.input('name'),
      }),
      errorFor(`${prefix}-name-error`, state.errors.name)
    ),
    h(
      'div',
      null,
      h('label', { htmlFor: `${prefix}-email` }, t().forms.email),
      h('input', {
        id: `${prefix}-email`,
        type: 'email',
        name: 'email',
        value: state.values.email,
        placeholder: t().forms.emailPlaceholder,
        autoComplete: 'email',
        maxLength: '255',
        'aria-invalid': state.errors.email ? 'true' : 'false',
        'aria-describedby': state.errors.email ? `${prefix}-email-error` : null,
        onInput: handlers.input('email'),
      }),
      errorFor(`${prefix}-email-error`, state.errors.email)
    ),
    h(
      'div',
      null,
      h('label', { htmlFor: `${prefix}-phone` }, t().forms.phone),
      h('input', {
        id: `${prefix}-phone`,
        type: 'tel',
        name: 'phone',
        value: state.values.phone,
        placeholder: t().forms.phonePlaceholder,
        autoComplete: 'tel',
        maxLength: '50',
        onInput: handlers.input('phone'),
      })
    ),
    h(
      'div',
      null,
      h(
        'label',
        { htmlFor: `${prefix}-message` },
        property ? t().forms.message : t().forms.messageContact
      ),
      h('textarea', {
        id: `${prefix}-message`,
        name: 'message',
        value: state.values.message,
        placeholder: t().forms.messagePlaceholder,
        rows: '4',
        maxLength: '5000',
        'aria-invalid': state.errors.message ? 'true' : 'false',
        'aria-describedby': state.errors.message ? `${prefix}-message-error` : null,
        onInput: handlers.input('message'),
      }),
      errorFor(`${prefix}-message-error`, state.errors.message)
    ),
    h(
      'button',
      { class: 'solid-link', type: 'submit' },
      property ? t().forms.sendInquiry : t().forms.sendMessage
    )
  );
}
