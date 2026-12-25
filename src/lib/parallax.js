/**
 * Efecto parallax suave para los heroes de Inicio y Contacto.
 * - Inicio: desplaza la imagen del hero a un ritmo menor que el scroll.
 * - Contacto: desplaza la capa de fondo del hero de contacto.
 * Respeta `prefers-reduced-motion`.
 */
let installed = false;
let frame = 0;

/** Indica si el usuario prefiere movimiento reducido en su sistema. */
function prefersReducedMotion() {
  return Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Recalcula y aplica los desplazamientos parallax de los heroes visibles. */
export function updateParallax() {
  frame = 0;
  const reduce = prefersReducedMotion();
  const scrollY = Math.max(0, window.scrollY || window.pageYOffset || 0);
  const viewportHeight = window.innerHeight || 800;

  const hero = document.querySelector('.home-hero');
  const picture = hero?.querySelector('.home-hero-picture');
  if (picture) {
    if (reduce) {
      picture.style.removeProperty('--parallax-y');
    } else {
      const rect = hero.getBoundingClientRect();
      const scrolled = Math.max(0, Math.min(rect.height, -rect.top));
      const offset = scrolled * 0.28;
      picture.style.setProperty('--parallax-y', `${offset.toFixed(2)}px`);
    }
  }

  const contactBackdrop = document.querySelector('.page-contact .contact-hero-backdrop');
  if (contactBackdrop) {
    if (reduce) {
      contactBackdrop.style.removeProperty('--parallax-y');
    } else {
      const offset = Math.min(scrollY * 0.28, viewportHeight * 0.16);
      contactBackdrop.style.setProperty('--parallax-y', `${offset.toFixed(2)}px`);
    }
  }
}

/** Programa un único repintado del parallax en el siguiente frame. */
export function scheduleParallax() {
  if (frame) return;
  frame = window.requestAnimationFrame(updateParallax);
}

/** Instala los escuchas de scroll, resize y movimiento reducido una sola vez. */
export function installParallax() {
  if (installed || typeof window === 'undefined') return;
  installed = true;

  window.addEventListener('scroll', scheduleParallax, { passive: true });
  window.addEventListener('resize', scheduleParallax, { passive: true });
  const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  motionQuery?.addEventListener?.('change', scheduleParallax);

  updateParallax();
}
