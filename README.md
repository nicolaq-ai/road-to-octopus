# Road to Octopus

App di allenamento verso l'Octopus Gravel (Andermatt, 26 giugno 2027), con la Nova Eroica del 2 maggio come gara di prova.

- **Oggi**: prontezza del giorno (HRV e FC a riposo rispetto alla mediana dei 7 giorni prima, più forma e crescita del CTL) e la seduta del calendario, adattata se serve.
- **Settimana**: programmato e fatto, aderenza dal 23 novembre e serie di settimane all'85% o più.
- **Piano**: fasi e lunghi, da `piano.json`.
- **Obiettivi**: CTL, W/kg, peso e ore di bici del mese.

## Come si usa

1. Apri la pagina e installala: su computer con Chrome (icona di installazione nella barra degli indirizzi), su iPhone e iPad con Condividi → Aggiungi alla schermata Home.
2. Tocca ⚙ e incolla la API key di Intervals.icu (Settings → Developer Settings). La chiave resta solo nel browser e viene mandata soltanto a intervals.icu.

## Dati

Il repository contiene solo il codice e il piano (`piano.json`). I dati di allenamento e di salute non stanno qui: l'app li legge da Intervals.icu ogni volta che si apre.

Per cambiare il piano basta modificare `piano.json`: l'app lo rilegge a ogni apertura.

## Pasti

Seconda app, `pasti.html`, installabile a parte. Usa la stessa chiave di Intervals.icu di Road to Octopus.

- **Oggi**: calorie e macro del giorno calcolate sugli allenamenti previsti e fatti, pasti con porzioni adattate da spuntare, giorni e pasti off, chat per scrivere a parole cosa hai mangiato, peso. Dalla seduta di palestra in calendario il tasto "Scheda" apre la scheda giusta nell'app Palestra.
- **Spesa**: lista dei prossimi 7 giorni calcolata sui pasti, cibo per la bici compreso, e alimenti nuovi da valutare.
- **Andamento**: bilancio calorico con il peso, giorni senza dolci, proteine per settimana.

Il piano sta in `dieta.json` (alimenti, pasti, rotazione delle proteine, parametri). Per la chat serve una API key di Claude, inserita nelle impostazioni (⚙): resta nel browser e va solo ad api.anthropic.com. Pasti segnati e chat restano nel browser: dalle impostazioni si esporta e si importa un backup.

## Palestra

Terza app, `palestra.html`, installabile a parte (icona con il manubrio), con quattro sezioni: **Allenamenti** (scegli la scheda e la segui con timer di recupero, superserie, tempo perso e ultima volta) **Progressi** (massimo per esercizio rispetto al target), **Storico** (le sedute fatte, con il tasto per segnarle su Intervals.icu) e **Coach** (analisi dell'ultima seduta o delle ultime 4 settimane e domande libere, con la chiave API di Claude inserita in ⚙, che resta sul dispositivo e va solo ad api.anthropic.com). Le schede e i target stanno in `palestra.json`.

Le sedute restano nel browser (backup dalle impostazioni; si può importare anche un backup della vecchia app Pasti e palestra). Con la chiave di Intervals.icu, una seduta non registrata con l'orologio si può segnare su Intervals dallo storico, così conta anche in Road to Octopus e in Pasti.

## Backup

Pasti e Palestra tengono i dati nel browser. Se l'ultimo backup ha più di 7 giorni, in alto compare una striscia rossa "Eseguire backup": toccandola si apre Condividi, e con "Salva in File" il backup va in iCloud Drive. Per ripristinarlo: ⚙ → Importa backup.

### Sincronizzazione tra dispositivi

Pasti e Palestra possono tenere i dati anche in un repository GitHub **privato** (per esempio `octopus-dati`), così iPhone e computer restano allineati. In ⚙ → Sincronizzazione si inseriscono il nome del repository e un token GitHub *fine-grained* limitato a quel repository (Contents: Read and write). Ogni app scrive il suo file (`pasti.json`, `palestra.json`); per ogni dato vince la modifica più recente. Il token resta nel browser. Il codice è in `sync.js`.
