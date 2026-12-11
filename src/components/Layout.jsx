import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useLang } from '../context/LanguageContext';
import EditorRoot from './editor/EditorRoot';
import PageBackdrop from './editor/PageBackdrop';
import Footer from './Footer';
import Header from './Header';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  return null;
}

export default function Layout() {
  const { t } = useLang();

  return (
    <>
      <a className="skip-link" href="#main-content">
        {t.actions.skip}
      </a>
      <ScrollToTop />
      <PageBackdrop />
      <EditorRoot />
      <Header />
      <main id="main-content">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
