import InquiryForm from '../components/InquiryForm';
import Reveal from '../components/Reveal';
import { useLang } from '../context/LanguageContext';
import { site } from '../data/site';
import { usePageMeta } from '../hooks/usePageMeta';

export default function Contact() {
  const { lang, t } = useLang();

  usePageMeta(
    lang === 'es' ? 'Contacto' : 'Contact',
    t.contact.intro
  );

  return (
    <>
      <section className="container page-intro">
        <p className="eyebrow">{t.contact.eyebrow}</p>
        <h1>
          {t.contact.title1}
          <em>{t.contact.titleEm}</em>
        </h1>
        <p className="intro-copy">{t.contact.intro}</p>
      </section>

      <section className="container contact-grid">
        <Reveal className="contact-form-card">
          <h2>{t.contact.formTitle}</h2>
          <InquiryForm />
        </Reveal>

        <Reveal className="contact-info" delay={100}>
          <div>
            <p className="eyebrow">{t.contact.office}</p>
            <address>
              {site.address.map((line) => (
                <span key={line}>
                  {line}
                  <br />
                </span>
              ))}
            </address>
          </div>

          <div>
            <p className="eyebrow">{t.contact.direct}</p>
            <a href={`mailto:${site.email}`}>{site.email}</a>
            {site.phones.map((phone) => (
              <a key={phone.href} href={phone.href}>
                {phone.label}
              </a>
            ))}
            <a href={site.instagram} target="_blank" rel="noopener noreferrer">
              {t.contact.instagram}
            </a>
          </div>

          <div>
            <p className="eyebrow">{t.contact.hours}</p>
            <p className="contact-schedule">
              {t.contact.schedule}
              <br />
              {t.contact.hoursValue}
            </p>
          </div>
        </Reveal>
      </section>

      <section className="contact-map" aria-labelledby="visit-title">
        <div className="container">
          <Reveal>
            <p className="eyebrow">{t.contact.visit}</p>
            <h2 id="visit-title">{t.contact.visitTitle}</h2>
            <p className="intro-copy">{t.contact.mapNote}</p>
          </Reveal>
          <div className="map-frame">
            <iframe title={t.contact.visitTitle} src={site.mapEmbed} loading="lazy" />
          </div>
          <div className="location-actions">
            <p>{t.contact.mapNote}</p>
            <a
              className="text-link"
              href={site.mapsLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t.actions.howToArrive} <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
