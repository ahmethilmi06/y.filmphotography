'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const gallery = document.getElementById('gallery');
  const lightbox = document.getElementById('lightbox');
  if (!gallery || !lightbox || typeof lightbox.showModal !== 'function') return;

  gallery.querySelectorAll('.shot-btn').forEach((button) => {
    const image = button.querySelector('img');
    if (image && image.alt) button.setAttribute('aria-label', image.alt);
  });

  const filters = document.querySelector('.filters');
  const countEl = document.getElementById('portfolio-count');
  const emptyEl = document.getElementById('gallery-empty');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCount = document.getElementById('lightbox-count');
  const lightboxLive = document.getElementById('lightbox-live');
  const closeBtn = lightbox.querySelector('[data-lightbox-close]');
  const prevBtn = lightbox.querySelector('.lightbox-prev');
  const nextBtn = lightbox.querySelector('.lightbox-next');
  const stage = lightbox.querySelector('.lightbox-stage');
  const known = ['dugun', 'nisan', 'dis-cekim'];

  let items = [];
  let index = 0;
  let lastTrigger = null;
  let startX = 0;
  let startY = 0;

  function visibleShots() {
    return [...gallery.querySelectorAll('.shot')].filter((shot) => !shot.hidden);
  }

  function setFilter(category, updateUrl) {
    const next = known.includes(category) ? category : 'all';
    let visible = 0;
    gallery.querySelectorAll('.shot').forEach((shot) => {
      const show = next === 'all' || shot.dataset.category === next;
      shot.hidden = !show;
      if (show) {
        visible += 1;
        shot.dataset.visibleIndex = String(visible);
      } else {
        delete shot.dataset.visibleIndex;
      }
    });
    gallery.classList.toggle('is-filtered', next !== 'all');
    if (emptyEl) emptyEl.hidden = visible !== 0;
    if (countEl) countEl.textContent = visible === 1 ? '1 kare' : `${visible} kare`;
    if (filters) {
      filters.querySelectorAll('[data-filter]').forEach((button) => {
        const on = button.dataset.filter === next;
        button.classList.toggle('is-active', on);
        button.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    if (lightbox.open) lightbox.close();
    if (updateUrl) {
      const url = new URL(window.location.href);
      if (next === 'all') url.searchParams.delete('kategori');
      else url.searchParams.set('kategori', next);
      history.replaceState(null, '', url);
    }
  }

  function render() {
    const shot = items[index];
    if (!shot) return;
    const source = shot.querySelector('img');
    lightboxImg.classList.add('is-swapping');
    const show = () => {
      lightboxImg.alt = source.alt;
      lightboxImg.classList.remove('is-swapping');
    };
    lightboxImg.onload = show;
    lightboxImg.src = source.currentSrc || source.src;
    if (lightboxImg.complete) show();
    const caption = shot.dataset.caption || source.alt;
    lightboxCaption.textContent = caption;
    const label = `${String(index + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
    lightboxCount.textContent = label;
    lightboxLive.textContent = `${label}. ${source.alt}`;
    const single = items.length < 2;
    prevBtn.disabled = single;
    nextBtn.disabled = single;
  }

  function move(step) {
    if (items.length < 2) return;
    index = (index + step + items.length) % items.length;
    render();
  }

  function openAt(shot) {
    items = visibleShots();
    index = items.indexOf(shot);
    if (index < 0) return;
    lastTrigger = shot.querySelector('button');
    render();
    lightbox.showModal();
  }

  gallery.addEventListener('click', (event) => {
    const shot = event.target.closest('.shot');
    if (!shot || shot.hidden) return;
    openAt(shot);
  });

  if (filters) {
    filters.addEventListener('click', (event) => {
      const button = event.target.closest('[data-filter]');
      if (!button) return;
      setFilter(button.dataset.filter, true);
    });
    filters.addEventListener('keydown', (event) => {
      const buttons = [...filters.querySelectorAll('button')];
      const current = buttons.indexOf(document.activeElement);
      if (current < 0) return;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        buttons[(current + 1) % buttons.length].focus();
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        buttons[(current - 1 + buttons.length) % buttons.length].focus();
      }
    });
  }

  document.querySelectorAll('[data-filter-jump]').forEach((link) => {
    link.addEventListener('click', () => {
      setFilter(link.getAttribute('data-filter-jump'), true);
    });
  });

  closeBtn.addEventListener('click', () => lightbox.close());
  prevBtn.addEventListener('click', () => move(-1));
  nextBtn.addEventListener('click', () => move(1));

  lightbox.addEventListener('click', (event) => {
    if (event.target.closest('img, button, #lightbox-caption')) return;
    lightbox.close();
  });

  lightbox.addEventListener('close', () => {
    if (lastTrigger) lastTrigger.focus();
  });

  document.addEventListener('keydown', (event) => {
    if (!lightbox.open) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      move(1);
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      move(-1);
    }
    if (event.key === 'Home') {
      event.preventDefault();
      index = 0;
      render();
    }
    if (event.key === 'End') {
      event.preventDefault();
      index = items.length - 1;
      render();
    }
  });

  stage.addEventListener('pointerdown', (event) => {
    startX = event.clientX;
    startY = event.clientY;
  });
  stage.addEventListener('pointerup', (event) => {
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return;
    move(dx < 0 ? 1 : -1);
  });

  const initial = new URL(window.location.href).searchParams.get('kategori');
  setFilter(initial || 'all', false);
});
