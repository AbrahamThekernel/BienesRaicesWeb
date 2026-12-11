import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../context/LanguageContext';

/* Carrusel de fotos reutilizable.
   - Slides con prev/next, dots, contador, teclado y swipe táctil.
   - Slide clicable: navega (href) o abre (onImageClick).
   - `info`: contenido adicional (información de la casa) mostrado
     junto a / sobre la foto. */
export default function PhotoCarousel({
  images = [],
  label = '',
  href = null,
  onImageClick = null,
  slideClassName = 'carousel-slide',
  className = '',
  imageWidth = 900,
  imageHeight = 700,
  loading = 'lazy',
  info = null,
  autoScroll = false,
  interval = 5000,
}) {
  const { t } = useLang();
  const slides = (images || []).filter(Boolean);
  const total = slides.length;
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(null);
  const touchStartY = useRef(null);

  const safeCurrent = total ? current % total : 0;

  const goTo = useCallback(
    (index) => {
      if (!total) return;
      setCurrent(((index % total) + total) % total);
    },
    [total]
  );

  const prev = useCallback(() => goTo(safeCurrent - 1), [goTo, safeCurrent]);
  const next = useCallback(() => goTo(safeCurrent + 1), [goTo, safeCurrent]);

  useEffect(() => {
    setCurrent(0);
  }, [images]);

  // Autoscroll opcional (se pausa en hover/focus)
  useEffect(() => {
    if (!autoScroll || total <= 1 || paused) return undefined;
    const id = window.setInterval(() => {
      setCurrent((c) => (c + 1) % total);
    }, interval);
    return () => window.clearInterval(id);
  }, [autoScroll, interval, paused, total]);

  if (total === 0) return null;

  const src = slides[safeCurrent];
  const alt = `${label ? `${label} — ` : ''}${safeCurrent + 1}`;

  const imgEl = (
    <img
      src={src}
      alt={alt}
      loading={loading}
      width={imageWidth}
      height={imageHeight}
      draggable="false"
    />
  );

  let slide;
  if (onImageClick) {
    slide = (
      <button
        type="button"
        className={slideClassName}
        onClick={() => onImageClick(safeCurrent)}
        aria-label={`${t.actions.viewGallery} — ${safeCurrent + 1}`}
      >
        {imgEl}
      </button>
    );
  } else if (href) {
    slide = (
      <Link className={slideClassName} to={href} aria-label={label || alt}>
        {imgEl}
      </Link>
    );
  } else {
    slide = <div className={slideClassName}>{imgEl}</div>;
  }

  return (
    <div
      className={`photo-carousel ${className}`.trim()}
      role="region"
      aria-roledescription="carousel"
      aria-label={label || 'Carrusel de fotos'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') { event.preventDefault(); prev(); }
        if (event.key === 'ArrowRight') { event.preventDefault(); next(); }
      }}
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0].clientX;
        touchStartY.current = event.touches[0].clientY;
      }}
      onTouchEnd={(event) => {
        if (touchStartX.current == null) return;
        const dx = event.changedTouches[0].clientX - touchStartX.current;
        const dy = event.changedTouches[0].clientY - (touchStartY.current ?? 0);
        touchStartX.current = null;
        touchStartY.current = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
          if (dx < 0) next(); else prev();
        }
      }}
    >
      <div className="photo-carousel-viewport">
        {slide}

        {total > 1 && (
          <>
            <button
              type="button"
              className="carousel-arrow carousel-arrow--prev"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); prev(); }}
              aria-label={t.actions.previous}
            >
              ‹
            </button>
            <button
              type="button"
              className="carousel-arrow carousel-arrow--next"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); next(); }}
              aria-label={t.actions.next}
            >
              ›
            </button>
            <span className="carousel-counter" aria-live="polite">
              {safeCurrent + 1} / {total}
            </span>
          </>
        )}
      </div>

      {total > 1 && (
        <div className="carousel-dots" role="tablist" aria-label={t.actions.viewGallery}>
          {slides.map((_, index) => (
            <button
              key={index}
              type="button"
              className={`carousel-dot ${index === safeCurrent ? 'is-active' : ''}`.trim()}
              role="tab"
              aria-selected={index === safeCurrent}
              aria-label={`${index + 1} / ${total}`}
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); goTo(index); }}
            />
          ))}
        </div>
      )}

      {info ? <div className="carousel-info">{info}</div> : null}
    </div>
  );
}
