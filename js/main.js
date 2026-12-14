'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('site-header');
  const toggle = document.querySelector('.nav-toggle');
  const panel = document.getElementById('nav-panel');
  const heroImg = document.querySelector('.hero-media img');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = motion.matches;
  let menuTimer = 0;

  motion.addEventListener('change', () => {
    reduced = motion.matches;
    if (reduced && heroImg) heroImg.style.transform = '';
  });

  function absTop(element) {
    return element.getBoundingClientRect().top + window.scrollY;
  }

  function updateHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  }

  function updateSpy() {
    const sections = [...document.querySelectorAll('main section[id]')];
    const marker = window.scrollY + (header ? header.offsetHeight : 0) + 32;
    const alias = { yaklasim: 'anasayfa', hizmetler: 'anasayfa' };
    let currentId = sections.length ? sections[0].id : '';
    sections.forEach((section) => {
      if (absTop(section) <= marker) currentId = section.id;
    });
    const linkId = alias[currentId] || currentId;
    document.querySelectorAll('[data-spy]').forEach((link) => {
      const on = link.getAttribute('href') === `#${linkId}`;
      if (on) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  function updateParallax() {
    if (reduced || !heroImg) return;
    const y = window.scrollY;
    if (y > window.innerHeight) return;
    heroImg.style.transform = `translate3d(0, ${y * 0.12}px, 0) scale(1.08)`;
  }

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      updateHeader();
      updateSpy();
      updateParallax();
      ticking = false;
    });
  }

  function setMenu(open, returnFocus) {
    if (!panel || !toggle || !header) return;
    const label = toggle.querySelector('.sr-only');
    window.clearTimeout(menuTimer);
    if (open) {
      panel.hidden = false;
      requestAnimationFrame(() => {
        header.classList.add('is-menu-open');
        panel.classList.add('is-open');
        toggle.setAttribute('aria-expanded', 'true');
        document.body.classList.add('nav-lock');
        if (label) label.textContent = 'Menüyü kapat';
        const first = panel.querySelector('a');
        if (first) first.focus();
      });
      return;
    }
    header.classList.remove('is-menu-open');
    panel.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('nav-lock');
    if (label) label.textContent = 'Menü';
    menuTimer = window.setTimeout(() => {
      if (!panel.classList.contains('is-open')) panel.hidden = true;
    }, reduced ? 0 : 700);
    if (returnFocus) toggle.focus();
  }

  if (toggle && panel) {
    toggle.addEventListener('click', () => {
      setMenu(!header.classList.contains('is-menu-open'), false);
    });
    panel.addEventListener('click', (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link) return;
      const target = document.querySelector(link.getAttribute('href'));
      setMenu(false, false);
      if (target) {
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    });
    document.addEventListener('keydown', (event) => {
      if (!header.classList.contains('is-menu-open')) return;
      if (event.key === 'Escape') {
        setMenu(false, true);
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = [...panel.querySelectorAll('a, button'), toggle].filter((el) => !el.disabled);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  const desktopNav = window.matchMedia('(min-width: 1101px)');
  desktopNav.addEventListener('change', (event) => {
    if (event.matches) setMenu(false, false);
  });

  const revealables = document.querySelectorAll('.reveal');
  if (reduced || !('IntersectionObserver' in window)) {
    revealables.forEach((el) => el.classList.add('is-in'));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.02, rootMargin: '0px 0px -4% 0px' });
    revealables.forEach((el) => observer.observe(el));
  }

  function initSlider() {
    const root = document.querySelector('[data-slider]');
    if (!root) return;
    const quotes = [...root.querySelectorAll('[data-quote]')];
    const indexEl = root.querySelector('[data-slider-index]');
    const progress = root.querySelector('[data-slider-progress]');
    let index = 0;
    let startX = 0;

    function render() {
      quotes.forEach((quote, i) => {
        const active = i === index;
        quote.classList.toggle('is-active', active);
        quote.setAttribute('aria-hidden', active ? 'false' : 'true');
      });
      if (indexEl) {
        indexEl.textContent = `${String(index + 1).padStart(2, '0')} / ${String(quotes.length).padStart(2, '0')}`;
      }
      if (progress) progress.style.transform = `scaleX(${(index + 1) / quotes.length})`;
    }

    function move(step) {
      index = (index + step + quotes.length) % quotes.length;
      render();
    }

    root.querySelectorAll('[data-dir]').forEach((button) => {
      button.addEventListener('click', () => move(Number(button.getAttribute('data-dir'))));
    });
    root.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        move(1);
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        move(-1);
      }
    });
    root.addEventListener('pointerdown', (event) => {
      startX = event.clientX;
    });
    root.addEventListener('pointerup', (event) => {
      const dx = event.clientX - startX;
      if (Math.abs(dx) < 50) return;
      move(dx < 0 ? 1 : -1);
    });
    render();
  }

  initSlider();
  updateHeader();
  updateSpy();
  updateParallax();
  window.addEventListener('scroll', onScroll, { passive: true });
});
