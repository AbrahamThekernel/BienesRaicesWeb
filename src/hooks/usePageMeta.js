import { useEffect } from 'react';

export function usePageMeta(title, description) {
  useEffect(() => {
    const fullTitle = title
      ? `${title} — HOMES by Guiomar`
      : 'HOMES by Guiomar — San Miguel de Allende';
    document.title = fullTitle;

    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'description');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', description);
    }
  }, [title, description]);
}
