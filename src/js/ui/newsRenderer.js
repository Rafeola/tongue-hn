import { formatDate } from '../utils/formatDate.js';
import { timeAgo } from '../utils/timeAgo.js';

const SKELETON_COUNT = 3;
const FRESH_SECONDS = 60 * 60; // una news è "fresca" se ha meno di un'ora

export function isFresh(unixSeconds, now = Date.now() / 1000) {
  return unixSeconds > 0 && now - unixSeconds < FRESH_SECONDS;
}

// Piccolo helper per creare elementi senza usare innerHTML (niente rischi XSS)
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Inserisce il testo evidenziando (con <mark>) le parole cercate
function appendHighlighted(parent, text, query) {
  const words = query.trim().split(/\s+/).filter(Boolean)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (words.length === 0) {
    parent.textContent = text;
    return;
  }
  const regex = new RegExp(`(${words.join('|')})`, 'gi');
  text.split(regex).forEach((part, i) => {
    // con split + gruppo, le parti dispari sono quelle trovate
    parent.append(i % 2 === 1 ? el('mark', '', part) : document.createTextNode(part));
  });
}

// Crea la card di una singola news
export function createNewsItem(news, { isFavorite = false, query = '', now = Date.now() / 1000 } = {}) {
  const li = el('li', 'news-card');
  li.dataset.id = news.id;

  const body = el('article', 'news-card__body');

  const tags = el('div', 'news-card__tags');
  if (isFresh(news.time, now)) tags.append(el('span', 'badge-fresh', 'fresca'));
  if (news.domain) tags.append(el('span', 'news-card__domain', news.domain));
  if (tags.children.length > 0) body.append(tags);

  const link = el('a', 'news-card__title');
  appendHighlighted(link, news.title, query);
  link.href = news.url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';

  const meta = el('div', 'news-card__meta');

  const date = el('time', 'news-card__date', timeAgo(news.time, now));
  if (news.time > 0) {
    date.dateTime = new Date(news.time * 1000).toISOString();
    date.title = formatDate(news.time);
  }

  const score = el('span', 'news-card__score', `▲ ${news.score ?? 0}`);
  score.setAttribute('aria-label', `${news.score ?? 0} punti`);

  const author = el('span', 'news-card__author', `di ${news.author ?? 'anonimo'}`);

  const comments = el('a', 'news-card__comments', `💬 ${news.comments ?? 0}`);
  comments.href = news.hnUrl ?? news.url;
  comments.target = '_blank';
  comments.rel = 'noopener noreferrer';
  comments.setAttribute('aria-label', `${news.comments ?? 0} commenti su Hacker News`);

  meta.append(date, score, author, comments);
  body.append(link, meta);

  const fav = el('button', 'bookmark-btn');
  fav.type = 'button';
  fav.dataset.action = 'favorite';
  fav.setAttribute('aria-pressed', String(isFavorite));
  fav.setAttribute('aria-label', isFavorite ? 'Togli dalle salvate' : 'Salva per dopo');
  fav.title = fav.getAttribute('aria-label');
  fav.append(bookmarkIcon());

  li.append(body, fav);
  return li;
}

// Icona segnalibro in SVG (riempita via CSS quando la news è salvata)
function bookmarkIcon() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', 'M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z');
  svg.append(path);
  return svg;
}

// Card "finta" animata mostrata durante il caricamento
export function createSkeleton() {
  const li = el('li', 'news-card news-card--skeleton');
  li.setAttribute('aria-hidden', 'true');
  const body = el('div', 'news-card__body');
  body.append(
    el('span', 'skeleton skeleton--domain'),
    el('span', 'skeleton skeleton--title'),
    el('span', 'skeleton skeleton--meta'),
  );
  li.append(body);
  return li;
}

// Il renderer ricorda quali news ha già mostrato,
// così l'animazione d'ingresso parte solo per quelle nuove
export function createRenderer(els) {
  const seen = new Set();

  return function render(vm, query = '') {
    const fragment = document.createDocumentFragment();
    vm.items.forEach((news) => {
      const card = createNewsItem(news, {
        isFavorite: vm.favoriteIds.has(news.id),
        query,
      });
      if (seen.has(news.id)) card.classList.add('news-card--static');
      seen.add(news.id);
      fragment.append(card);
    });
    if (vm.loading) {
      for (let i = 0; i < SKELETON_COUNT; i += 1) fragment.append(createSkeleton());
    }
    els.list.replaceChildren(fragment);
    els.list.setAttribute('aria-busy', String(vm.loading));

    els.title.textContent = vm.title;
    els.count.textContent = vm.countText;
    els.empty.textContent = vm.emptyMessage;
    els.empty.hidden = !vm.emptyMessage;
    els.status.textContent = vm.loading ? 'Caricamento notizie…' : vm.countText;

    els.error.hidden = !vm.error;
    els.errorText.textContent = vm.error ?? '';

    els.button.hidden = !vm.showLoadMore;
    els.button.disabled = vm.loading;
    els.favCount.textContent = String(vm.favoritesCount);
  };
}
