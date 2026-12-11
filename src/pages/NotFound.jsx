import { Link } from 'react-router-dom';
import { useLang } from '../context/LanguageContext';
import { usePageMeta } from '../hooks/usePageMeta';

export default function NotFound() {
  const { t } = useLang();

  usePageMeta(t.notFound.title, t.notFound.copy);

  return (
    <section className="container not-found">
      <p className="eyebrow">{t.notFound.eyebrow}</p>
      <h1>{t.notFound.title}</h1>
      <p className="intro-copy">{t.notFound.copy}</p>
      <Link className="solid-link" to="/">
        {t.notFound.button}
      </Link>
    </section>
  );
}
