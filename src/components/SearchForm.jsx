import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLang } from '../context/LanguageContext';

export default function SearchForm() {
  const { t } = useLang();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [source, setSource] = useState('');
  const [beds, setBeds] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (source) params.set('source', source);
    if (beds) params.set('beds', beds);
    const suffix = params.toString();
    navigate(`/todas-las-casas${suffix ? `?${suffix}` : ''}`);
  };

  return (
    <form
      className="home-search-form"
      role="search"
      aria-label={t.search.label}
      onSubmit={handleSubmit}
    >
      <label className="home-search-field home-search-field--query">
        <span>{t.search.query}</span>
        <input
          type="search"
          name="q"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t.search.queryPlaceholder}
          autoComplete="off"
        />
      </label>

      <label className="home-search-field">
        <span>{t.search.source}</span>
        <select
          name="source"
          value={source}
          onChange={(event) => setSource(event.target.value)}
        >
          <option value="">{t.search.all}</option>
          <option value="own">{t.search.own}</option>
          <option value="ampi">{t.search.ampi}</option>
        </select>
      </label>

      <label className="home-search-field">
        <span>{t.search.beds}</span>
        <select
          name="beds"
          value={beds}
          onChange={(event) => setBeds(event.target.value)}
        >
          <option value="">{t.search.any}</option>
          {[1, 2, 3, 4, 5, 6].map((number) => (
            <option key={number} value={number}>
              {number}+
            </option>
          ))}
        </select>
      </label>

      <button className="solid-link" type="submit">
        {t.search.button} <span aria-hidden="true">↗</span>
      </button>
    </form>
  );
}
