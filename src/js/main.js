import '../css/style.css';
import * as hnService from './api/hnService.js';
import { createNewsStore } from './state/newsStore.js';
import { render } from './ui/newsRenderer.js';

const els = {
  list: document.querySelector('#news-list'),
  status: document.querySelector('#status'),
  button: document.querySelector('#load-more'),
};

const store = createNewsStore(hnService);
store.subscribe((state) => render(state, els));
els.button.addEventListener('click', () => store.loadMore());
store.init();