# Tongue · Tech News

> Pillole di attualità tech, direttamente sul tuo smartphone.

### 🔗 [Prova l'app online → tongue-hn.netlify.app](https://tongue-hn.netlify.app)

<table>
  <tr>
    <td width="70%"><img src="src/img/screenshot.png" alt="Tongue Tech News su desktop, tema chiaro" /></td>
    <td width="30%"><img src="src/img/screenshot-mobile-dark.png" alt="Tongue Tech News su smartphone, tema scuro" /></td>
  </tr>
  <tr>
    <td align="center"><em>Desktop · tema chiaro</em></td>
    <td align="center"><em>Smartphone · tema scuro</em></td>
  </tr>
</table>

## Il progetto

**Tongue** è una realtà editoriale nata su Instagram (quasi 3 milioni di follower) con la missione di creare contenuti di qualità, capaci di informare in modo rapido, chiaro e pratico.

Questa web app nasce per **democratizzare la diffusione delle informazioni nel settore tech**: mostra le ultime notizie pubblicate su [Hacker News](https://news.ycombinator.com/) in un formato pulito e pensato per il mobile.

## Funzionalità

- All'avvio mostra le **10 news più recenti** con titolo, link e data di pubblicazione
- Pulsante **Load more** per caricare le 10 notizie successive
- **Date relative** in italiano ("5 minuti fa", "ieri") con la data completa al passaggio del mouse
- Per ogni news: **dominio**, **punteggio**, **autore** e link ai **commenti** su Hacker News
- Badge **"fresca"** per le notizie pubblicate nell'ultima ora
- Schede **Ultime** (default, come da traccia), **Di tendenza** e **Più votate**
- **Ricerca** istantanea tra le news caricate, con evidenziazione delle parole trovate
- **Salvate per dopo**: segnalibri salvati nel browser (`localStorage`)
- **Tema chiaro/scuro**, ricordato tra una visita e l'altra
- **Skeleton loader** durante il caricamento e pulsante **Riprova** in caso di errore
- Accessibilità: navigazione da tastiera, link "salta alle notizie", annunci per screen reader, rispetto di "riduci animazioni"
- Le news senza link esterno (es. "Ask HN") rimandano alla discussione su Hacker News
- Layout responsive, mobile first

## Come funziona

1. All'avvio l'app chiama `GET /v0/newstories.json` e ottiene circa 500 ID (le schede "Di tendenza" e "Più votate" usano `topstories` e `beststories`)
2. Prende i primi 10 ID e per ciascuno chiama `GET /v0/item/{id}.json`, **in parallelo** con `Promise.allSettled`
3. A ogni click su **Load more** ripete il passo 2 con i 10 ID successivi

Le chiamate di dettaglio vengono fatte solo quando servono, per non rallentare l'interfaccia. Se l'utente cambia scheda mentre un caricamento è in corso, le risposte "vecchie" vengono ignorate.

## Architettura e design pattern

```
src/
├─ js/
│  ├─ main.js                  # Composizione: collega service, store e UI
│  ├─ api/hnService.js         # Service: unico punto che parla con l'API
│  ├─ state/newsStore.js       # Store + Observer: news, feed e paginazione
│  ├─ state/favoritesStore.js  # Store + Observer: notizie salvate
│  ├─ ui/viewModel.js          # Funzione pura: prepara i dati da mostrare
│  ├─ ui/newsRenderer.js       # Rendering del DOM
│  └─ utils/                   # formatDate, timeAgo, getDomain, filterNews, theme
├─ css/style.css
└─ img/
tests/                      # Test Vitest
```

- **Service Layer**: `hnService` incapsula Axios e normalizza i dati con `mapItem`. La UI non conosce l'API.
- **Observer**: gli store (news e salvate) notificano i cambi di stato agli iscritti. La UI si limita a disegnare lo stato ricevuto.
- **View Model**: `buildViewModel` unisce news, salvate, scheda e ricerca in un solo oggetto. Tutta la logica è in una funzione pura e testabile, il renderer resta semplice.
- **Dependency Injection**: lo store riceve il service come parametro, così nei test si usa un service finto senza chiamate di rete.

## Tecnologie

- JavaScript ES6+ con moduli ES nativi
- [Vite](https://vitejs.dev/) per sviluppo e build
- [Axios](https://axios-http.com/) per le chiamate HTTP
- [Lodash](https://lodash.com/) (`_.get`) per leggere in sicurezza le risposte API
- [Vitest](https://vitest.dev/) per i test
- Deploy su [Netlify](https://www.netlify.com/)

## Avvio in locale

Requisiti: Node.js 18 o superiore.

```bash
git clone https://github.com/rafeola/tongue-hn.git
cd tongue-hn
npm install
npm run dev
```

| Comando           | Descrizione                    |
| ----------------- | ------------------------------ |
| `npm run dev`     | Server di sviluppo             |
| `npm run build`   | Build di produzione in `dist/` |
| `npm run preview` | Anteprima della build          |
| `npm test`        | Esegue i test con Vitest       |

## Test

I test coprono le funzioni critiche di calcolo e gestione dati:

40 test automatici (unit e integration) coprono le funzioni critiche di calcolo e gestione dati:

- formattazione delle date e date relative, inclusi valori non validi
- paginazione a blocchi di 10 ID, Load more e cambio di feed
- risposte in ritardo ignorate dopo un cambio di scheda
- gestione degli errori di rete e pulsante Riprova
- normalizzazione dei dati API (dominio, punteggio, autore, commenti)
- ricerca, notizie salvate (anche con dati corrotti) e tema
- rendering delle card con jsdom, inclusa la protezione da HTML nei titoli

## Autore

Raffaele Feola · Progetto finale del corso JavaScript Advanced
