import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { EditorProvider } from './context/EditorContext';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import About from './pages/About';
import Article from './pages/Article';
import Contact from './pages/Contact';
import Home from './pages/Home';
import Journal from './pages/Journal';
import Listings from './pages/Listings';
import NotFound from './pages/NotFound';
import Property from './pages/Property';

const routerBase = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

export default function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <BrowserRouter basename={routerBase}>
          <EditorProvider>
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<Home />} />
                <Route path="/propiedades" element={<Listings mode="featured" />} />
                <Route path="/rentas" element={<Listings mode="rentals" />} />
                <Route path="/todas-las-casas" element={<Listings mode="mls" />} />
                <Route path="/propiedades/:slug" element={<Property />} />
                <Route path="/journal" element={<Journal />} />
                <Route path="/journal/:slug" element={<Article />} />
                <Route path="/conoceme" element={<About />} />
                <Route path="/contacto" element={<Contact />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </EditorProvider>
        </BrowserRouter>
      </ThemeProvider>
    </LanguageProvider>
  );
}
