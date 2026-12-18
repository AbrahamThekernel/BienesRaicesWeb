/**
 * Controla la capa de los mapas: por defecto bloquea la interacción directa con
 * el iframe; al mantener pulsada Ctrl se libera para que Google Maps reciba la
 * rueda del ratón y haga zoom. Si se intenta hacer zoom sin Ctrl, el aviso
 * vibra suavemente para recordar el atajo.
 */
export function installMapControls() {
  if (typeof window === 'undefined' || window.__hbgMapControls) return;
  window.__hbgMapControls = true;

  const setCtrl = (active) => {
    document.body.classList.toggle('hbg-map-ctrl', Boolean(active));
  };

  window.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Control' || event.ctrlKey) setCtrl(true);
    },
    true
  );

  window.addEventListener(
    'keyup',
    (event) => {
      if (event.key === 'Control' || !event.ctrlKey) setCtrl(false);
    },
    true
  );

  window.addEventListener('blur', () => setCtrl(false));

  document.addEventListener(
    'mousemove',
    (event) => {
      if (event.target instanceof Element && event.target.closest('.map-frame')) {
        setCtrl(event.ctrlKey);
      } else if (!event.ctrlKey) {
        setCtrl(false);
      }
    },
    { passive: true }
  );

  document.addEventListener(
    'wheel',
    (event) => {
      if (event.ctrlKey) return;
      if (!(event.target instanceof Element)) return;
      const shield = event.target.closest('.map-shield');
      const frame = shield?.closest('.map-frame');
      if (!frame) return;
      frame.classList.remove('is-hinting');
      // Fuerza el reinicio de la animación del aviso.
      void frame.offsetWidth;
      frame.classList.add('is-hinting');
      window.clearTimeout(frame.__hbgHintTimer);
      frame.__hbgHintTimer = window.setTimeout(() => frame.classList.remove('is-hinting'), 1400);
    },
    { passive: true }
  );
}
