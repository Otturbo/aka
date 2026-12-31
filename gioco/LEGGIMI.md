# A.K.A. · Il tavolo

Il tutorial base e quattro tutorial avanzati, giocabili dal browser, da soli o fino a 4 giocatori. È una cartella di file, senza compilazione.

## Cambiare qualcosa

| Cosa | Dove |
|---|---|
| Una carta, un dado, un costo, una casella dell'E20 | i dati del progetto A.K.A., poi «aggiorna i dati» come per la Companion |
| L'immagine di una carta | esporta il foglio da Forgia, scrivi il suo nome in `scripts/immagini.py` e lancialo. Senza immagine la carta mostra il testo |
| Testi, Letture, compiti, banner della guida, tiri guidati | il file dell'avventura in `avventure/` |
| Una nuova avventura | un file come `risveglio.md` in `avventure/`, più una riga «file, titolo, descrizione» separati da ` | ` in `avventure/indice.txt`. La prima riga è l'avventura proposta all'inizio, le altre si possono anche continuare con lo stesso personaggio |
| Il manuale dell'app | `manuale.md` |
| Una regola | `motore.js`, poi `npm test` |
| Il tavolo e i fogli | `tavolo.js` |
| Animazioni, dadi, pressione prolungata | `scena.js` |
| L'aspetto | `stile.css` |

Il gioco capisce i testi scritti come quelli di oggi: «Subisci X a 2», «Un Tritumo entra nell'area», «1 Energeno», «Bilancia», «Pazienza −1», «1D4 + 1 unità». Un testo che non riconosce lo mostra, e lo applicano i giocatori con «Correggi a mano».

## Come si scrive un passo

- `Ingresso dal passo: 4`, in testa al file, dice da quale passo di chi ospita altre persone possono unirsi a partita cominciata.
- Un'avventura avanzata ha in testa anche `Dote: Abilità Presenza | Mossa Botta` (le carte che riceve chi non le ha, cominciando riposato), `Reputazione: 2`, `Luoghi: tutti` (tutti gli ambienti, il Campo Base come Banco) e `Gara: Aspirazione che la apre → piatto da presentare`.
- `Prendi: Abilità Tremito | Entità Nutrice (sempre) [amb #00]` consegna le carte. Tra parentesi quadre c'è la condizione. Con (sempre) un'Entità rientra a inizio turno.
- `### Lettura 4 · Il volto [amb #01]` si apre quando la condizione è vera.
- `### Compiti`: `- condizione = testo`. Sotto, con due spazi e un trattino (`  - Tocca la mappa.`), i passaggi di «Come si fa». Si spuntano da soli e, quando sono completi, comincia il passo dopo.
- `### Dadi`: `- Percorrere: AK`, `- E20: 12`, `- Nutrice: Insegna | non topic L01`, `- Tremito: scarto 1`. Senza condizione vale una volta. Con la condizione vale finché è vera, con `una volta,` davanti una volta sola.
- `### Guida`: `- [condizione] {elemento} testo §voce del manuale`. Tutto si oscura tranne l'elemento, e il banner aspetta il tocco. Con `{=elemento}` lo mostra soltanto e aspetta «Ho capito».
- `## Meccaniche` ha i banner che valgono in ogni passo, la prima volta che succede qualcosa.
- `## Aspirazione · Nome` dice come si completa un'Aspirazione, con `Serve a: …` e i compiti scritti come in un passo.
- «Guidami passo passo» non si scrive: `aiuto.js` ricava dalla condizione del compito la prossima cosa da toccare, e la mostra solo se in questa partita quella meccanica non è ancora stata usata.

Condizioni: amb, zona, edificio, stato (ambiente già visitato), ha, topic, guizzo, repertorio, conosce, ricetta, risorsa, entita, oggetto, fatto, aspira, fase, agito, prova, scelta, colmare, incasso, insegna, fuga, dormito, esausto, condizione, bloccato, ostacolo, energeni, mossa, ostile. Per gli avanzati: esausta, incassato, trattata, difesa, presentato, vittoria, `mossa X`, `sa testo`, `conoscenze X n`, `ciclo Linfa alta`, `famiglia Filo n`, `donato Bottega Legante n`, `rep n`, gara, `oggetto X tier`. Si uniscono con « e », « o », «non ». L'elenco è nella funzione `vero` di `motore.js`. I nomi degli elementi sono i `data-g` di `tavolo.js`.

## Musica

I brani li sceglie ogni giocatore dal proprio dispositivo e restano nel suo browser. Non vanno messi in questa cartella se non hanno una licenza che permette di pubblicarli.

## Rete

Chi ospita tiene la partita nel proprio browser e la pagina deve restare aperta. I telefoni si collegano con PeerJS, che usa un server pubblico gratuito solo per farli trovare. Alcune reti mobili o aziendali possono bloccare il collegamento. Per un server proprio: `localStorage['aka-rete'] = '{"host":"…","port":443,"secure":true}'`.
