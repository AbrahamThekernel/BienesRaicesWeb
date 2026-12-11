import { useState } from 'react';
import { useLang } from '../context/LanguageContext';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const emptyValues = { name: '', email: '', phone: '', message: '' };

export default function InquiryForm({ property = null }) {
  const { t } = useLang();
  const [values, setValues] = useState(emptyValues);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const prefix = property ? `inquiry-${property.slug}` : 'contact';

  const update = (field) => (event) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    if (values.name.trim().length < 2) next.name = t.forms.errName;
    if (!emailPattern.test(values.email.trim())) next.email = t.forms.errEmail;
    if (values.message.trim().length < 10) next.message = t.forms.errMessage;
    return next;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setSent(true);
  };

  const reset = () => {
    setValues(emptyValues);
    setErrors({});
    setSent(false);
  };

  if (sent) {
    return (
      <div className="form-success form-success--panel" role="status">
        <span className="form-success-mark" aria-hidden="true">
          ✓
        </span>
        <h3>{t.forms.successTitle.replace('{name}', values.name.trim())}</h3>
        <p>
          {property
            ? t.forms.successInquiry.replace('{property}', property.name)
            : t.forms.successBody}
        </p>
        <button type="button" className="text-link" onClick={reset}>
          {t.forms.successAgain}
        </button>
      </div>
    );
  }

  return (
    <form className="site-form" onSubmit={handleSubmit} noValidate>
      <div>
        <label htmlFor={`${prefix}-name`}>{t.forms.name}</label>
        <input
          id={`${prefix}-name`}
          type="text"
          name="name"
          value={values.name}
          onChange={update('name')}
          placeholder={t.forms.namePlaceholder}
          autoComplete="name"
          maxLength="120"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? `${prefix}-name-error` : undefined}
        />
        {errors.name && (
          <p className="form-error" id={`${prefix}-name-error`} role="alert">
            {errors.name}
          </p>
        )}
      </div>

      <div>
        <label htmlFor={`${prefix}-email`}>{t.forms.email}</label>
        <input
          id={`${prefix}-email`}
          type="email"
          name="email"
          value={values.email}
          onChange={update('email')}
          placeholder={t.forms.emailPlaceholder}
          autoComplete="email"
          maxLength="255"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? `${prefix}-email-error` : undefined}
        />
        {errors.email && (
          <p className="form-error" id={`${prefix}-email-error`} role="alert">
            {errors.email}
          </p>
        )}
      </div>

      <div>
        <label htmlFor={`${prefix}-phone`}>{t.forms.phone}</label>
        <input
          id={`${prefix}-phone`}
          type="tel"
          name="phone"
          value={values.phone}
          onChange={update('phone')}
          placeholder={t.forms.phonePlaceholder}
          autoComplete="tel"
          maxLength="50"
        />
      </div>

      <div>
        <label htmlFor={`${prefix}-message`}>
          {property ? t.forms.message : t.forms.messageContact}
        </label>
        <textarea
          id={`${prefix}-message`}
          name="message"
          value={values.message}
          onChange={update('message')}
          placeholder={t.forms.messagePlaceholder}
          rows="4"
          maxLength="5000"
          aria-invalid={Boolean(errors.message)}
          aria-describedby={
            errors.message ? `${prefix}-message-error` : undefined
          }
        />
        {errors.message && (
          <p className="form-error" id={`${prefix}-message-error`} role="alert">
            {errors.message}
          </p>
        )}
      </div>

      <button className="solid-link" type="submit">
        {property ? t.forms.sendInquiry : t.forms.sendMessage}
      </button>
      <p className="form-demo-note">{t.forms.demoNote}</p>
    </form>
  );
}
