(function () {
  "use strict";

  const sourceBase = "https://www.iislagrange.edu.it/pvw2/app/default/tools.php?act=getFileProgettazione&anno=2026&id=";

  const courses = {
    "3a-sistemi": {
      short: "3A ELE · Sistemi",
      title: "Sistemi automatici · 3A ELE",
      description: "Percorso del secondo pentamestre: dalla catena sensore–controllore–attuatore agli automi programmabili. Studia i concetti, verifica le relazioni e documenta le prove.",
      sources: [{ id: "39546785", label: "3A ELE · Sistemi automatici" }],
      units: [
        {
          title: "03 · Sensori, attuatori e acquisizione dati",
          lessons: [
            {
              title: "La catena di misura e controllo",
              objective: "Riconoscere il ruolo di sensore, condizionamento, controllore e attuatore.",
              paragraphs: [
                "Un sistema automatico raccoglie informazioni sul processo, le confronta con una condizione richiesta e agisce sull'impianto. Il sensore trasforma una grandezza fisica in un segnale; il controllore elabora il dato e l'attuatore modifica il processo.",
                "Prima di collegare i dispositivi, definisci la grandezza da misurare, l'intervallo previsto, il tipo di uscita del sensore e i livelli ammessi dall'ingresso del controllore. Una misura leggibile non è necessariamente già compatibile con l'elettronica che la deve acquisire."
              ],
              formula: ["Misurando → sensore → condizionamento → controllore → attuatore"],
              example: "In un controllo di livello, un galleggiante o un trasduttore rileva l'altezza; il controllore decide quando avviare la pompa; il relè o il driver pilota il motore.",
              check: ["Qual è la differenza tra sensore e attuatore?", "Il sensore rileva e converte una grandezza; l'attuatore agisce sul processo."]
            },
            {
              title: "Trasduttori, scala e condizionamento",
              objective: "Interpretare la relazione tra grandezza fisica e segnale elettrico del trasduttore.",
              paragraphs: [
                "Un trasduttore è descritto dal campo di misura, dalla sensibilità, dalla linearità e dalle condizioni di alimentazione. Il segnale può richiedere amplificazione, filtraggio o adattamento prima di entrare nel controllore.",
                "Nel modello lineare y = m·x + q, x è la grandezza misurata, y l'uscita, m la sensibilità e q l'offset. La calibrazione confronta letture e riferimenti noti: uno scostamento costante suggerisce un problema di offset, mentre un errore che cresce con la misura può indicare una sensibilità non corretta."
              ],
              formula: ["y = m · x + q", "Risoluzione ADC ≈ Vref / 2ᴺ"],
              example: "Un sensore fornisce 0,5–4,5 V nell'intervallo 0–100 °C: la pendenza è (4,5 − 0,5) / 100 = 0,04 V/°C; a 2,5 V la temperatura stimata è 50 °C.",
              check: ["Che cosa rappresentano m e q nel modello lineare?", "m è la sensibilità (pendenza); q è l'offset, cioè l'uscita prevista per x = 0."]
            },
            {
              title: "Acquisire, confrontare e documentare i dati",
              objective: "Acquisire una misura, confrontarla con il riferimento e descrivere l'azione di controllo.",
              paragraphs: [
                "L'acquisizione comprende lettura del segnale, conversione analogico-digitale, associazione dell'unità di misura e registrazione del dato. Il valore digitale ha risoluzione finita: la quantizzazione introduce uno scarto che va considerato quando si confrontano sensori o strumenti.",
                "In un controllo ON–OFF il controllore confronta il valore misurato con una soglia e attiva o disattiva l'uscita. Una fascia di isteresi, quando prevista, impedisce commutazioni rapide in prossimità del limite. Ogni prova dovrebbe riportare condizioni iniziali, valore letto, soglia, stato dell'uscita e risultato osservato."
              ],
              formula: ["Risoluzione ≈ (fondo scala) / 2ᴺ", "e = valore misurato − valore di riferimento"],
              example: "Per un ADC ideale a 10 bit su 0–5 V, un gradino vale circa 5/1024 = 4,88 mV. Una variazione più piccola può non produrre un codice digitale diverso.",
              check: ["Perché si annotano insieme misura, soglia e stato dell'uscita?", "Per ricostruire la decisione del controllore e verificare se l'azione osservata è coerente con la misura."]
            }
          ]
        },
        {
          title: "04 · Automi, PLC e microcontrollori",
          lessons: [
            {
              title: "Descrivere una sequenza con stati e transizioni",
              objective: "Rappresentare un automatismo mediante stati, ingressi e condizioni di transizione.",
              paragraphs: [
                "Un automa a stati finiti descrive un processo attraverso un insieme limitato di stati e regole che stabiliscono quando passare da uno stato all'altro. Gli ingressi rappresentano sensori o comandi; le uscite attivano segnalazioni e attuatori.",
                "Il diagramma a stati rende visibili condizioni di avvio, funzionamento normale, arresto e gestione delle anomalie. Prima di programmare, verifica che ogni transizione abbia una condizione comprensibile e che sia previsto un comportamento sicuro per gli ingressi incoerenti."
              ],
              formula: ["stato successivo = f(stato attuale, ingressi)"],
              example: "In un nastro: ATTESA → AVVIO alla pressione del pulsante → MOVIMENTO finché il sensore non rileva il pezzo → ARRESTO e ritorno in ATTESA.",
              check: ["Che cosa attiva una transizione tra due stati?", "Il verificarsi della condizione prevista sugli ingressi mentre il sistema si trova nello stato di partenza."]
            },
            {
              title: "PLC e microcontrollori: ingressi e uscite",
              objective: "Distinguere i ruoli di PLC e microcontrollore e assegnare correttamente I/O e programma.",
              paragraphs: [
                "Il PLC integra alimentazione, unità di elaborazione, ingressi e uscite progettati per l'automazione industriale. Il microcontrollore integra CPU, memoria e periferiche in un circuito programmabile e richiede una scheda e interfacce adatte al compito.",
                "In entrambi i casi si identificano ingressi digitali o analogici, uscite e riferimenti elettrici. Le uscite di potenza non si pilotano direttamente da un pin logico: occorrono interfacce compatibili, protezioni e rispetto dei limiti dichiarati dal costruttore."
              ],
              formula: ["ingressi → acquisizione → logica di controllo → uscite"],
              example: "Un finecorsa entra su un ingresso digitale; il programma verifica lo stato macchina; un'uscita comanda un relè o un driver dimensionato per il carico.",
              check: ["Perché un pin del microcontrollore non va collegato direttamente a un motore?", "Il pin logico non è dimensionato per fornire la corrente del motore; serve uno stadio di pilotaggio e protezione."]
            },
            {
              title: "Programmare, collaudare e scambiare dati",
              objective: "Verificare un automatismo con prove ripetibili e documentarne il funzionamento.",
              paragraphs: [
                "Il collaudo procede per casi: funzionamento atteso, ingressi al limite, comando di arresto e comportamento in caso di sensore assente o incoerente. Si confronta l'esito con il diagramma a stati e si registrano le eventuali differenze.",
                "Quando più dispositivi scambiano informazioni, oltre alla logica locale vanno considerati formato dei dati, tempi, collegamento e protocollo. La documentazione minima comprende schema, assegnazione dei segnali, versione del programma e risultati delle prove."
              ],
              formula: ["esito prova = comportamento osservato ↔ comportamento atteso"],
              example: "Per verificare un allarme di porta, prova porta chiusa, apertura, richiusura e interruzione del sensore; annota lo stato dell'ingresso e l'uscita di segnalazione.",
              check: ["Quale prova aiuta a individuare una gestione incompleta degli errori?", "Simulare un ingresso mancante o incoerente e osservare se il sistema passa a uno stato sicuro e segnalato."]
            }
          ]
        }
      ]
    },
    "3bc-telecom": {
      short: "3B/3C INF · Telecom",
      title: "Telecomunicazioni · 3B e 3C INF",
      description: "Dispensa condivisa per i nuclei comuni del programma: segnali e misure di laboratorio, poi sistemi di comunicazione, livelli e decibel.",
      sources: [
        { id: "39547072", label: "3B INF · Telecomunicazioni" },
        { id: "39547315", label: "3C INF · Telecomunicazioni" }
      ],
      units: [
        {
          title: "03 · Segnali e misure di laboratorio",
          lessons: [
            {
              title: "Segnali analogici e digitali",
              objective: "Distinguere le rappresentazioni analogiche e digitali e leggere le grandezze di un segnale periodico.",
              paragraphs: [
                "Un segnale analogico può assumere valori continui nel proprio intervallo; un segnale digitale rappresenta informazione mediante livelli o simboli discreti. Per descrivere un segnale periodico si individuano ampiezza, valore medio, periodo, frequenza e fase.",
                "La misura dipende dalla scala e dal punto di riferimento. Prima di confrontare due forme d'onda, controlla accoppiamento, attenuazione della sonda, base dei tempi e scala verticale."
              ],
              formula: ["T = 1/f", "ω = 2πf"],
              example: "Una sinusoide di 2 kHz ha periodo T = 1/2000 s = 0,5 ms.",
              check: ["Quanto vale il periodo di un segnale a 500 Hz?", "T = 1/500 s = 2 ms."]
            },
            {
              title: "Oscilloscopio: ampiezza, periodo e fase",
              objective: "Ricavare parametri del segnale dalle divisioni visualizzate sullo schermo.",
              paragraphs: [
                "Il generatore fornisce il segnale di prova; l'oscilloscopio mostra la tensione in funzione del tempo. L'ampiezza si ricava moltiplicando le divisioni verticali per la scala V/div, mentre il periodo si ottiene dalle divisioni orizzontali per s/div.",
                "Con due canali si osserva lo sfasamento. Se i segnali hanno lo stesso periodo, lo spostamento temporale Δt corrisponde a una frazione del ciclo; occorre specificare quale traccia anticipa e quale ritarda."
              ],
              formula: ["Vpp = nᵥ · (V/div)", "T = nₜ · (s/div)", "φ = 360° · Δt/T"],
              example: "Quattro divisioni a 0,25 ms/div danno T = 1 ms e f = 1 kHz. Un ritardo di 0,25 ms vale un quarto del periodo, cioè 90°.",
              check: ["Una traccia ritarda di 1 divisione su 5 divisioni per periodo: qual è il ritardo angolare?", "360° · 1/5 = 72°."]
            },
            {
              title: "Misurare e documentare in laboratorio",
              objective: "Scegliere lo strumento adatto e rendere ripetibile una misura.",
              paragraphs: [
                "Il multimetro misura grandezze elettriche secondo la funzione selezionata; il generatore imposta forma d'onda, frequenza e ampiezza; l'oscilloscopio consente di osservare andamento temporale e fase. Multisim permette di confrontare il circuito simulato con il montaggio reale.",
                "Una relazione chiara riporta schema, strumenti, portate, impostazioni, unità, letture e condizioni della prova. Distingui sempre il dato letto, il valore calcolato e l'eventuale valore ideale atteso."
              ],
              formula: ["f = 1/T", "scarto relativo (%) = |misura − riferimento| / |riferimento| · 100"],
              example: "Se la misura è 9,6 V e il riferimento è 10 V, lo scarto relativo è 4%. Riporta anche come è stata eseguita la misura.",
              check: ["Perché una misura senza unità o scala è difficile da verificare?", "Non permette di ricostruire la grandezza misurata né di confrontarla correttamente con altri risultati."]
            }
          ]
        },
        {
          title: "04 · Sistemi di comunicazione",
          lessons: [
            {
              title: "Dalla sorgente alla destinazione",
              objective: "Riconoscere i blocchi funzionali di un collegamento di comunicazione.",
              paragraphs: [
                "Un sistema di comunicazione trasferisce un'informazione dalla sorgente alla destinazione. In forma essenziale comprende trasmettitore, mezzo trasmissivo o canale e ricevitore; codifica, modulazione, amplificazione e filtraggio dipendono dalla tecnologia.",
                "Ogni blocco modifica il segnale. Per analizzare il collegamento, indica dove nasce l'informazione, come viene adattata al canale e quale grandezza si osserva all'uscita."
              ],
              formula: ["informazione → trasmettitore → canale → ricevitore → destinazione"],
              example: "In una comunicazione vocale, il microfono converte la voce in un segnale elettrico; la rete lo trasporta; il terminale ricevente lo converte nuovamente in suono.",
              check: ["Qual è il ruolo del canale?", "Trasportare il segnale tra trasmettitore e ricevitore, introducendo attenuazione e possibili disturbi."]
            },
            {
              title: "Guadagno, attenuazione e decibel",
              objective: "Calcolare rapporti semplici in decibel e interpretarne il segno.",
              paragraphs: [
                "Il decibel esprime un rapporto logaritmico. Per le potenze si usa 10 log₁₀ del rapporto; per le tensioni si usa 20 log₁₀ quando le impedenze di ingresso e uscita sono uguali. Un guadagno positivo indica un livello maggiore in uscita; un'attenuazione corrisponde a una perdita.",
                "dBm è un livello assoluto riferito a 1 mW, mentre dB esprime un rapporto. In una catena, i guadagni e le perdite in dB si sommano se i riferimenti e i punti di misura sono coerenti."
              ],
              formula: ["Gₚ(dB) = 10 log₁₀(P₂/P₁)", "Gᵥ(dB) = 20 log₁₀(V₂/V₁)", "P(dBm) = 10 log₁₀(P/1 mW)"],
              example: "Un'attenuazione di 6 dB lascia circa un quarto della potenza: 10^(−6/10) ≈ 0,25.",
              check: ["Una potenza si dimezza: il rapporto in dB è positivo o negativo?", "Negativo: 10 log₁₀(0,5) ≈ −3,01 dB."]
            },
            {
              title: "Adattamento e reti di trasmissione",
              objective: "Collegare livelli, impedenze e tipo di rete alla qualità del trasferimento.",
              paragraphs: [
                "L'adattamento energetico riduce le riflessioni e favorisce il trasferimento del segnale quando la linea e il carico sono trattati secondo le condizioni previste dal sistema. Un collegamento va verificato alle interfacce, non soltanto osservando il valore nominale della sorgente.",
                "Le reti analogiche e digitali differiscono per rappresentazione, apparati e modalità di trattamento dell'informazione. In entrambi i casi si controllano livelli, banda, rumore, attenuazioni e requisiti dell'interfaccia."
              ],
              formula: ["bilancio in dB = livello trasmesso + guadagni − perdite"],
              example: "Con livello di partenza 0 dBm, un amplificatore da +12 dB e una tratta da −8 dB, il livello ideale al ricevitore è +4 dBm.",
              check: ["Che cosa bisogna verificare prima di sommare livelli espressi in dB?", "Che siano riferiti alla stessa grandezza e che le convenzioni e i punti della catena siano definiti."]
            }
          ]
        }
      ]
    },
    "4b-telecom": {
      short: "4B INF · Telecom",
      title: "Telecomunicazioni · 4B INF",
      description: "Percorso del secondo pentamestre su onde radio e antenne, compatibilità elettromagnetica, modulazioni, digitalizzazione e telefonia.",
      sources: [{ id: "39547599", label: "4B INF · Telecomunicazioni" }],
      units: [
        {
          title: "03 · Onde radio, antenne e compatibilità elettromagnetica",
          lessons: [
            {
              title: "Propagazione delle onde radio",
              objective: "Collegare frequenza, lunghezza d'onda e condizioni di propagazione.",
              paragraphs: [
                "Un'onda elettromagnetica trasporta energia e informazione. In spazio libero, frequenza e lunghezza d'onda sono legate dalla velocità di propagazione; ostacoli, riflessioni, assorbimento e geometria del collegamento modificano il campo ricevuto.",
                "La classificazione delle radioonde aiuta a confrontare copertura e applicazioni. Le prestazioni effettive dipendono anche da antenna, potenza, distanza, ambiente e sensibilità del ricevitore."
              ],
              formula: ["λ = c/f", "c ≈ 3 · 10⁸ m/s"],
              example: "A 100 MHz, λ ≈ 3 m. Un'antenna a mezza onda ideale avrebbe una dimensione caratteristica dell'ordine di 1,5 m.",
              check: ["Se la frequenza aumenta, che cosa accade alla lunghezza d'onda?", "Diminuisce: sono inversamente proporzionali nel mezzo considerato."]
            },
            {
              title: "Antenne e bilancio di collegamento",
              objective: "Individuare trasmettitore, antenne, canale e ricevitore in un collegamento radio.",
              paragraphs: [
                "L'antenna trasmittente converte un segnale elettrico in un campo elettromagnetico; quella ricevente compie la conversione inversa. Direttività, polarizzazione, orientamento e banda utile sono aspetti da considerare nel progetto.",
                "Un bilancio radio somma potenza trasmessa e guadagni, sottraendo attenuazioni e perdite. È una stima: non sostituisce la misura e va applicata con unità e condizioni dichiarate."
              ],
              formula: ["Pᵣ(dBm) = Pₜ + Gₜ + Gᵣ − Lₚ − Lₐ", "Lfs(dB) = 32,44 + 20 log₁₀(fMHz) + 20 log₁₀(dkm)"],
              example: "Aumentare la distanza di dieci volte aggiunge 20 dB di perdita di spazio libero, a frequenza invariata.",
              check: ["Quali termini del bilancio possono aumentare il livello ricevuto?", "La potenza trasmessa e i guadagni delle antenne, a parità degli altri termini."]
            },
            {
              title: "Interferenze e compatibilità elettromagnetica",
              objective: "Riconoscere sorgente, percorso di accoppiamento e dispositivo disturbato.",
              paragraphs: [
                "Un disturbo elettromagnetico richiede una sorgente, un percorso di accoppiamento e un apparato suscettibile. Il percorso può essere condotto dai cavi o irradiato nello spazio; cablaggio, schermatura, messa a terra e filtraggio sono misure da valutare nel contesto.",
                "La compatibilità elettromagnetica riguarda sia le emissioni sia l'immunità. Il rispetto delle prescrizioni di sicurezza e dei limiti di esposizione va verificato usando le fonti e le procedure applicabili, non dedotto da una sola misura improvvisata."
              ],
              formula: ["sorgente → percorso di accoppiamento → vittima"],
              example: "Se un motore genera disturbi che entrano nei cavi di un sensore, separare i percorsi, usare cablaggio appropriato e verificare filtri e collegamenti può ridurre l'accoppiamento.",
              check: ["Perché schermare la sola apparecchiatura disturbata può non bastare?", "Il disturbo può entrare da cavi o interfacce: occorre identificare e intervenire anche sul percorso."]
            }
          ]
        },
        {
          title: "04 · Modulazione e telefonia",
          lessons: [
            {
              title: "Portante e modulazioni AM/FM",
              objective: "Distinguere il ruolo della portante e confrontare modulazione di ampiezza e di frequenza.",
              paragraphs: [
                "La modulazione adatta un'informazione a un canale variando un parametro della portante. In AM varia l'ampiezza; in FM varia la frequenza istantanea. La demodulazione ricostruisce il segnale informativo nel ricevitore.",
                "La scelta della modulazione influenza banda occupata, sensibilità al rumore e complessità dei circuiti. I modelli ideali descrivono il principio, ma non includono automaticamente limiti e distorsioni degli apparati reali."
              ],
              formula: ["sAM(t) = Ac [1 + m cos(2πfmt)] cos(2πfct)", "m = Am/Ac"],
              example: "Con indice AM m = 0,4, la variazione relativa dell'inviluppo è del 40% rispetto al livello della portante nel modello semplificato.",
              check: ["Quale parametro della portante varia in AM e quale in FM?", "In AM varia l'ampiezza; in FM varia la frequenza istantanea."]
            },
            {
              title: "Campionamento, quantizzazione e codifica",
              objective: "Descrivere le fasi principali della conversione da un segnale analogico a dati digitali.",
              paragraphs: [
                "La conversione analogico-digitale campiona il segnale nel tempo, quantizza i valori su livelli discreti e assegna una codifica binaria. La frequenza di campionamento deve essere scelta rispetto alla massima frequenza del segnale utile e all'eventuale filtraggio anti-alias.",
                "Aumentare il numero di bit aumenta i livelli di quantizzazione e il flusso di dati. La multiplazione temporale assegna intervalli distinti a più flussi sullo stesso canale."
              ],
              formula: ["fs ≥ 2 · fmax", "bit rate PCM = fs · Nbit · Ncanali"],
              example: "Un canale campionato a 8 kHz e codificato con 8 bit produce 64 kbit/s prima di aggiungere eventuali informazioni di servizio.",
              check: ["Che cosa succede se si campiona sotto il limite richiesto dal contenuto in frequenza?", "Le componenti possono sovrapporsi nello spettro (aliasing), rendendo errata la ricostruzione."]
            },
            {
              title: "Telefonia e multiplazione",
              objective: "Mettere in relazione rete telefonica, conversione del segnale e condivisione del canale.",
              paragraphs: [
                "La rete telefonica collega terminali e centrali attraverso apparati e mezzi trasmissivi. PSTN identifica la rete telefonica pubblica tradizionale; ISDN ha introdotto servizi digitali integrati. Il percorso concreto del segnale dipende dalla rete e dall'interfaccia usata.",
                "Nella multiplazione temporale i flussi condividono una trama in intervalli assegnati. Campionamento, codifica, sincronizzazione e commutazione devono essere coerenti da trasmettitore a ricevitore."
              ],
              formula: ["canale condiviso = trama + intervalli temporali + sincronizzazione"],
              example: "In una trama TDM, ciascun flusso trasmette nel proprio slot; il ricevitore usa la sincronizzazione per ricostruire l'ordine corretto.",
              check: ["A che cosa serve la sincronizzazione in una trama TDM?", "A identificare correttamente gli intervalli e associare ogni campione al flusso corrispondente."]
            }
          ]
        }
      ]
    },
    "4a-tps": {
      short: "4A ELE · TPS",
      title: "Tecnologie e progettazione · 4A ELE",
      description: "Percorso del secondo pentamestre: controllo con sensori e dispositivi programmabili, misure, collaudo, sicurezza e documentazione del progetto.",
      sources: [{ id: "39547501", label: "4A ELE · Tecnologie e progettazione" }],
      units: [
        {
          title: "03 · Sensori e controllo programmabile",
          lessons: [
            {
              title: "Controllo ON–OFF e soglie",
              objective: "Descrivere un controllo a due stati e prevedere il comportamento al variare della misura.",
              paragraphs: [
                "Il controllo ON–OFF confronta la misura con una soglia e porta l'uscita in uno di due stati. È semplice da realizzare, ma una misura rumorosa vicino alla soglia può causare commutazioni frequenti.",
                "Una banda di isteresi usa due soglie: una per l'attivazione e una per la disattivazione. Tra le soglie il controllore conserva lo stato precedente, rendendo il comportamento meno sensibile alle piccole oscillazioni."
              ],
              formula: ["u = 1 se x ≤ xlow; u = 0 se x ≥ xhigh", "xlow < x < xhigh → conserva lo stato"],
              example: "Per un controllo termico, il riscaldamento può attivarsi sotto 18 °C e disattivarsi sopra 20 °C; tra 18 e 20 °C rimane nello stato precedente.",
              check: ["Perché si scelgono due soglie invece di una sola?", "Per creare isteresi e ridurre commutazioni ripetute dovute a piccole variazioni della misura."]
            },
            {
              title: "Sensori, trasduttori e attuatori",
              objective: "Selezionare sensore e attuatore in base al processo e ai segnali disponibili.",
              paragraphs: [
                "La scelta del sensore dipende da grandezza, campo, precisione, ambiente e interfaccia. Il trasduttore converte una grandezza in un segnale utilizzabile; l'attuatore converte un comando in un'azione, per esempio movimento, calore o luce.",
                "Controlla alimentazione, polarità, livelli elettrici e corrente richiesta. Se il controllore non può pilotare direttamente il carico, inserisci lo stadio di interfaccia previsto e verifica le protezioni."
              ],
              formula: ["grandezza fisica → sensore → ingresso controllore", "uscita controllore → interfaccia → attuatore"],
              example: "Un sensore di presenza fornisce un ingresso digitale; un'uscita comanda una lampada tramite un dispositivo di potenza dimensionato per il carico.",
              check: ["Quali dati servono prima di collegare un trasduttore?", "Campo e tipo di uscita, alimentazione, polarità, livelli, precisione richiesta e condizioni ambientali."]
            },
            {
              title: "Controllore programmabile e collaudo",
              objective: "Assegnare gli ingressi e le uscite e verificare una sequenza di controllo.",
              paragraphs: [
                "PLC e microcontrollori eseguono una logica definita dal programma; differiscono per architettura, interfacce e contesto d'impiego. La logica può essere descritta con una tabella di verità, uno schema a blocchi o una sequenza di stati.",
                "Prima del collegamento al carico verifica il programma con ingressi noti o simulati. Esegui poi prove nominali e prove di anomalia; registra quale ingresso è stato applicato, lo stato atteso e quello osservato."
              ],
              formula: ["ingresso + stato → decisione → uscita"],
              example: "Con sensore attivo e sistema abilitato l'uscita può avviare l'attuatore; se interviene l'arresto di emergenza, la logica deve portare l'impianto nello stato sicuro previsto dal progetto.",
              check: ["Perché si prova prima la logica e poi l'attuatore?", "Per individuare errori di assegnazione o sequenza senza esporre subito il carico e l'impianto a un comando inatteso."]
            }
          ]
        },
        {
          title: "04 · Misura, collaudo e sicurezza",
          lessons: [
            {
              title: "Strumenti, portate e unità",
              objective: "Scegliere funzione e portata dello strumento prima di effettuare una misura.",
              paragraphs: [
                "La misura è attendibile solo se strumento, collegamento, funzione e portata sono adatti alla grandezza. Un multimetro va collegato in modo diverso per tensione e corrente; in particolare, la misura di corrente richiede l'inserimento corretto nel circuito.",
                "Leggi unità e fondo scala, controlla lo stato dello strumento e confronta il risultato con l'ordine di grandezza atteso. Il manuale dello strumento specifica limiti, categorie e condizioni d'uso."
              ],
              formula: ["valore letto = indicazione dello strumento × scala selezionata"],
              example: "Una lettura di 2,4 su una scala in volt corrisponde a 2,4 V; la stessa cifra su una scala diversa non rappresenta la medesima grandezza o unità.",
              check: ["Che cosa va verificato prima di misurare una corrente?", "Funzione e morsetti corretti, portata iniziale sicura, collegamento in serie e limiti dello strumento."]
            },
            {
              title: "Errori, incertezza e propagazione",
              objective: "Distinguere lo scarto dalla misura e stimare l'effetto degli errori sui risultati calcolati.",
              paragraphs: [
                "L'errore assoluto confronta misura e riferimento; quello relativo rapporta lo scarto al valore di riferimento. La risoluzione dello strumento, la precisione dichiarata, il metodo e le condizioni di misura contribuiscono all'incertezza.",
                "Quando si calcolano grandezze da più misure, le incertezze si propagano secondo la relazione usata. In laboratorio occorre dichiarare il metodo adottato e non presentare cifre più precise di quelle supportate dai dati."
              ],
              formula: ["errore assoluto = |xmisurato − xrif|", "errore relativo (%) = errore assoluto / |xrif| · 100"],
              example: "Per 9,8 V rispetto a un riferimento di 10,0 V, lo scarto assoluto è 0,2 V e quello relativo è 2%.",
              check: ["Quale informazione aggiunge l'errore relativo rispetto a quello assoluto?", "Rapporta lo scarto alla scala del valore di riferimento e consente confronti tra grandezze di ordine diverso."]
            },
            {
              title: "Rischio elettrico e documentazione",
              objective: "Pianificare un collaudo sicuro e registrare le evidenze del progetto.",
              paragraphs: [
                "La sicurezza viene prima del collaudo: identifica pericoli e condizioni di rischio, usa le protezioni previste, verifica lo stato dei cavi e non modifica collegamenti sotto tensione. Attieniti alle istruzioni del laboratorio e alle indicazioni del docente.",
                "Una documentazione utile contiene schema aggiornato, componenti, strumenti e impostazioni, sequenza di prova, risultati e anomalie. La tracciabilità permette di ripetere il test e di motivare le modifiche al progetto."
              ],
              formula: ["collaudo: preparazione sicura → prova controllata → misura → registrazione"],
              example: "Prima di alimentare un prototipo, controlla schema e polarità, verifica l'assenza di cortocircuiti e concorda con il docente la procedura di alimentazione e arresto.",
              check: ["Che cosa rende ripetibile una prova di collaudo?", "Procedura, condizioni iniziali, strumenti e impostazioni, misure con unità ed esito documentati."]
            }
          ]
        }
      ]
    }
  };

  const pageLinks = [
    ["3a-sistemi", "pentamestre-3a-sistemi.html"],
    ["3bc-telecom", "pentamestre-3b-3c-telecom.html"],
    ["4b-telecom", "pentamestre-4b-telecom.html"],
    ["4a-tps", "pentamestre-4a-tps.html"]
  ];

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderLesson(lesson, index, unitIndex) {
    const id = `uda-${unitIndex + 3}-lezione-${index + 1}`;
    const article = element("article", "lesson-article");
    article.id = id;

    const heading = element("h3", "", lesson.title);
    article.appendChild(heading);

    const objective = element("div", "lesson-objective");
    objective.appendChild(element("strong", "", "Obiettivo di apprendimento"));
    objective.appendChild(element("p", "", lesson.objective));
    article.appendChild(objective);

    lesson.paragraphs.forEach((text) => article.appendChild(element("p", "", text)));

    if (lesson.formula && lesson.formula.length) {
      const figure = element("figure", "book-equation");
      figure.appendChild(element("figcaption", "", "Relazioni e schema di riferimento"));
      lesson.formula.forEach((text) => figure.appendChild(element("code", "", text)));
      article.appendChild(figure);
    }

    const example = element("div", "book-example");
    example.appendChild(element("strong", "", "Applicazione"));
    example.appendChild(element("p", "", lesson.example));
    article.appendChild(example);

    const check = element("details", "book-check");
    check.appendChild(element("summary", "", lesson.check[0]));
    check.appendChild(element("p", "", lesson.check[1]));
    article.appendChild(check);
    return { id, article };
  }

  function render() {
    const courseId = document.body.dataset.course;
    const course = courses[courseId];
    const error = document.getElementById("manual-error");

    if (!course) {
      error.hidden = false;
      error.textContent = "Il percorso richiesto non è disponibile. Torna all'indice e scegli una classe.";
      return;
    }

    document.title = `FMOREA · ${course.title} · Secondo pentamestre`;
    document.getElementById("manual-title").textContent = course.title;
    document.getElementById("manual-description").textContent = course.description;

    const courseNav = document.getElementById("manual-courses");
    pageLinks.forEach(([id, href]) => {
      const item = element("a", "", courses[id].short);
      item.href = href;
      if (id === courseId) item.setAttribute("aria-current", "page");
      courseNav.appendChild(item);
    });

    const toc = document.getElementById("lesson-toc");
    const content = document.getElementById("lesson-content");
    let lessonNumber = 0;
    let renderedLessons = 0;

    course.units.forEach((unit, unitIndex) => {
      const group = element("section", "toc-group");
      group.appendChild(element("h2", "", unit.title));
      const chapterHeading = element("h2", "lesson-chapter", unit.title);
      content.appendChild(chapterHeading);

      unit.lessons.forEach((lesson, lessonIndex) => {
        lessonNumber += 1;
        const rendered = renderLesson(lesson, lessonIndex, unitIndex);
        const link = element("a", "");
        link.href = `#${rendered.id}`;
        const number = element("span", "", String(lessonNumber).padStart(2, "0"));
        link.append(number, document.createTextNode(lesson.title));
        link.dataset.search = `${lesson.title} ${lesson.objective} ${lesson.paragraphs.join(" ")}`.toLocaleLowerCase("it");
        group.appendChild(link);
        content.appendChild(rendered.article);
        renderedLessons += 1;
      });

      toc.appendChild(group);
    });

    document.getElementById("manual-count").textContent = `${renderedLessons} lezioni · 2 unità di apprendimento`;

    const source = document.getElementById("manual-source");
    source.appendChild(document.createTextNode("Rielaborazione didattica delle unità 3 e 4, sulla base dei documenti di programmazione 2026/27: "));
    course.sources.forEach((item, index) => {
      if (index) source.appendChild(document.createTextNode(" · "));
      const link = element("a", "", item.label);
      link.href = `${sourceBase}${item.id}`;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      source.appendChild(link);
    });
    source.appendChild(document.createTextNode(". I contenuti sono organizzati per lo studio e non sostituiscono le indicazioni del docente."));

    const search = document.getElementById("manual-search");
    const clear = document.getElementById("manual-clear");
    const links = Array.from(toc.querySelectorAll("a"));
    const articles = Array.from(content.querySelectorAll(".lesson-article"));

    function filterLessons() {
      const query = search.value.trim().toLocaleLowerCase("it");
      let visible = 0;

      links.forEach((link, index) => {
        const matches = !query || link.dataset.search.includes(query);
        link.hidden = !matches;
        articles[index].hidden = !matches;
        if (matches) visible += 1;
      });

      toc.querySelectorAll(".toc-group").forEach((group) => {
        group.hidden = !Array.from(group.querySelectorAll("a")).some((link) => !link.hidden);
      });
      document.getElementById("manual-count").textContent = query
        ? `${visible} lezioni trovate`
        : `${renderedLessons} lezioni · 2 unità di apprendimento`;
    }

    search.addEventListener("input", filterLessons);
    clear.addEventListener("click", () => {
      search.value = "";
      filterLessons();
      search.focus();
    });

    const printButton = document.getElementById("manual-print");
    printButton.addEventListener("click", () => window.print());

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((link) => {
            if (link.hash === `#${entry.target.id}`) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
          });
        });
      }, { rootMargin: "-12% 0px -72% 0px" });
      articles.forEach((article) => observer.observe(article));
    }
  }

  document.addEventListener("DOMContentLoaded", render);
})();
