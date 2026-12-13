import '../css/style.css';
import * as hnService from './api/hnService.js';
import { createNewsStore } from './state/newsStore.js';
import { createFavoritesStore } from './state/favoritesStore.js';
import { buildViewModel } from './ui/viewModel.js';
import { createRenderer } from './ui/newsRenderer.js';
import { initTheme } from './utils/theme.js';

const $ = (selector) => document.querySelector(selector);

const els = {
  list: $('#news-list'),
  title: $('#list-title'),
  count: $('#count'),
  empty: $('#empty'),
  status: $('#status'),
  button: $('#load-more'),
  error: $('#error'),
  errorText: $('#error-text'),
  retry: $('#retry'),
  search: $('#search'),
  tabs: document.querySelectorAll('[data-tab]'),
  favCount: $('#fav-count'),
};

initTheme($('#theme-toggle'));

// Due store indipendenti (Observer) + lo stato della UI (scheda e ricerca)
const newsStore = createNewsStore(hnService);
const favoritesStore = createFavoritesStore();
const ui = { tab: 'new', query: '' };
const render = createRenderer(els);

function update() {
  const vm = buildViewModel(newsStore.getViewState(), favoritesStore.list(), ui);
  render(vm, ui.query);
}

newsStore.subscribe(update);
favoritesStore.subscribe(update);

// Schede: Ultime / Di tendenza / Più votate / Salvate
els.tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    ui.tab = tab.dataset.tab;
    els.tabs.forEach((t) => t.setAttribute('aria-pressed', String(t === tab)));
    update(); // ridisegna subito la scheda scelta
    if (ui.tab !== 'favorites') newsStore.setFeed(ui.tab);
  });
});

// Ricerca tra le news caricate
els.search.addEventListener('input', () => {
  ui.query = els.search.value;
  update();
});


// Un solo listener per tutti i segnalibri (event delegation)
els.list.addEventListener('click', (e) => {
  const button = e.target.closest('[data-action="favorite"]');
  if (!button) return;
  const id = Number(button.closest('.news-card').dataset.id);
  const news = newsStore.getState().news.find((n) => n.id === id)
    ?? favoritesStore.list().find((n) => n.id === id);
  if (news) favoritesStore.toggle(news);
});

els.button.addEventListener('click', () => newsStore.loadMore());
els.retry.addEventListener('click', () => newsStore.retry());

newsStore.init();
