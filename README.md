# Road to Octopus

App di allenamento verso l'Octopus Gravel (Andermatt, 26 giugno 2027), con la Nova Eroica del 2 maggio come gara di prova.

- **Oggi**: prontezza del giorno (HRV e FC a riposo rispetto alla mediana dei 7 giorni prima, più forma e crescita del CTL) e la seduta del calendario, adattata se serve.
- **Settimana**: programmato e fatto, aderenza dal 23 novembre e serie di settimane all'85% o più.
- **Piano**: fasi e lunghi, da `piano.json`.
- **Rulli**: player che guida il workout del calendario in ERG via Bluetooth (FTMS), con fascia cardio. Serve Chrome o Edge su computer o Android.
- **Obiettivi**: CTL, W/kg, peso e ore di bici del mese.

## Come si usa

1. Apri la pagina in Chrome e installala (icona di installazione nella barra degli indirizzi, oppure menu ⋮ → Trasmetti, salva e condividi → Installa pagina come app).
2. Tocca ⚙ e incolla la API key di Intervals.icu (Settings → Developer Settings). La chiave resta solo nel browser e viene mandata soltanto a intervals.icu.

## Dati

Il repository contiene solo il codice e il piano (`piano.json`). I dati di allenamento e di salute non stanno qui: l'app li legge da Intervals.icu ogni volta che si apre.

Per cambiare il piano basta modificare `piano.json`: l'app lo rilegge a ogni apertura.
