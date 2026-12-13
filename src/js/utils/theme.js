const STORAGE_KEY = 'tongue-theme';

// Funzione pura: decide il tema iniziale.
// Vince la scelta salvata dall'utente; altrimenti tema chiaro (quello del brand).
export function resolveTheme(saved) {
  return saved === 'dark' ? 'dark' : 'light';
}

export function nextTheme(current) {
  return current === 'dark' ? 'light' : 'dark';
}

// Parte "impura": legge/scrive localStorage e applica il tema al documento
export function initTheme(button, storage = window.localStorage) {
  let theme = resolveTheme(storage.getItem(STORAGE_KEY));

  const apply = () => {
    document.documentElement.dataset.theme = theme;
    button.setAttribute('aria-pressed', String(theme === 'dark'));
    button.setAttribute('aria-label', theme === 'dark' ? 'Attiva tema chiaro' : 'Attiva tema scuro');
  };

  apply();
  button.addEventListener('click', () => {
    theme = nextTheme(theme);
    storage.setItem(STORAGE_KEY, theme);
    apply();
  });
}
