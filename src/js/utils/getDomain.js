// Estrae il dominio leggibile da un URL ("https://www.github.com/x" -> "github.com")
export function getDomain(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}
