import { Link } from 'react-router-dom';
import { useLang } from '../context/LanguageContext';
import { site } from '../data/site';

export default function Footer() {
  const { t } = useLang();

  return (
    <footer className="site-footer" data-editor-template="footer">
      <div className="container site-footer-main">
        <div className="site-footer-brand">
          <p className="eyebrow">{t.footer.brandEyebrow}</p>
          <h2>
            {t.footer.title1}
            <em>{t.footer.titleEm}</em>
            <br />
            {t.footer.title2}
          </h2>
          <p>{t.footer.copy}</p>
        </div>

        <div>
          <p className="eyebrow">{t.footer.visit}</p>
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
          <p className="eyebrow">{t.footer.contact}</p>
          <a href={`mailto:${site.email}`}>{site.email}</a>
          {site.phones.map((phone) => (
            <a key={phone.href} href={phone.href}>
              {phone.label}
            </a>
          ))}
          <a href={site.instagram} target="_blank" rel="noopener noreferrer">
            Instagram
          </a>
        </div>
      </div>

      <div className="container site-footer-bottom">
        <small>
          © {new Date().getFullYear()} HOMES by Guiomar. {t.footer.rights}
        </small>
        <span>{t.footer.locations}</span>
        <span className="footer-demo">{t.footer.demo}</span>
      </div>
    </footer>
  );
}
