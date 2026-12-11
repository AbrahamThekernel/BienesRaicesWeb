import { useState } from 'react';
import { useLang } from '../context/LanguageContext';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function NewsletterForm() {
  const { t } = useLang();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!emailPattern.test(email.trim())) {
      setError(t.journal.newsletterError);
      return;
    }
    setError('');
    setSubscribed(true);
  };

  return (
    <div className="newsletter-form-wrap">
      {subscribed ? (
        <p className="form-success" role="status">
          {t.journal.newsletterSuccess}
        </p>
      ) : (
        <form className="newsletter-form" onSubmit={handleSubmit} noValidate>
          <label htmlFor="newsletter-email">{t.journal.newsletterLabel}</label>
          <div className="newsletter-row">
            <input
              id="newsletter-email"
              type="email"
              name="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={t.journal.newsletterPlaceholder}
              autoComplete="email"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'newsletter-error' : undefined}
            />
            <button className="solid-link" type="submit">
              {t.journal.newsletterButton}
            </button>
          </div>
          {error && (
            <p className="form-error" id="newsletter-error" role="alert">
              {error}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
