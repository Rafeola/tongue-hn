import axios from 'axios';
import get from 'lodash/get';
import { getDomain } from '../utils/getDomain.js';

const BASE_URL = 'https://hacker-news.firebaseio.com/v0';

// Client Axios dedicato: URL base e timeout in un solo punto
export const httpClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

// Normalizza la risposta grezza in un oggetto pulito per la UI
export function mapItem(raw) {
  if (!raw) return null;
  const id = get(raw, 'id');
  const hnUrl = `https://news.ycombinator.com/item?id=${id}`;
  // Alcune news (es. "Ask HN") non hanno url: usiamo la pagina HN
  const url = get(raw, 'url', hnUrl);
  return {
    id,
    title: get(raw, 'title', 'Titolo non disponibile'),
    url,
    hnUrl, // pagina della discussione su Hacker News
    domain: getDomain(url),
    time: get(raw, 'time', 0), // secondi Unix
    author: get(raw, 'by', 'anonimo'),
    score: get(raw, 'score', 0),
    comments: get(raw, 'descendants', 0),
  };
}

// Le liste di Hacker News che l'app sa mostrare ("new" è quella richiesta dalla traccia)
export const FEEDS = {
  new: 'newstories',
  top: 'topstories',
  best: 'beststories',
};

// 1° chiamata: lista degli ID (circa 500) per il feed scelto
export async function getStoryIds(feed = 'new', client = httpClient) {
  const endpoint = FEEDS[feed];
  if (!endpoint) throw new Error(`Feed sconosciuto: ${feed}`);
  const { data } = await client.get(`/${endpoint}.json`);
  return Array.isArray(data) ? data : [];
}

// Scorciatoia per le ultime news (newstories)
export function getNewStoryIds(client = httpClient) {
  return getStoryIds('new', client);
}

// 2° chiamata: dettaglio di una singola news
export async function getItem(id, client = httpClient) {
  const { data } = await client.get(`/item/${id}.json`);
  return mapItem(data);
}

// Dettagli di più ID in parallelo, scartando quelli falliti o vuoti
export async function getItems(ids, client = httpClient) {
  const results = await Promise.allSettled(ids.map((id) => getItem(id, client)));
  return results
    .filter((r) => r.status === 'fulfilled' && r.value)
    .map((r) => r.value);
}