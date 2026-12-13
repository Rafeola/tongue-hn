# Tongue · Tech News

> Pillole di attualità tech, direttamente sul tuo smartphone.

### 🔗 [Prova l'app online → tongue-hn.netlify.app](https://tongue-hn.netlify.app)

![Screenshot dell'app](src/img/screenshot.png)

## Il progetto

**Tongue** è una realtà editoriale nata su Instagram (quasi 3 milioni di follower) con la missione di creare contenuti di qualità, capaci di informare in modo rapido, chiaro e pratico.

Questa web app nasce per **democratizzare la diffusione delle informazioni nel settore tech**: mostra le ultime notizie pubblicate su [Hacker News](https://news.ycombinator.com/) in un formato pulito e pensato per il mobile.

## Funzionalità

- All'avvio mostra le **10 news più recenti** con titolo, link e data di pubblicazione
- Pulsante **Load more** per caricare le 10 notizie successive
- Le news senza link esterno (es. "Ask HN") rimandano alla discussione su Hacker News
- Messaggi di caricamento ed errore
- Layout responsive, mobile first

## Come funziona

1. All'avvio l'app chiama `GET /v0/newstories.json` e ottiene circa 500 ID
2. Prende i primi 10 ID e per ciascuno chiama `GET /v0/item/{id}.json`, **in parallelo** con `Promise.allSettled`
3. A ogni click su **Load more** ripete il passo 2 con i 10 ID successivi

Le chiamate di dettaglio vengono fatte solo quando servono, per non rallentare l'interfaccia.

## Architettura e design pattern

```
src/
├─ js/
│  ├─ main.js               # Composizione: collega service, store e UI
│  ├─ api/hnService.js      # Service: unico punto che parla con l'API
│  ├─ state/newsStore.js    # Store + Observer: stato e paginazione
│  ├─ ui/newsRenderer.js    # Rendering del DOM
│  └─ utils/formatDate.js   # Formattazione delle date
├─ css/style.css
└─ img/
tests/                      # Test Vitest
```

- **Service Layer**: `hnService` incapsula Axios e normalizza i dati con `mapItem`. La UI non conosce l'API.
- **Observer**: lo store notifica i cambi di stato agli iscritti. La UI si limita a disegnare lo stato ricevuto.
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

- formattazione delle date, inclusi valori non validi
- paginazione a blocchi di 10 ID
- caricamento iniziale e Load more dello store
- gestione degli errori di rete
- normalizzazione dei dati API

## Autore

Raffaele Feola · Progetto finale del corso JavaScript Advanced
