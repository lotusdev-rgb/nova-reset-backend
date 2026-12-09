const header = document.querySelector('.site-header');
const toggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.site-nav');
const navLinks = [...document.querySelectorAll('.site-nav a')];

const setHeader = () => header.classList.toggle('scrolled', window.scrollY > 24);
setHeader();
window.addEventListener('scroll', setHeader, { passive: true });

toggle.addEventListener('click', () => {
  const expanded = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!expanded));
  toggle.setAttribute('aria-label', expanded ? 'Abrir menú' : 'Cerrar menú');
  nav.classList.toggle('open', !expanded);
});

navLinks.forEach((link) => link.addEventListener('click', () => {
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Abrir menú');
  nav.classList.remove('open');
}));

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });

document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) => {
      const target = link.getAttribute('href');
      link.classList.toggle('active', target === '#' + entry.target.id);
    });
  });
}, { rootMargin: '-34% 0px -58% 0px' });

document.querySelectorAll('main section[id]').forEach((section) => sectionObserver.observe(section));

document.querySelectorAll('.mode-card').forEach((card) => {
  card.addEventListener('pointermove', (event) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', (event.clientX - rect.left) + 'px');
    card.style.setProperty('--my', (event.clientY - rect.top) + 'px');
  });
});

const projectOrbs = [...document.querySelectorAll('.project-orb')];
const casePanel = document.querySelector('#project-case-panel');
const caseStudies = [...document.querySelectorAll('.case-study')];
const caseClose = document.querySelector('.case-close');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let activeProjectOrb = null;

const closeProjectCase = () => {
  if (!casePanel || casePanel.hidden) return;
  casePanel.hidden = true;
  caseStudies.forEach((study) => { study.hidden = true; });
  projectOrbs.forEach((orb) => orb.setAttribute('aria-expanded', 'false'));
  const returnTarget = activeProjectOrb;
  activeProjectOrb = null;
  returnTarget?.focus({ preventScroll: true });
  document.querySelector('.orbit-stage')?.scrollIntoView({
    behavior: reducedMotion.matches ? 'auto' : 'smooth',
    block: 'center'
  });
};

projectOrbs.forEach((orb) => {
  orb.addEventListener('click', () => {
    const selectedCase = caseStudies.find((study) => study.dataset.case === orb.dataset.project);
    if (!casePanel || !selectedCase) return;

    activeProjectOrb = orb;
    caseStudies.forEach((study) => { study.hidden = study !== selectedCase; });
    projectOrbs.forEach((item) => item.setAttribute('aria-expanded', String(item === orb)));
    casePanel.hidden = false;
    caseClose?.focus({ preventScroll: true });
    casePanel.scrollIntoView({
      behavior: reducedMotion.matches ? 'auto' : 'smooth',
      block: 'start'
    });
  });
});

caseClose?.addEventListener('click', closeProjectCase);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeProjectCase();
});
