import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PropertyCard from '../components/PropertyCard';
import Reveal from '../components/Reveal';
import { useLang } from '../context/LanguageContext';
import { properties } from '../data/properties';
import { toUSD } from '../lib/format';
import { usePageMeta } from '../hooks/usePageMeta';

const typeOptions = ['casa', 'terreno', 'loft', 'villa', 'hacienda'];

export default function Listings({ mode = 'featured' }) {
  const { lang, t } = useLang();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [beds, setBeds] = useState(searchParams.get('beds') || '');
  const [source, setSource] = useState(() => {
    const value = searchParams.get('source');
    return value === 'own' || value === 'ampi' ? value : 'all';
  });
  const [type, setType] = useState('all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [currency, setCurrency] = useState('original');
  const [sort, setSort] = useState('newest');
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    setBeds(searchParams.get('beds') || '');
    const value = searchParams.get('source');
    setSource(value === 'own' || value === 'ampi' ? value : 'all');
  }, [searchParams]);

  const basePool = useMemo(() => {
    if (mode === 'rentals') {
      return properties.filter((property) => property.category === 'rental');
    }
    return properties
      .filter((property) => property.category === 'sale')
      .filter((property) => (mode === 'featured' ? property.source === 'own' : true));
  }, [mode]);

  const availableTypes = useMemo(
    () => typeOptions.filter((option) => basePool.some((item) => item.type === option)),
    [basePool]
  );

  const filtered = useMemo(() => {
    let list = [...basePool];

    if (mode === 'mls' && source !== 'all') {
      list = list.filter((property) => property.source === source);
    }

    const term = query.trim().toLowerCase();
    if (term) {
      list = list.filter((property) =>
        [
          property.name,
          property.location,
          property[`tagline_${lang}`],
          ...(property[`description_${lang}`] || []),
        ]
          .join(' ')
          .toLowerCase()
          .includes(term)
      );
    }

    if (beds) {
      list = list.filter((property) => (property.bedrooms || 0) >= Number(beds));
    }

    if (type !== 'all') {
      list = list.filter((property) => property.type === type);
    }

    if (minPrice) {
      list = list.filter((property) => (toUSD(property) ?? 0) >= Number(minPrice));
    }

    if (maxPrice) {
      list = list.filter(
        (property) => (toUSD(property) ?? Number.POSITIVE_INFINITY) <= Number(maxPrice)
      );
    }

    switch (sort) {
      case 'oldest':
        list.sort((a, b) => a.order - b.order);
        break;
      case 'name':
        list.sort((a, b) => a.name.localeCompare(b.name, lang));
        break;
      case 'price_desc':
        list.sort((a, b) => (toUSD(b) ?? -1) - (toUSD(a) ?? -1));
        break;
      case 'price_asc':
        list.sort((a, b) => (toUSD(a) ?? Number.POSITIVE_INFINITY) - (toUSD(b) ?? Number.POSITIVE_INFINITY));
        break;
      default:
        list.sort((a, b) => b.order - a.order);
    }

    return list;
  }, [basePool, beds, lang, maxPrice, minPrice, mode, query, sort, source, type]);

  const intro = t.listings[mode];
  const count =
    mode === 'rentals'
      ? filtered.length === 1
        ? t.listings.countRentalsOne
        : t.listings.countRentals.replace('{n}', filtered.length)
      : filtered.length === 1
        ? t.listings.countOne
        : t.listings.count.replace('{n}', filtered.length);

  const resetFilters = () => {
    setQuery('');
    setBeds('');
    setSource('all');
    setType('all');
    setMinPrice('');
    setMaxPrice('');
    setSearchParams({}, { replace: true });
  };

  usePageMeta(
    `${intro.title1} ${intro.titleEm}`,
    intro.intro
  );

  return (
    <>
      <section className="container page-intro">
        <p className="eyebrow">{intro.eyebrow}</p>
        <h1>
          {intro.title1}
          <br />
          <em>{intro.titleEm}</em>
        </h1>
        <p className="intro-copy">{intro.intro}</p>
      </section>

      <section className="container filter-shell" aria-label={t.listings.filters}>
        <div className="filter-bar">
          <div className="filter-search">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <path d="m16.5 16.5 4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <label className="sr-only" htmlFor="listing-search">
              {t.listings.searchPlaceholder}
            </label>
            <input
              id="listing-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t.listings.searchPlaceholder}
              autoComplete="off"
            />
          </div>

          <button
            type="button"
            className="filter-toggle"
            aria-expanded={filtersOpen}
            aria-controls="filter-panel"
            onClick={() => setFiltersOpen((value) => !value)}
          >
            <span aria-hidden="true">☷</span>&nbsp; {t.listings.filters}
          </button>

          <div className="filter-bar-right">
            <label className="sr-only" htmlFor="listing-currency">
              {t.listings.currency}
            </label>
            <select
              id="listing-currency"
              value={currency}
              onChange={(event) => setCurrency(event.target.value)}
            >
              <option value="original">{t.listings.currencyOriginal}</option>
              <option value="USD">{t.listings.currencyUSD}</option>
              <option value="MXN">{t.listings.currencyMXN}</option>
            </select>

            <label className="sr-only" htmlFor="listing-sort">
              {t.listings.sort}
            </label>
            <select
              id="listing-sort"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              <option value="newest">{t.listings.sortNewest}</option>
              <option value="oldest">{t.listings.sortOldest}</option>
              <option value="name">{t.listings.sortName}</option>
              <option value="price_desc">{t.listings.sortPriceDesc}</option>
              <option value="price_asc">{t.listings.sortPriceAsc}</option>
            </select>

            <span className="filter-count" aria-live="polite">
              {count}
            </span>
          </div>
        </div>

        {filtersOpen && (
          <div className="filter-panel" id="filter-panel">
            <label>
              {t.listings.filterMinPrice}
              <input
                type="number"
                inputMode="numeric"
                min="0"
                step="10000"
                value={minPrice}
                onChange={(event) => setMinPrice(event.target.value)}
              />
            </label>
            <label>
              {t.listings.filterMaxPrice}
              <input
                type="number"
                inputMode="numeric"
                min="0"
                step="10000"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
              />
            </label>
            <label>
              {t.listings.filterBeds}
              <select value={beds} onChange={(event) => setBeds(event.target.value)}>
                <option value="">{t.search.any}</option>
                {[1, 2, 3, 4, 5, 6].map((number) => (
                  <option key={number} value={number}>
                    {number}+
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t.listings.filterType}
              <select value={type} onChange={(event) => setType(event.target.value)}>
                <option value="all">{t.listings.filterAllTypes}</option>
                {availableTypes.map((option) => (
                  <option key={option} value={option}>
                    {t.types[option]}
                  </option>
                ))}
              </select>
            </label>

            {mode === 'mls' && (
              <label>
                {t.listings.filterSource}
                <select value={source} onChange={(event) => setSource(event.target.value)}>
                  <option value="all">{t.listings.filterAllSources}</option>
                  <option value="own">{t.search.own}</option>
                  <option value="ampi">{t.search.ampi}</option>
                </select>
              </label>
            )}

            <button type="button" className="filter-reset" onClick={resetFilters}>
              {t.listings.filterReset}
            </button>
          </div>
        )}

        {filtered.length > 0 ? (
          <div className="card-grid card-grid--three">
            {filtered.map((property, index) => (
              <Reveal key={property.slug} delay={(index % 3) * 70}>
                <PropertyCard property={property} currency={currency} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p className="eyebrow">{t.listings.emptyTitle}</p>
            <p>{t.listings.emptyCopy}</p>
            <button type="button" className="text-link" onClick={resetFilters}>
              {t.listings.emptyReset}
            </button>
          </div>
        )}

        {mode === 'mls' && <p className="disclaimer">{t.listings.mlsDisclaimer}</p>}
      </section>
    </>
  );
}
