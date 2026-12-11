import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLang } from '../context/LanguageContext';

export default function Lightbox({ images, startIndex = 0, label, onClose }) {
  const { t } = useLang();
  const [current, setCurrent] = useState(startIndex);
  const closeRef = useRef(null);

  const previous = useCallback(() => {
    setCurrent((index) => (index - 1 + images.length) % images.length);
  }, [images.length]);

  const next = useCallback(() => {
    setCurrent((index) => (index + 1) % images.length);
  }, [images.length]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft') previous();
      if (event.key === 'ArrowRight') next();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [next, onClose, previous]);

  return createPortal(
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <button
        type="button"
        className="lightbox-close"
        onClick={onClose}
        aria-label={t.actions.close}
        ref={closeRef}
      >
        ×
      </button>

      {images.length > 1 && (
        <button
          type="button"
          className="lightbox-arrow lightbox-arrow--prev"
          onClick={previous}
          aria-label={t.actions.previous}
        >
          ‹
        </button>
      )}

      <figure className="lightbox-figure">
        <img
          src={images[current]}
          alt={`${label} — ${current + 1}`}
          draggable="false"
        />
        <figcaption>
          {current + 1} / {images.length}
        </figcaption>
      </figure>

      {images.length > 1 && (
        <button
          type="button"
          className="lightbox-arrow lightbox-arrow--next"
          onClick={next}
          aria-label={t.actions.next}
        >
          ›
        </button>
      )}
    </div>,
    document.body
  );
}
