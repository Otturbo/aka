# Nespula · Dati delle carte

Fonte unica dei dati delle carte della Nespula: da qui si generano la companion app e il foglio Excel. Allineato il 2026-12-29 a Forgia, all'Ecosistema Nespula v19 e al Registro delle decisioni.

## Come si modifica

- I dati stanno in tre documenti: questo (Abilità, Mosse, Oggetti, Condizioni, Aspirazioni), claude/Nespula_Carte_luoghi.md (Entità, Biomi, Territorio, Ciclo, Ambienti, Edifici) e claude/Nespula_Carte_sapere.md (Rametti, Banchi, Scambi, Soglie, Routine, Collegamenti). I codici in claude/Nespula_Codici.md.
- Ogni chat del progetto può modificare questo documento quando l'autore lo chiede.
- Una riga = una carta, una faccia di un token o una riga di tabella. Le colonne si leggono per nome: se serve una colonna nuova si aggiunge in fondo, e la companion app va aggiornata se ne cambia una.
- Celle vuote = campo vuoto. Il carattere " / " dentro una cella separa due righe di testo; "\|" è una barra verticale nel testo.
- Colonne che iniziano con _ : note di lavoro, non si stampano. _Base = SI se la carta serve al tutorial base.
- Ogni modifica che cambia una regola va anche nel Registro delle decisioni. Le modifiche ai soli dati si annotano nel Registro delle modifiche in fondo.

## Scheda · Legenda

| Voce | Descrizione |
|---|---|
| Fonte | Forgia (carte) ed Ecosistema Nespula v19 (tabelle), al 2026-12-29. |
| Una riga | Una carta, una faccia di un token Condizione o una riga di tabella. |
| Colonne con _ | Note di lavoro: non si stampano. _Base = SI se la carta serve al tutorial base. |
| Categorie | Interiore, Movimento, Manualità, Contatto, Distanza: icona su Abilità, Mosse e celle del Comportamento delle Entità. |
| Celle del Comportamento | bersaglio · azione · valore · tipo di danno · [categoria]. Il tipo di danno c'è solo se serve; «—» = nessun valore. Fra parentesi il codice dell'oggetto che si vede in quella riga. |
| Condizioni | Una riga per faccia. Faccia: Chiara (Lieve o stabilizzata) o Nera (Letale). «Parte da» c'è solo sulla faccia di partenza. |
| Abilità | Clessidra vuota: solo nel tuo turno. Piena: se è nello Slot, anche nel turno altrui. AK e KA hanno una conseguenza ciascuno, scritta nelle colonne Conseguenza AK e Conseguenza KA. AKA non ne ha. |
| Raccolta | Riga di Abilità con Tipo Raccolta: la colonna Nota dice dove o da chi, gli esiti quante unità. |
| Sblocco (Rametti) | Nozioni ◆ su questo Topic; Altro Topic nel Guizzo (nome, o «qualsiasi» + categoria); Reputazione da avere. Dopo = Conoscenza che serve prima. |
| Non nel foglio | Ciò che segna il giocatore: Nozioni, Conoscenze, Tier ed Essenze degli oggetti, cariche, token Risorsa, Reputazione. |

## Scheda · Abilità

| Nome | Codice | Categoria | Tipo | Clessidra | Nota | Effetto | Esito AK | Esito AKA | Esito KA | Conseguenza AK | Conseguenza KA | Famiglia | Rarità | Ingombro | Polo | Essenza | _Base | _Fonte |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Percorrere |  | Movimento | Base | vuota |  | Vai in un altro ambiente, dalla Zona Variante o Impervia. | Arriva in Zona Variante o di Sosta. | Arriva nella zona che vuoi. | Arriva in Zona Variante o Impervia. | Bilancia | 1 Energeno |  |  |  |  |  | SI | Consegnata dal livello alla nascita. |
| Presenza |  | Movimento | Base | piena |  | Scegli un'Entità nella tua area. Dichiara se ti avvicini o ti allontani. | Muoviti di 1. | Fermati alla distanza che vuoi. | Scegli se fermarti a distanza 1 o a distanza 3. | Bilancia | 1 Energeno |  |  |  |  |  | SI | Premio dell'Aspirazione «Primi passi». |
| Interiorizzare |  | Interiore | Base | vuota |  | Scegli tra il Topic, l'Istinto e 1 Nozione di un codice. | Fanne tuoi due. | Fanne tuoi due. | Fanne tuo uno. | 1 Fatica | Bilancia |  |  |  |  |  | SI | Insegnamento di Gemma e delle Nutrici · Comprensione di «Radice Profonda» L01 (n. 2). |
| Arrampicata | O02 | Movimento | Istinto | vuota |  | Scegli un ostacolo Arrampicata. | Supera l'ostacolo. | Supera l'ostacolo. Chi ti segue ha CD+ fino al tuo prossimo turno. | Supera l'ostacolo. | Bilancia | Subisci Afflosciato |  |  |  |  |  | SI |  |
| Contorsione | O03 | Movimento | Istinto | vuota |  | Scegli un ostacolo Contorsione. | Supera l'ostacolo. | Supera l'ostacolo. Chi ti segue ha CD+ fino al tuo prossimo turno. | Supera l'ostacolo. | 1 Energeno | Bilancia |  |  |  |  |  | SI |  |
| Svincolo | S01 | Contatto | Istinto | vuota |  | Scegli una Condizione Svincolo. Se è Letale, stabilizzala invece di rimuoverla. | Rimuovi la Condizione. | Rimuovi la Condizione, tua o di un personaggio nella tua zona. | Rimuovi la Condizione. | Bilancia | Subisci Sbilanciato |  |  |  |  |  | SI |  |
| Strappo | S02 | Contatto | Istinto | vuota |  | Scegli una Condizione Strappo. Se è Letale, stabilizzala invece di rimuoverla. | Rimuovi la Condizione. | Rimuovi la Condizione, tua o di un personaggio nella tua zona. | Rimuovi la Condizione. | 1 Energeno | Bilancia |  |  |  |  |  | SI |  |
| Impacco | S03 | Manualità | Istinto | vuota |  | Scegli una Condizione Impacco. Se è Letale, stabilizzala invece di rimuoverla. | Rimuovi la Condizione. | Rimuovi la Condizione, tua o di un personaggio nella tua zona. | Rimuovi la Condizione. | Bilancia | 1 Energeno |  |  |  |  |  | SI |  |
| Tampone | S04 | Manualità | Istinto | vuota |  | Scegli una Condizione Tampone. Se è Letale, stabilizzala invece di rimuoverla. | Rimuovi la Condizione. | Rimuovi la Condizione, tua o di un personaggio nella tua zona. | Rimuovi la Condizione. | Bilancia | Subisci Afflosciato |  |  |  |  |  | SI |  |
| Lucidità | S05 | Interiore | Istinto | vuota |  | Scegli una Condizione Lucidità. Se è Letale, stabilizzala invece di rimuoverla. | Rimuovi la Condizione. | Rimuovi la Condizione, tua o di un personaggio nella tua zona. | Rimuovi la Condizione. | 1 Energeno | Bilancia |  |  |  |  |  | SI |  |
| Coraggio | S06 | Interiore | Istinto | vuota |  | Scegli una Condizione Coraggio. Se è Letale, stabilizzala invece di rimuoverla. | Rimuovi la Condizione. | Rimuovi la Condizione, tua o di un personaggio nella tua zona. | Rimuovi la Condizione. | Bilancia | Subisci Sbilanciato |  |  |  |  |  | SI |  |
| Spurgo | S07 | Contatto | Istinto | vuota |  | Scegli una Condizione Spurgo. Se è Letale, stabilizzala invece di rimuoverla. | Rimuovi la Condizione. | Rimuovi la Condizione, tua o di un personaggio nella tua zona. | Rimuovi la Condizione. | Subisci Afflosciato | Bilancia |  |  |  |  |  | SI |  |
| Adattamento | S08 | Interiore | Istinto | vuota |  | Scegli una Condizione Adattamento. Se è Letale, stabilizzala invece di rimuoverla. | Rimuovi la Condizione. | Rimuovi la Condizione, tua o di un personaggio nella tua zona. | Rimuovi la Condizione. | Subisci Mente Annebbiata | Bilancia |  |  |  |  |  | SI |  |
| Scalata |  | Movimento | Normale | vuota | Se la Prova fallisce, subisci Contuso | Scegli un ostacolo Arrampicata, anche con una seconda parola. | Supera l'ostacolo. | Supera l'ostacolo. Porta con te un personaggio nella tua zona. | Supera l'ostacolo. | Bilancia | 1 Energeno |  |  |  |  |  |  | Ostacolo: Pozzo → Memorie. / Fonti: Comprensione di «Arrampicata» O02 (n. 1) · Insegnamento di Ricucitori e Custodi. / Altrove: ogni parete verticale. |
| Perdere Turgore |  | Movimento | Normale | vuota |  | Scegli un ostacolo Contorsione, anche con una seconda parola. | Supera l'ostacolo. | Supera l'ostacolo. | Supera l'ostacolo. | Subisci Afflosciato | Bilancia |  |  |  |  |  |  | Ostacolo: Capillare → Orti. / Fonti: Comprensione di «Contorsione» O03 (n. 1) · Insegnamento di Coltivatori. / Altrove: fessure, crepe, tane. |
| Schiudere le Fronde |  | Manualità | Normale | vuota |  | Scegli un ostacolo Parete Viva. | Supera l'ostacolo. | Supera l'ostacolo. | Supera l'ostacolo. Porta con te chi è nella tua zona. | Bilancia | 1 Fatica |  |  |  |  |  |  | Ostacoli: Dormitorio → Culla, Culla → Nocciolo, Scarti → Radici Infette. / Fonti: Aspirazione «La parete che cede» (Innesto) · Comprensione di «Parete Viva» O01 (n. 2) · Insegnamento di Innesto. / Tutti gli esiti fanno passare, cambia il prezzo. / Altrove: vegetazione fitta, siepi vive. |
| Mettere Radici |  | Manualità | Normale | vuota |  | Per questo Riposo hai un Giaciglio. | Riposa comodo. | Riposa comodo. | Riposa comodo. | Bilancia | 1 Energeno |  |  |  |  |  |  | Serve nel Capillare, negli ambienti Selvatici e nella Spedizione. Nelle Radici Infette non basta, serve una Luce. Comprensione di «Colletto» L06 (n. 2) · Aspirazione «Oltre il varco». |
| Tremito |  | Distanza | Linguaggio | piena | Specie: Viticcio · Linguaggio | Conversa con chi capisce il Tremito. Questa Prova è lo scambio. | 1 Nozione. | 1 Nozione su ogni Topic nel Guizzo. Pazienza +1. Prendi una Conoscenza sbloccata. | 2 Nozioni, divise come vuoi tra i Topic nel Guizzo. | Pazienza −1 | Pazienza −2 |  |  |  |  |  | SI |  |
| Linguaggio dei Gesti |  | Distanza | Linguaggio | piena | Linguaggio | Conversa con un'Entità di qualsiasi Grandezza, anche a distanza 3. Questa Prova è lo scambio. | 1 Nozione. | 1 Nozione su ogni Topic nel Guizzo. Pazienza +1. Prendi una Conoscenza sbloccata. | 1 Nozione. | 1 Energeno | L'Entità si allontana di 1 |  |  |  |  |  |  | Si impara nella Spedizione (cap. 15). Dentro apre la Guardia dei Melari e il Patto. / Permette di conversare oltre il limite di Grandezza: è la meccanica speciale dell'Ecosistema prevista dal Manuelo. / Le Nozioni così raccolte sbloccano le Conoscenze «con N Nozioni puoi…» dei Topic «Tritumi» E19 e «Melari» E21. |
| Farsi Vicino |  | Distanza | Normale | vuota |  | Mentre conversi, rinuncia a uno scambio. | Pazienza +2. | Pazienza +2. Il prossimo scambio ha CD+. | Il prossimo scambio ha CD+. | Bilancia | Pazienza −1 |  |  |  |  |  |  | Facilita l'Incasso (cap. 14). Per un turno prende nello Slot Abilità il posto del Linguaggio. / Fonti: Insegnamento di Gemma e delle Memorie · Comprensione di «Memorie» E06 (voce libera). |
| Stile Rampicante |  | Contatto | Stile | vuota | Specie: Viticcio · Stile | Puoi usare le Mosse Rampicante. Fai questa Prova prima dei Colpi. | Le tue Mosse colpiscono anche un'altra Entità nella tua area. | Scegli uno dei due effetti. | Aggiungi 1 dado ai Colpi. | Bilancia | 1 Energeno |  |  |  |  |  | SI |  |
| Stile della Sentinella |  | Contatto | Stile | piena | Attrezzo · Bastone · Stile | Puoi usare le Mosse Sentinella. Spendi 1 carica del Bastone: rilancia i Colpi. Fai questa Prova prima dei Colpi o quando ti attaccano. | Ogni dado su una Mossa difensiva previene 1 danno in più. | Scegli uno dei due effetti. | Ogni 5 sposta il cubo nero di 2. | Bilancia | 1 danno al Bastone |  |  |  |  |  |  |  |
| Palato Fine |  | Manualità | Banco | vuota | Abilità di Banco · Focolare | Crea un nutriente al Focolare. Una Prova a turno. | Lavora 1 risorsa. | Lavora 2 risorse. | Lavora 1 risorsa. | Bilancia | −1 Tier, una volta sola |  |  |  |  |  |  | Serve per ogni nutriente, gara di cucina compresa. Comprensione di «Il Tepore» A03 (voce libera) e di «Pollone» E16 (n. 2) · Insegnamento di Zolla e Pollone. / Occupa lo Slot Abilità durante il Crafting. |
| Distillare |  | Manualità | Banco | vuota | Abilità di Banco · Alambicco | Crea un preparato all'Alambicco. Una Prova a turno. | Lavora 1 risorsa. | Lavora 2 risorse. | Lavora 1 risorsa. | Bilancia | Subisci Mente Annebbiata |  |  |  |  |  |  |  |
| Mano Ferma |  | Manualità | Banco | vuota | Abilità di Banco · Fucina | Crea un attrezzo alla Fucina. Una Prova a turno. | Non lavori risorse. | Lavora 2 risorse. | Lavora 1 risorsa. | Bilancia | 1 Energeno |  |  |  |  |  | SI | Serve per ogni Bastone. Nel tutorial base arriva insieme alla Ricetta. Comprensione di «Morsa di Radice» A01 (n. 3) · Insegnamento di Innesto. |
| Intrecciare |  | Manualità | Banco | vuota | Abilità di Banco · Telaio | Crea un indossabile al Telaio. Una Prova a turno. | Non lavori risorse. | Lavora 2 risorse. | Lavora 1 risorsa. | Bilancia | 1 Energeno |  |  |  |  |  |  |  |
| Spillare la Resina di Gemma | R01 | Manualità | Raccolta | vuota | Culla | Raccogli Legante. | 1 unità | 3 unità | 1 unità | Bilancia | 1 Energeno | Legante | Comune | Piccola · fino a 6 | AK | Calda | SI |  |
| Spaccare il Legno Cuore | R02 | Manualità | Raccolta | vuota | Nocciolo, con un Attrezzo | Raccogli Struttura. | Niente. | 2 unità | 1 unità | Bilancia | 1 danno all'Attrezzo | Struttura | Rara | Grande · fino a 3 | KA | Calda |  |  |
| Spillare l'Ambra | R03 | Manualità | Raccolta | vuota | Nocciolo | Raccogli Legante. | 1 unità | 2 unità | Niente. Si spezza. | 1 Energeno | Bilancia | Legante | Rara | Piccola · fino a 6 | KA | Calda |  |  |
| Attingere la Linfa | R04 | Manualità | Raccolta | vuota | Dormitorio, Pozzo | Raccogli Fluido. | 1 unità | 4 unità | Niente. La parete si chiude. | 1 Energeno | Bilancia | Fluido | Comune | Media · fino a 4 | AK | Umida |  |  |
| Scortecciare la Corteccia Caduta | R05 | Manualità | Raccolta | vuota | Sala dei Custodi | Raccogli Struttura. | 1 unità | 3 unità | 2 unità | Bilancia | 1 Energeno | Struttura | Comune | Media · fino a 4 | KA | Secca |  |  |
| Sfilare la Fibra Verde | R06 | Manualità | Raccolta | vuota | Orti | Raccogli Filo. | 2 unità | 3 unità | 1 unità | 1 Energeno | Bilancia | Filo | Comune | Piccola · fino a 6 | AK | Volatile | SI |  |
| Cogliere la Radicella | R07 | Manualità | Raccolta | vuota | Orti | Raccogli Polpa. | 1 unità | 4 unità | 2 unità | Bilancia | 1 Energeno | Polpa | Comune | Piccola · fino a 6 | AK | Umida |  |  |
| Mondare l'Erba Amara | R08 | Manualità | Raccolta | vuota | Orti | Raccogli Polvere. | 1 unità. Recupera 1 Energeno. | 1D4 + 1 unità. Recupera 1 Energeno. | Niente. | Subisci Mente Annebbiata | Bilancia | Polvere | Comune | Piccola · fino a 6 | AK | Aspra |  |  |
| Cogliere il Bulbo Grasso | R09 | Manualità | Raccolta | vuota | Orti | Raccogli Polpa. | 1 unità | 3 unità | 2 unità. Un Coltivatore nell'area diventa ostile. | Bilancia |  | Polpa | Rara | Media · fino a 4 | KA | Calda |  |  |
| Mondare il Polline Dorato | R10 | Manualità | Raccolta | vuota | Da un Melaro a distanza 1 | Raccogli Polvere. | 1 unità | 1D4 + 1 unità | 1 unità. Il Melaro diventa ostile. | Bilancia |  | Polvere | Rara | Piccola · fino a 6 | AK | Volatile |  |  |
| Cogliere il Frutto di Nespola | R11 | Manualità | Raccolta | vuota | Orti, solo con Linfa alta | Raccogli Polpa. | 1 unità | 2 unità | Niente. | 1 Energeno | Bilancia | Polpa | Pregiata | Media · fino a 4 | AK | Soave |  |  |
| Spillare la Melata | R12 | Manualità | Raccolta | vuota | Serbatoio, con il permesso dei Melari | Raccogli Legante. | 1 unità | 2 unità | 1 unità. Entra un Melaro ostile. | Bilancia |  | Legante | Pregiata | Media · fino a 4 | AK | Soave |  |  |
| Spaccare il Legno Morto | R13 | Manualità | Raccolta | vuota | Scarti | Raccogli Struttura. | Niente. | 3 unità | 2 unità | Bilancia | 1 Energeno | Struttura | Comune | Grande · fino a 3 | KA | Secca | SI |  |
| Setacciare l'Humus Fine | R14 | Manualità | Raccolta | vuota | Scarti, Capillare | Raccogli Polvere. | Niente. | 1D4 + 2 unità | 2 unità | Bilancia | 1 Energeno | Polvere | Comune | Piccola · fino a 6 | AK | Fredda |  |  |
| Scortecciare il Guscio di Tritumo | R15 | Manualità | Raccolta | vuota | Scarti, o da un Tritumo a distanza 1 | Raccogli Struttura. | 1 unità | 2 unità | Niente. | Il Tritumo si allontana di 1 | Bilancia | Struttura | Rara | Media · fino a 4 | KA | Fissa |  |  |
| Setacciare le Spore Bianche | R16 | Manualità | Raccolta | vuota | Radici Infette | Raccogli Polvere. | 1 unità | 1D4 + 1 unità | Niente. | Subisci Mente Annebbiata | Bilancia | Polvere | Rara | Piccola · fino a 6 | AK | Volatile |  |  |
| Spaccare il Durame Antico | R17 | Manualità | Raccolta | vuota | Radici Infette, con un Attrezzo e nessun Nodo di Biancori nell'area | Raccogli Struttura. | Niente. | 2 unità | 1 unità | Bilancia | 1 Fatica | Struttura | Pregiata | Grande · fino a 3 | KA | Fissa |  |  |
| Sfrondare la Seta di Biancore | R18 | Manualità | Raccolta | vuota | Da un Biancore Esausto a distanza 1 | Raccogli Filo. | 1D4 unità | 1D4 + 2 unità | 1 unità | 1 Energeno | Bilancia | Filo | Rara | Piccola · fino a 6 | KA | Aspra |  |  |
| Attingere la Rugiada del Colletto | R19 | Manualità | Raccolta | vuota | Soglia | Raccogli Fluido. | 1 unità. Disagio del Bordo −1. | 2 unità. Disagio del Bordo −1. | Niente. | 1 Energeno | Bilancia | Fluido | Rara | Media · fino a 4 | AK | Fredda |  |  |
| Sfilare il Viticcio d'Oro | R20 | Manualità | Raccolta | vuota | Soglia, senza Disagio del Bordo | Raccogli Filo. | 1 unità | 2 unità | Niente. Si spezza. | 1 Energeno | Bilancia | Filo | Pregiata | Piccola · fino a 6 | AK | Soave |  |  |
| Sfrondare la Scaglia di Ceppo | R21 | Manualità | Raccolta | vuota | Da Ceppo Esausto a distanza 1 | Raccogli Struttura. | Niente. | 3 unità | 2 unità | Bilancia | 1 Energeno | Struttura | Rara | Grande · fino a 3 | KA | Fissa |  |  |

## Scheda · Mosse

| Nome | Categoria | Facce | Effetto (con il 6) | Stile | Incastro | Difensiva | _Fonte |
|---|---|---|---|---|---|---|---|
| Spintone | Contatto | 2-4 | Allontana l'Entità di 1. | Istintiva | Sferzata |  |  |
| Botta | Contatto | 1-3 | +1 danno. | Istintiva | Spintone |  |  |
| Frustata | Contatto | 1-2 | +1 danno per ogni 2. | Rampicante | Rovescio |  |  |
| Rovescio | Contatto | 2-3 | +1 danno per ogni 3. | Rampicante | Spintone |  |  |
| Sferzata | Distanza | 3-4 | Sposta di 1 il cubo nero, in su o in giù. | Rampicante | Frusta Lunga |  |  |
| Frusta Lunga | Distanza | 1-4 | Porta l'Entità a distanza 1. | Rampicante | Frustata |  |  |
| Nube di Polline | Distanza | 1-3 | L'Entità subisce Mente Annebbiata. | Rampicante | Stretta |  |  |
| Stretta | Contatto | 3-3-4 | L'Entità subisce Intrappolato. | Rampicante | Doppio Viticcio |  | Premio della Sfida 3 (Pollone). Contro Ceppo usa solo le facce che passano l'Armatura. |
| Doppio Viticcio | Contatto | 1-1-2 | Se hai coperto entrambi gli 1, +2 danni. | Rampicante |  |  | Premio della Sfida 1 (Germoglio). |
| Arrotolarsi | Contatto | 1-3 | Previeni danno Contundente. Ogni dado previene 2 danni. | Rampicante |  | SI |  |
| Scudo di Foglie | Contatto | 2-4 | Previeni danno Contundente e danno Tagliente. | Rampicante |  | SI | Premio della Sfida 2 (Virgulto). È la risposta alla sua riga «chi non ha dadi su una Mossa difensiva». |
| Cappio | Distanza | 1-2-3-4 | Gira un dado dei Colpi sulla faccia opposta. | Rampicante |  |  | Premio della Sfida 4 (Tralcio). Fa ponte con ogni altra Mossa. Girare un 2 lo rende un 5: è un Incalzare in più. |
| Parata | Contatto | 2-3 | Previeni danno Contundente e danno Tagliente. | Sentinella | Sgambetto, nel turno dopo | SI |  |
| Puntellarsi | Contatto | 2-4 | Previeni danno Contundente e danno Spingente. Finché ha un dado, nessuno cambia la tua distanza. Completa: a inizio turno recupera 1 Energeno. | Sentinella | Affondo, nel turno dopo | SI |  |
| Sgambetto | Contatto | 1-2 | L'Entità subisce Sbilanciato. | Sentinella | Affondo |  |  |
| Affondo | Contatto | 3-4 | +1 danno per ogni 4. | Sentinella | Spazzata |  |  |
| Spazzata | Contatto | 1-4 | Infliggi 1 danno a una seconda Entità nella tua area. | Sentinella |  |  |  |

## Scheda · Oggetti

| Nome | Categoria | Tratto 1 | Tratto 2 | Effetto 1 | Effetto 2 | Banco | Ricetta (Famiglie) | _Base | _Fonte |
|---|---|---|---|---|---|---|---|---|---|
| Bastone da Sentinella | Attrezzo | Bastone | Riparabile | Spendi 1 carica: CD+ a Percorrere. |  | Fucina | Struttura KA · Filo AK · Legante KA | SI | Aspirazione Primaria. Apre la Soglia (Regola Locale 7). / Arma dello Stile della Sentinella: le cariche sono i rilanci dei Colpi. / Con un'Essenza Calda ignora l'Armatura di Ceppo. |
| Zuppa di Radicelle | Nutriente |  | Esauribile | Soglia: 2. |  | Focolare | Polpa AK · Fluido · Polvere |  | Primo nutriente. Insegna Digestione e porzioni. Ricetta: Zolla, Coltivatori, Topic «Il Tepore» A03. |
| Bulbo al Tepore | Nutriente |  | Esauribile | Soglia: 3. | Quando lo consumi: Contuso −1. | Focolare | Polpa AK · Polpa AK · Polvere KA |  | Ricetta: Topic «Il Tepore» A03, Conoscenza 2. |
| Nespolata | Nutriente | Piatto da gara | Esauribile | Soglia: 4. | Quando la consumi: Avvilito −1. | Focolare | Polpa AK · Legante AK · Polvere AK |  | È il piatto della gara di cucina: punteggio più sotto. / Palato Fine con KA lavora, ma toglie 1 Tier, una volta sola. |
| Sacca di Fibra | Contenitore |  |  | +1 token Risorsa |  | Telaio | Filo AK · Filo AK · Struttura AK |  | Nel tutorial base la dona un Ricucitore, perché il Bastone chiede tre risorse e la terza sta solo in un Contenitore. |
| Otre di Guscio | Contenitore |  |  | Fluido e Legante fino al massimo del token. |  | Telaio | Struttura KA · Legante KA |  | Premio di «Una mano alla Dispensa». Per la gara di cucina e per riparare: toglie il limite di 3 unità a Fluido e Legante. |
| Gerla | Contenitore |  |  | +2 token Risorsa e tutti fino al massimo del token. | Percorrere costa 1 Energeno in più. | Telaio | Struttura KA · Filo KA · Filo KA · Filo KA |  | Per le ricette con molte Famiglie diverse. È il primo oggetto con un costo. |
| Mantello di Corteccia | Vestiario |  | Riparabile | Quando subisci danno Contundente, puoi togliere 1 carica invece del danno. | Spendi 2 cariche: previeni 1 Contuso. | Telaio | Struttura AK · Struttura AK · Filo · Legante AK |  | Amporio, soglia +3. Utile nel Torneo. |
| Bendaggio Fibroso | Accessorio | Bendaggio | Esauribile | Spendi 1 carica: rimuovi Fasciato, tuo o di un personaggio nella tua zona. |  | Telaio | Filo AK · Legante AK |  | Ha il tratto Bendaggio, che rimuove Fasciato. Serve nella Spedizione. |
| Pegno di Resina | Accessorio | Dono | Riparabile | Spendi 1 carica: Pazienza +1. |  | Telaio | Filo · Legante KA |  | Facilita l'Incasso (cap. 14). Si fa con le stesse risorse di base del Bastone: Fibra Verde e Resina di Gemma. / Ricetta: Topic «Telaio d'Intreccio» A02 (voce libera, 1 Nozione) · Bottega. |
| Unguento di Linfa | Accessorio | Cura | Esauribile | Spendi 1 carica: Appiccicoso −1. |  | Alambicco | Fluido · Polvere AK |  | Amporio, soglia +2. |
| Lume di Resina | Accessorio | Luce |  | Puoi riposare negli ambienti Malsani. |  | Alambicco | Struttura KA · Legante KA · Polvere |  | Permette di riposare nelle Radici Infette. Serve nella Spedizione. |
| Coperta di Muschio | Vestiario | Giaciglio |  | Puoi riposare negli ambienti Angusti. Nei Selvatici non lanci E20. |  | Telaio | Filo AK · Filo AK · Polvere AK · Struttura AK |  | Amporio, soglia +5. Permette la Siesta nel Capillare e toglie il lancio di E20 negli ambienti Selvatici. |

## Scheda · Condizioni

| Nome | Faccia | Parte da | Freccia | Icona categoria | Effetto | Rimozione | Istinto | Altra faccia | Solo personaggi |
|---|---|---|---|---|---|---|---|---|---|
| Intrappolato | Chiara | 1 |  | Movimento | Non puoi usare Movimento. | Istinto Svincolo. | S01 | Stritolato |  |
| Stritolato | Nera |  | ▲ | Movimento | Non puoi usare Movimento. | Istinto Svincolo. | S01 | Intrappolato |  |
| Appiccicoso | Chiara | 2 | ▼ | Manualità | Non puoi usare Manualità. | Istinto Strappo. | S02 | Invischiato |  |
| Invischiato | Nera |  |  | Manualità | Non puoi usare Manualità. | Istinto Strappo. | S02 | Appiccicoso |  |
| Sbilanciato | Chiara | 1 | ▼ | Movimento | CD− a Movimento e ai Colpi. |  |  | Travolto |  |
| Travolto | Nera |  | ▼ | Movimento | CD− a Movimento e ai Colpi. |  |  | Sbilanciato |  |
| Mente Annebbiata | Chiara | 1 | ▼ | Interiore | CD− a Interiore. | Istinto Lucidità. | S05 | Delirante |  |
| Delirante | Nera |  |  | Interiore | CD− a Interiore. | Istinto Lucidità. | S05 | Mente Annebbiata |  |
| Contuso | Chiara | 1 |  |  | Quando subisci danni, subiscine 1 in più. | Istinto Impacco. | S03 | Fratturato |  |
| Fratturato | Nera |  |  |  | Quando subisci danni, subiscine 1 in più. | Istinto Impacco. | S03 | Contuso |  |
| Disagio del Bordo | Nera | 1 | ▲ |  | Blocca caselle Energeno pari al numero. | Istinto Adattamento. | S08 | Assuefatto |  |
| Assuefatto | Chiara |  |  |  | Nessun altro effetto. | Lascia l'ambiente. |  | Disagio del Bordo |  |
| Lacerato | Nera | 1 | ▲ |  | A inizio turno perdi Energeni pari al numero. | Istinto Tampone. | S04 | Fasciato |  |
| Fasciato | Chiara |  |  |  | Nessun altro effetto. | Un oggetto con il tratto Bendaggio. |  | Lacerato |  |
| Secromone | Chiara | 1 | ▲ |  | ▼ se nell'area non c'è Chemosegno. | Istinto Spurgo. | S07 | Sopraffatto |  |
| Sopraffatto | Nera |  | ▼ |  |  | Istinto Spurgo. | S07 | Secromone |  |
| Afflosciato | Chiara | 1 | ▼ | Contatto | CD− ai Colpi di Contatto. | Consuma un nutriente. |  | Svuotato |  |
| Svuotato | Nera |  | ▼ | Contatto | CD− ai Colpi di Contatto. | Consuma un nutriente. |  | Afflosciato |  |
| Avvilito | Chiara | 1 |  | Distanza | CD− a Distanza, conversazione compresa. | Istinto Coraggio. Anche cambiando il Topic nel Guizzo. | S06 | Disperato |  |
| Disperato | Nera |  |  | Distanza | CD− a Distanza, conversazione compresa. | Istinto Coraggio. Anche cambiando il Topic nel Guizzo. | S06 | Avvilito |  |
| Digestione | Chiara |  | ▼ |  | Non puoi consumare altri nutrienti. Il numero lo dà il nutriente. |  |  |  | SI |

## Scheda · Aspirazioni

| Nome | Tipo | Obiettivo (fronte) | Lettura | Condizioni (retro) | Premio | Fonte | _Percorso | _Base | _Note |
|---|---|---|---|---|---|---|---|---|---|
| Primi passi | Secondaria | Muoviti. Raggiungi chi ti sta guardando. | n. 2 | Sei nella Zona di Sosta della Culla con una Nutrice nell'area. | A · Presenza | Livello | Base | SI | Prima Aspirazione: si completa con il solo Percorrere. |
| Il Bastone da Sentinella | Primaria | Crea un Bastone da Sentinella e impugnalo. | n. 4 | Il Bastone da Sentinella è nel tuo slot Attrezzo. | Altro · La Soglia si apre | Livello, nel Cuore | Base | SI | Catena: Topic Arte «Morsa di Radice» A01 → Ricetta → tre risorse (Scarti, Orti, Culla) → Creare alla Morsa. |
| Mani di resina | Secondaria | Raccogli la resina delle gemme, come fanno le Nutrici. | n. 3 | Hai 2 unità di Resina di Gemma. | A · Arrampicata | Gemma o una Nutrice | Base | SI | Insegna la raccolta e dà una delle due chiavi per uscire dal fondo. La Resina serve poi al Bastone. |
| Stretto è il passaggio | Secondaria | Scendi nel Capillare e guarda come passano i Tritumi. | n. 6 | Sei nel Capillare con un Tritumo nell'area. | A · Contorsione | Livello | Base | SI | L'altra chiave per uscire dal fondo. |
| La prima spina | Secondaria | Metti in fuga un Biancore. | n. 9 | Un Biancore fugge per i tuoi danni. | A · Stile Rampicante | Spina | Base | SI | Primo combattimento. Il livello consegna prima Botta e Spintone. |
| Una mano alla Dispensa | Secondaria | Porta a Bulbo ciò che manca sugli scaffali. | n. 13 | Hai donato Polpa di valore 3 all'Amporio. | O · Otre di Guscio (Tier 1) | Gilda o Bulbo | Base, facoltativa |  | Insegna donazione e Reputazione (+1 con la Conoscenza «Doni graditi»). |
| La parete che cede | Secondaria | Aiuta Innesto a chiudere una crepa. | n. 14 | Hai donato Legante di valore 2 alla Bottega. | A · Schiudere le Fronde | Innesto o Gilda (Reputazione +1) | Tutti |  | Apre i tre varchi di Parete Viva: Nocciolo, Radici Infette, scorciatoia del Dormitorio. |
| Legno che ricorda | Secondaria | Rifai il tuo Bastone con un legno migliore. | n. 15 | Hai un Bastone da Sentinella di Tier 3 o più. | Misterioso · Innesto ti accompagna al Nocciolo: Topic Arcano «La Prima Linfa» | Innesto | Bastone di alto livello |  | Richiede Legno Cuore e Ambra (Nocciolo), Seta di Biancore (Radici Infette), Mano Ferma. Porta alle Conversazioni profonde. |
| Sentinella in prova | Secondaria | Presentati nell'Aringo e batti Germoglio. | n. 16 | Germoglio è Esausto. | M · Doppio Viticcio | Gilda o Spina | Torneo · Sfida 1 |  | Con il premio arriva la Conoscenza «Dove trovare Virgulto» (su «Custodi» E05). |
| Colpo che non vedi | Secondaria | Batti Virgulto. | n. 17 | Virgulto è Esausto. | M · Scudo di Foglie | Germoglio | Torneo · Sfida 2 |  | Con il premio: «Dove trovare Pollone». |
| Fame da campione | Secondaria | Batti Pollone. | n. 18 | Pollone è Esausto. | M · Stretta | Virgulto | Torneo · Sfida 3 |  | Con il premio: «Dove trovare Tralcio». Il Topic «Pollone» E16 dà Palato Fine. |
| Lascia fare a lui | Secondaria | Batti Tralcio. | n. 19 | Tralcio è Esausto. | M · Cappio | Pollone | Torneo · Sfida 4 |  | Con il premio: «Dove trovare Ceppo». |
| La corteccia vecchia | Secondaria | Batti Ceppo, il campione. | n. 20 | Ceppo è Esausto. | A · Stile della Sentinella | Tralcio | Torneo · Finale |  | Armatura: solo 3 e 4 fanno danno. Da Esausto dà la Scaglia di Ceppo. |
| Il raccolto raro | Secondaria | Trova un Frutto di Nespola. | n. 21 | Hai 1 unità di Frutto di Nespola. | T · «Zolla», con la Conoscenza «Dove trovare Zolla» | Gilda (Reputazione +1) | Gara di cucina |  | Lega la gara al Ciclo: serve Linfa alta. |
| La Nespolata | Secondaria | Cucina una Nespolata e presentala alla gara. | n. 22 | La gara è chiusa e hai presentato una Nespolata. Chi ha il punteggio più alto vince. | Altro · A tutti: Reputazione +1. Al vincitore: Reputazione +2 e la Ricetta del Bulbo al Tepore | Zolla, a tutti i personaggi insieme | Gara di cucina |  | Gara tra giocatori: si partecipa tutti o nessuno. Punteggi al cap. 9. / I gusti di Zolla sono fissi e si scoprono conversando con Zolla, Pollone, i Coltivatori e Bulbo. |
| Conta gli anelli | Secondaria | Chiedi ad Anello quanti anelli ha la parete delle Memorie. | n. 23 | Hai fatto un Incasso con Anello. | T · «Anello», con 1 Nozione | Gilda (Reputazione +1) | Conversazioni profonde |  | Rende Anello trovabile. Da lei parte la catena dei Topic Arcano. |
| Cercami | Secondaria | Trova Quercis in un ambiente che non sia il Cuore. | n. 24 | Hai ingaggiato Quercis in un ambiente diverso dal Cuore. | T · Arcano «Il Passo nelle Pareti» | Quercis | Conversazioni profonde |  | Serve una Conoscenza del Topic «Quercis» E01 o il risultato 11–16 del Territorio. |
| Conosci la tua casa | Secondaria | Impara ogni tessuto della Nespula. | n. 25 | Hai un Topic Luogo per ognuno dei sei biomi. | T · Arcano «Il Respiro» | Quercis | Conversazioni profonde |  | Porta nelle Radici Infette (Topic «Micelio» L05) e alla Soglia (Topic «Colletto» L06). |
| Ciò che ricordo | Secondaria | Fatti raccontare da Quercis come è cominciata. | n. 26 | Reputazione +3 con la Colonia e 3 Nozioni sul Topic «Quercis». | T · Arcano «La Prima Linfa» | Quercis | Conversazioni profonde |  |  |
| L'anello che manca | Secondaria | Porta ad Anello ciò che hai capito. | n. 27 | Il tuo Topic «La Prima Linfa» ha 3 Conoscenze. | T · Arcano «Le Sorelle Lontane» | Anello | Conversazioni profonde |  |  |
| Ciò che sta sotto | Secondaria | Scendi nelle Radici Infette e riporta un po' di quel bianco. | n. 28 | Hai donato Polvere di valore 6 in Spore Bianche alla Teca. | T · «Micelio», con 2 Nozioni | Gilda (Reputazione +2) | Trasversale |  | Primo contatto con le Radici Infette prima del Patto. Completarla dà anche «Polvere che scalda» (Innesto). |
| Polvere che scalda | Secondaria | Porta le Spore Bianche al Tepore e guarda cosa fanno. | n. 29 | Hai trattato le Spore Bianche al Tepore. | Altro · Conoscenza «Il bianco prende fuoco» sul Topic «Micelio» (dà al Micelio il tratto Infiammabile) | Innesto, dopo «Ciò che sta sotto» | Verso il finale |  | Le Spore Bianche arrivano da «Ciò che sta sotto»; il Tepore è negli Orti. Il trattamento si impara con il Topic «Spore Bianche» R16. |
| Fin dove arriva | Secondaria | Torna nelle Radici Infette e segui il bianco fin dove sale. | n. 30 | Dopo la Spedizione, sei nella Zona Impervia delle Radici Infette e il tuo Topic «Micelio» ha «Il bianco prende fuoco». | Altro · Quercis chiede di portare i Tritumi alle Radici Infette (apre il finale) | Quercis, al rientro dalla Spedizione | Verso il finale |  | Chiude la linea. Il finale parte da qui. |
| Oltre il varco | Secondaria | Passa la Soglia, resta un Ciclo intero al di là e torna. | n. 31 | Hai fatto una Dormita oltre la Soglia e sei rientrato. | A · Mettere Radici | Quercis | Spedizione |  | Si sblocca dopo i quattro percorsi avanzati. All'esterno si impara il Linguaggio dei Gesti dai Brucatori. |
| Ripulisci le mie radici | Secondaria | Porta i Tritumi dove c'è il bianco, e lascia che facciano il loro mestiere. | n. 32 | Tre Tritumi ti hanno seguito nelle Radici Infette e nell'area non resta nessun Nodo di Biancori. | Misterioso | Quercis | Il finale · scelta A |  | Usa il Linguaggio dei Gesti (Topic «Tritumi» E19, voce 3), Schiudere le Fronde e ciò che il Torneo ha insegnato contro i Nodi. |
| Lascia che facciano | Secondaria | Rimanda indietro i Tritumi e lascia il bianco dov'è. | n. 33 | Sei nelle Radici Infette con tre Tritumi al seguito e li congedi a gesti. Nessun Nodo di Biancori è Esausto. | Misterioso | Nessuno: è la scelta opposta a quella chiesta | Il finale · scelta B |  | Non la assegna nessuno. Si compila nel momento in cui il personaggio, arrivato al bivio, decide di non farlo. |
| La via di sotto | Secondaria | Scendi nel Nocciolo e segui la vena cava fin dove porta. | n. 34 | Sei nel Nocciolo con un Bastone di Legno Cuore e possiedi la Conoscenza «La vena cava». | Misterioso · la Conoscenza «La via di sotto» | Quercis, solo dopo i primi sei passi | Il finale · scelta C |  | La vena cava esiste già come passaggio segreto tra Nocciolo e Dormitorio: qui si scopre che prosegue, sotto tutto il resto, fino alla Culla. / È l'unico momento in cui i giocatori vedono che la Nespula ha un «sotto». |

## Registro delle modifiche

| Data | Chat | Scheda · riga | Modifica |
|---|---|---|---|
| 2026-12-11 | Tutorial Nespula | tutte | Prima versione nel progetto, da Nespula_Carte_v2.xlsx (Ecosistema Nespula v10) |
| 2026-12-13 | Bozza grafica dei componenti | Abilità · Percorrere | Effetto riscritto dall'autore in Forgia: «Ti sposti tra le zone della carta, verso un'altro ambiente o dentro un edificio.» (tessera → carta) |
| 2026-12-13 | Bozza grafica dei componenti | Ciclo · Linfa che sale | Percezione riscritta dall'autore in Forgia: «… È la fase con cui cominciani i cicli.» |
| 2026-12-13 | Bozza grafica dei componenti | più schede | Sincronizzati con Forgia i testi di Condizioni, Abilità, Oggetti (Bendaggio → Bendaggio Fibroso), Mosse difensive, Ciclo, eventi di Biomi e Territorio; «camera» → ambiente; Ingaggio, Schiudere le Fronde e Perdere Turgore secondo le decisioni del 13/12. |
| 2026-12-13 | Bozza grafica dei componenti | Rametti, Mosse, Stili, Entità, Tessere | Allineati alle decisioni del 13/12 e ai testi di Forgia: vena cava #12 ↔ #08, Culla senza uscita verso il Nocciolo, varco della Parete Viva che si richiude, Guardia → Mosse difensive, effetti di Mosse e Stili come in Forgia. |
| 2026-12-20 | Forgia | Abilità, Condizioni, Entità, Biomi, Rametti, Legenda | Prezzo AK/KA delle Abilità in due colonne nuove (Prezzo AK, Prezzo KA), stampato come sigillo di ceralacca; tolto dal testo degli esiti (Arrampicarsi, Perdere Turgore, Schiudere le Fronde, Mettere Radici). Secromone: effetto e rimozione nuovi; Avvilito: si toglie cambiando Topic. Gemma: fasce 1–2 / 3 / 4–5 / 6–8 con Insegna sui valori alti. Tritumo: si ingaggia senza Guizzo. Radice Profonda Variante 1–5 e 6–9. Rametti Tritumi n. 2. Allineato a Forgia. |
| 2026-12-20 | Companion app | Rametti, Banchi, Scambi, Soglie, Routine, Collegamenti | Approvato dall'autore: colonna Codice in fondo ai Rametti (codici da Nespula_Codici; i Topic al plurale prendono il codice dell'Entità: Nutrici E02 …). Nuove schede Banchi, Scambi, Soglie, Routine e Collegamenti, prese dall'Ecosistema Nespula v11 (v13 non raggiungibile: da confrontare). Nespula_Codici: A15 «Bendaggio» → «Bendaggio Fibroso». |
| 2026-12-20 | Companion app | Legenda, Ambienti, Aspirazioni, Entità, Biomi, Territorio, Edifici | Nomi del 20/12: scheda Tessere → Ambienti, Zona Neutra → Zona di Sosta, Habitat → Neutra, Difficile → Impervio, Camera → Ambiente. Legenda: ogni chat può modificare il file su richiesta dell'autore. |
| 2026-12-22 | Companion app (seguito) | Abilità, Condizioni | Linguaggio dei Gesti: esiti come nell'Ecosistema (Nozioni invece di ingaggio). Sbilanciato: finisce alla fine del tuo prossimo turno. Mente Annebbiata: tolta la Prova per liberarsi. |
| 2026-12-22 | Companion app (seguito) | Condizioni · Allontanato | Effetto e rimozione come nel Manuelo v6 (decisioni del 20 e 21/12): Fuga +1 per token, un'Entità ostile ne toglie 1 a inizio turno. |
| 2026-12-23 | Set di dadi | Entità · Custode; Biomi · Colletto e Micelio; Mosse e Scambi | Testi senza sensi umani: «Polline negli Occhi» → «Nube di Polline» e altri. |
| 2026-12-28 | Set di dadi | tutte | Rigenerato da Forgia e dall'Ecosistema v18, con le decisioni dal 22 al 28 dicembre. Abilità: Clessidra, Codice, Nota, Gratis e dati della risorsa al posto di Durata, Limitazione e Prezzi. Stili dentro Abilità. Condizioni: una riga per faccia. Ambienti: Tipo e Zona Impervia. Banchi senza Impronta. Entità: Tratti ostili e tipo di danno nelle celle. Rametti anche per oggetti e risorse. Il documento è diviso in tre. |
| 2026-12-29 | Set di dadi | Abilità, Rametti, Ciclo | Una sola conseguenza per esito: colonne Conseguenza AK e Conseguenza KA al posto di Gratis. Confidenza alza la Pazienza iniziale di 2. |
| 2026-12-30 | Gioco web | Condizioni · Appiccicoso e Sopraffatto; Entità · Tritumo; Biomi · Radice Profonda e Humus; Territorio | Appiccicoso parte da 2. Sopraffatto scende di 1 a ogni turno. Il Tritumo neutrale con 3 si allontana. Entrano meno Tritumi. |
| 2026-12-31 | Gioco web | Abilità · Presenza | Con KA si sceglie tra distanza 1 e distanza 3, qualunque sia la direzione dichiarata. |
| 2026-12-31 | Gioco web | Oggetti · Bastone da Sentinella | 1 carica dà CD+ a Percorrere. Da Rigenerante a Riparabile: si ricarica con la Resina di Gemma. |
| 2026-12-31 | Gioco web | Aspirazioni · Stretto è il passaggio | Vale in tutto il Capillare: i Tritumi entrano in Zona Variante (Humus), non in Zona Impervia (Coltura). |
| 2026-12-31 | Gioco web | Rametti · Bastone da Sentinella | Nuova Conoscenza libera (1 Nozione): si ricarica con la Resina di Gemma. |
| 2027-01-02 | Gioco web | Abilità · Percorrere | Porta solo in un altro ambiente: tra le zone e negli edifici ci si sposta gratis. |
| 2027-01-02 | Gioco web | Edifici | Tolte le fasce Scambio e Donazione: si fanno in ogni turno. L'E20 porta solo un evento. |
| 2027-01-02 | Gioco web | Ciclo · Meteo | Un meteo diverso per ogni fase, da 11 a 20: Brivido, Foschia, Corrente, Condensa. |
