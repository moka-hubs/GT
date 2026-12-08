const navLinks = [...document.querySelectorAll('.site-header nav a')];
const header = document.querySelector('.site-header');
const sections = navLinks.map((link) => document.querySelector(link.hash));

function updateCurrentSection() {
  const readingLine = header.getBoundingClientRect().bottom + 24;
  const atPageEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const currentSection = sections.findLast((section) =>
    section?.offsetHeight && (atPageEnd || section.getBoundingClientRect().top <= readingLine)
  );

  for (const link of navLinks) {
    if (link.hash === `#${currentSection?.id}`) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

window.addEventListener('scroll', updateCurrentSection, { passive: true });
window.addEventListener('resize', updateCurrentSection);
window.addEventListener('pageshow', updateCurrentSection);

function syncHeaderHeight() {
  document.documentElement.style.setProperty('--header-height', `${header.offsetHeight}px`);
  updateCurrentSection();
}

syncHeaderHeight();
if ('ResizeObserver' in window) {
  new ResizeObserver(syncHeaderHeight).observe(header);
}

if ('IntersectionObserver' in window) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      revealObserver.unobserve(entry.target);
      if (!reducedMotion.matches && !entry.target.matches(':focus-within')) {
        entry.target.classList.add('is-revealing');
      }
    }
  });

  document.querySelectorAll('[data-reveal]').forEach((element) => revealObserver.observe(element));

  function finishReveal(event) {
    if (event.animationName === 'section-reveal') event.target.classList.remove('is-revealing');
  }

  document.addEventListener('animationend', finishReveal);
  document.addEventListener('animationcancel', finishReveal);
}

if ('WebGL2RenderingContext' in window) {
  import('./auto-viewer.js').catch((error) => {
    console.warn('No se pudo mostrar el modelo 3D.', error);
  });
}
