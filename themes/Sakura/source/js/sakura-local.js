'use strict';

const hero = document.querySelector('.sakura-hero');
if (hero) {
  const covers = JSON.parse(hero.dataset.covers);
  const picture = hero.querySelector('.sakura-hero-art');
  const count = hero.querySelector('#cover-count');
  let currentCover = 0;
  hero.querySelectorAll('[data-cover-step]').forEach(button => {
    button.addEventListener('click', () => {
      currentCover = (currentCover + Number(button.dataset.coverStep) + covers.length) % covers.length;
      picture.src = covers[currentCover];
      count.textContent = `${currentCover + 1} / ${covers.length}`;
    });
  });
}

const randomLink = document.querySelector('[data-random-post]');
if (randomLink) {
  randomLink.addEventListener('click', async event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    randomLink.setAttribute('aria-busy', 'true');
    try {
      const entries = await loadSearchIndex();
      if (entries.length) {
        window.location.assign(entries[Math.floor(Math.random() * entries.length)].url);
        return;
      }
    } catch {
      // The archive is also available when the search index cannot load.
    }
    window.location.assign(randomLink.href);
  });
}

const viewer = document.querySelector('#art-viewer');
if (viewer) {
  const filters = document.querySelector('.gallery-filters');
  const art = [...document.querySelectorAll('.art-preview')];
  const picture = viewer.querySelector('img');
  const title = viewer.querySelector('h2');
  const credit = viewer.querySelector('.art-credit');
  let visible = art;
  let currentIndex = 0;
  let selected;

  function showImage(index) {
    currentIndex = (index + visible.length) % visible.length;
    const entry = visible[currentIndex];
    picture.src = entry.href;
    picture.alt = entry.querySelector('img').alt;
    title.textContent = entry.dataset.title;
    credit.href = entry.dataset.artSource;
    credit.textContent = `${entry.dataset.artAuthor} · CC0 · ${currentIndex + 1}/${visible.length}`;
  }

  filters.hidden = false;
  filters.addEventListener('click', event => {
    const button = event.target.closest('[data-gallery-filter]');
    if (!button) return;
    const kind = button.dataset.galleryFilter;
    filters.querySelectorAll('button').forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    visible = art.filter(entry => {
      const card = entry.closest('.art-card');
      const show = kind === '全部' || card.dataset.artKind === kind;
      card.hidden = !show;
      return show;
    });
  });

  art.forEach(entry => entry.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    selected = entry;
    showImage(visible.indexOf(entry));
    viewer.showModal();
  }));
  viewer.querySelectorAll('[data-art-step]').forEach(button => {
    button.addEventListener('click', () => showImage(currentIndex + Number(button.dataset.artStep)));
  });
  viewer.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    showImage(currentIndex + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  viewer.addEventListener('close', () => selected?.focus());
}

const backTop = document.querySelector('.back-top');
const progress = document.querySelector('.reading-progress');

function updateScrollPosition() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${scrollable > 0 ? window.scrollY / scrollable : 0})`;
  backTop.hidden = window.scrollY < 500;
}

backTop.addEventListener('click', () => window.scrollTo({ top: 0 }));
window.addEventListener('scroll', updateScrollPosition, { passive: true });
window.addEventListener('resize', updateScrollPosition);
updateScrollPosition();
