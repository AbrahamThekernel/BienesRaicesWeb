import { Link } from 'react-router-dom';
import Reveal from '../components/Reveal';
import { useLang } from '../context/LanguageContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { asset } from '../lib/asset';

export default function About() {
  const { lang, t } = useLang();

  usePageMeta(
    lang === 'es' ? 'Sobre Guiomar' : 'About Guiomar',
    t.about.intro
  );

  return (
    <>
      <section className="container about-hero">
        <Reveal>
          <p className="eyebrow">{t.about.eyebrow}</p>
          <h1>
            {t.about.title1}
            <em>{t.about.titleEm}</em>
          </h1>
          <p className="intro-copy">{t.about.intro}</p>
          <Link className="text-link" to="/contacto">
            {t.actions.startConversation} <span aria-hidden="true">→</span>
          </Link>
        </Reveal>
        <Reveal className="about-portrait" delay={100}>
          <img
            src={asset('/images/portrait.webp')}
            alt={t.home.portraitAlt}
            width="1023"
            height="1537"
          />
        </Reveal>
      </section>

      <section className="container approach">
        <Reveal>
          <p className="eyebrow">{t.about.approachEyebrow}</p>
          <h2>
            {t.about.approachTitle1}
            <em>{t.about.approachEm}</em>
          </h2>
          <p className="intro-copy approach-copy">{t.about.approachCopy}</p>
        </Reveal>
        <div className="approach-steps">
          {t.about.steps.map((step, index) => (
            <Reveal className="approach-step" key={step.number} delay={index * 80}>
              <span className="step-number" aria-hidden="true">
                {step.number}
              </span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.copy}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <Reveal as="section" className="site-cta" aria-labelledby="about-cta-title">
        <div className="container">
          <p className="eyebrow">{t.about.ctaEyebrow}</p>
          <h2 id="about-cta-title">
            {t.about.ctaTitle1}
            <em>{t.about.ctaEm}</em>
          </h2>
          <Link className="solid-link" to="/contacto">
            {t.about.ctaButton}
          </Link>
        </div>
      </Reveal>
    </>
  );
}
