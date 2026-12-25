import { h } from '../lib/ui.js';
import { t } from '../lib/i18n.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Crea el estado y los manejadores del formulario de suscripción al boletín.
 * @param {Function} [onChange] Callback que dispara un repintado.
 * @returns {{ state: object, handlers: object }}
 */
export function createNewsletter(onChange = () => {}) {
  const state = { email: '', error: '', subscribed: false };

  /** Actualiza el correo introducido y notifica el cambio. */
  const input = (event) => {
    state.email = event.target.value;
    onChange();
  };

  /** Valida el correo y alterna entre error y suscripción correcta. */
  const submit = (event) => {
    event.preventDefault();
    if (!EMAIL_PATTERN.test(state.email.trim())) {
      state.error = t().journal.newsletterError;
      state.subscribed = false;
    } else {
      state.error = '';
      state.subscribed = true;
    }
    onChange();
  };

  return { state, handlers: { input, submit } };
}

/** Pinta el formulario de boletín o el mensaje de éxito si ya está suscrito. */
export default function NewsletterForm({ state, handlers }) {
  return h(
    'div',
    { class: 'newsletter-form-wrap' },
    state.subscribed
      ? h('p', { class: 'form-success', role: 'status' }, t().journal.newsletterSuccess)
      : h(
          'form',
          { class: 'newsletter-form', onSubmit: handlers.submit, noValidate: true },
          h('label', { htmlFor: 'newsletter-email' }, t().journal.newsletterLabel),
          h(
            'div',
            { class: 'newsletter-row' },
            h('input', {
              id: 'newsletter-email',
              type: 'email',
              name: 'email',
              value: state.email,
              placeholder: t().journal.newsletterPlaceholder,
              autoComplete: 'email',
              'aria-invalid': state.error ? 'true' : 'false',
              'aria-describedby': state.error ? 'newsletter-error' : null,
              onInput: handlers.input,
            }),
            h('button', { class: 'solid-link', type: 'submit' }, t().journal.newsletterButton)
          ),
          state.error
            ? h('p', { class: 'form-error', id: 'newsletter-error', role: 'alert' }, state.error)
            : null
        )
  );
}
