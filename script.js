export function observeLanding(sections, reportActiveSection) {
  const header = document.querySelector('.site-header');
  const targets = sections.map(({ id }) => document.getElementById(id));

  function updateCurrentSection() {
    const readingLine = header.getBoundingClientRect().bottom + 24;
    const atPageEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    const active = targets.findLast((section) =>
      section.offsetHeight && (atPageEnd || section.getBoundingClientRect().top <= readingLine)
    );
    reportActiveSection(active?.id);
  }

  function syncHeaderHeight() {
    document.documentElement.style.setProperty('--header-height', `${header.offsetHeight}px`);
    updateCurrentSection();
  }

  syncHeaderHeight();
  const headerObserver = 'ResizeObserver' in window ? new ResizeObserver(syncHeaderHeight) : null;
  headerObserver?.observe(header);
  window.addEventListener('scroll', updateCurrentSection, { passive: true });
  window.addEventListener('resize', syncHeaderHeight);
  window.addEventListener('pageshow', updateCurrentSection);

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const revealObserver = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      revealObserver.unobserve(entry.target);
      if (!reducedMotion.matches && !entry.target.matches(':focus-within')) {
        entry.target.classList.add('is-revealing');
      }
    }
  }) : null;

  function finishReveal(event) {
    if (event.animationName === 'section-reveal') event.target.classList.remove('is-revealing');
  }

  if (revealObserver) {
    document.querySelectorAll('[data-reveal]').forEach((element) => revealObserver.observe(element));
    document.addEventListener('animationend', finishReveal);
    document.addEventListener('animationcancel', finishReveal);
  }

  if ('WebGL2RenderingContext' in window) {
    import('./auto-viewer.js').catch((error) => {
      console.warn('No se pudo mostrar el modelo 3D.', error);
    });
  }

  return () => {
    headerObserver?.disconnect();
    revealObserver?.disconnect();
    window.removeEventListener('scroll', updateCurrentSection);
    window.removeEventListener('resize', syncHeaderHeight);
    window.removeEventListener('pageshow', updateCurrentSection);
    document.removeEventListener('animationend', finishReveal);
    document.removeEventListener('animationcancel', finishReveal);
    document.documentElement.style.removeProperty('--header-height');
  };
}
