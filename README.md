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

## Pasti e palestra

Seconda app, `pasti.html`, installabile a parte (icona con piatto e manubrio). Usa la stessa chiave di Intervals.icu di Road to Octopus.

- **Oggi**: calorie e macro del giorno calcolate sugli allenamenti previsti e fatti, pasti con porzioni adattate da spuntare, giorni e pasti off, chat per scrivere a parole cosa hai mangiato, peso. Dalla seduta di palestra in calendario si apre la scheda giusta.
- **Spesa**: lista dei prossimi 7 giorni calcolata sui pasti, cibo per la bici compreso, e alimenti nuovi da valutare.
- **Palestra**: schede con timer di recupero, superserie, tempo perso, ultima volta e progressi verso i target. Una seduta finita conta subito tra gli allenamenti del giorno.
- **Andamento**: bilancio calorico con il peso, giorni senza dolci, proteine per settimana.

Il piano sta in `dieta.json` (alimenti, pasti, rotazione delle proteine, parametri) e `palestra.json` (schede e target). Per la chat serve una API key di Claude, inserita nelle impostazioni (⚙): resta nel browser e va solo ad api.anthropic.com. Pasti segnati, chat e sedute restano nel browser: dalle impostazioni si esporta e si importa un backup.
