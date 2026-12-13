import axios from 'axios';
import get from 'lodash/get';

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
  return {
    id,
    title: get(raw, 'title', 'Titolo non disponibile'),
    // Alcune news (es. "Ask HN") non hanno url: usiamo la pagina HN
    url: get(raw, 'url', `https://news.ycombinator.com/item?id=${id}`),
    time: get(raw, 'time', 0), // secondi Unix
  };
}

// 1° chiamata: lista dei ~500 ID più recenti
export async function getNewStoryIds(client = httpClient) {
  const { data } = await client.get('/newstories.json');
  return Array.isArray(data) ? data : [];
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