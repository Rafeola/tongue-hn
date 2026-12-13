export const STORAGE_KEY = 'tongue-favorites';

// Store dei preferiti: stesso pattern Observer del newsStore.
// Salva le news intere in localStorage, così la scheda "Preferiti"
// funziona senza dover richiamare l'API.
export function createFavoritesStore(storage = window.localStorage) {
  let items = load();
  const listeners = new Set();

  function load() {
    try {
      const parsed = JSON.parse(storage.getItem(STORAGE_KEY) ?? '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return []; // dati corrotti: ripartiamo da una lista vuota
    }
  }

  function save() {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // storage pieno o non disponibile (es. navigazione privata): ignoriamo
    }
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function notify() {
    listeners.forEach((fn) => fn([...items]));
  }

  function has(id) {
    return items.some((n) => n.id === id);
  }

  // Aggiunge o toglie una news; il preferito più recente va in cima
  function toggle(news) {
    items = has(news.id) ? items.filter((n) => n.id !== news.id) : [news, ...items];
    save();
    notify();
  }

  return { subscribe, toggle, has, list: () => [...items] };
}
