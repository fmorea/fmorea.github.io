(function () {
  "use strict";

  const sourceBase = "https://www.iislagrange.edu.it/pvw2/app/default/tools.php?act=getFileProgettazione&anno=2026&id=";

  const courses = {
    "3a-sistemi": {
      short: "3A ELE · Sistemi",
      title: "Sistemi automatici · 3A ELE",
      description: "Dispensa estesa sulle quattro unità del secondo pentamestre: modelli e risposta dei sistemi, schemi a blocchi e retroazione, sensori e acquisizione, automi e controllori programmabili. Ogni lezione presenta obiettivi, spiegazione, relazioni, applicazione e richiamo attivo.",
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
      description: "Dispensa estesa sulle quattro unità del programma: reti elettriche lineari, logica digitale combinatoria e sequenziale, segnali e misure, sistemi di comunicazione e bilanci in decibel.",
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
      description: "Dispensa estesa sulle quattro unità del secondo pentamestre: segnali ed elettronica analogica, linee metalliche e fibra ottica, onde radio e compatibilità elettromagnetica, modulazione e telefonia.",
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
      description: "Dispensa estesa sulle quattro unità del secondo pentamestre: componenti e schemi, segnali e circuiti logici, sensori e controllo programmabile, misure, collaudo, sicurezza e documentazione.",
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

  const supplementalUnits = {
    "3a-sistemi": [
      {
        title: "01 · Segnali, modelli e risposta dei sistemi",
        lessons: [
          {
            title: "Segnali nel tempo: classificare prima di calcolare",
            objective: "Descrivere un segnale mediante variabile indipendente, ampiezza, andamento e periodicità.",
            paragraphs: [
              "Un segnale è una grandezza che varia e porta informazioni sullo stato o sull'ingresso di un sistema. Può essere continuo nel tempo oppure discreto, periodico oppure aperiodico, analogico oppure digitale. Queste coppie descrivono proprietà diverse: un segnale digitale può essere definito in istanti discreti e assumere livelli finiti, mentre un segnale analogico può variare con continuità. Non basta quindi dire che un segnale è «continuo» per sapere se è analogico.",
              "Per leggere un grafico identifica prima gli assi e le unità, poi i valori notevoli, gli intervalli e le eventuali ripetizioni. Un gradino cambia bruscamente valore e modella un comando applicato; un impulso è breve rispetto alla scala temporale e permette di studiare la risposta dinamica. La scelta del segnale di prova dipende dalla domanda: osservare una risposta al gradino non equivale a descrivere il comportamento a tutte le frequenze."
            ],
            formula: ["segnale periodico: x(t + T) = x(t)", "f = 1/T", "ω = 2πf"],
            example: "Se un sensore oscilla tra 1 V e 3 V ogni 4 ms, il periodo è 4 ms, la frequenza è 250 Hz e l'ampiezza picco-picco è 2 V.",
            check: ["Analogico e continuo nel tempo sono sinonimi?", "No: analogico descrive i valori, continuo descrive la variabile temporale; sono proprietà correlate ma distinte."]
          },
          {
            title: "Dallo schema fisico al modello a blocchi",
            objective: "Individuare ingresso, uscita, sottosistemi e variabili in un modello funzionale.",
            paragraphs: [
              "Un modello a blocchi riduce un impianto ai rapporti funzionali tra segnali. L'ingresso è la variabile applicata o il riferimento, l'uscita è la grandezza di interesse; blocchi intermedi rappresentano componenti o sottosistemi. Le frecce indicano il verso del trasferimento dell'informazione e non necessariamente il flusso di energia.",
              "Il modello è utile solo se dichiara che cosa trascura. Un serbatoio può essere studiato come relazione tra portata in ingresso e livello; se interessano temperatura, perdite o ritardi, il modello va ampliato. Prima di scrivere equazioni, assegna nomi e unità ai segnali e separa ingressi desiderati, disturbi e grandezze misurate."
            ],
            formula: ["ingresso x(t) → [ sistema ] → uscita y(t)", "modello: y(t) = F{x(t)}"],
            example: "In un ventilatore automatico, il riferimento è la temperatura desiderata, il sensore fornisce la temperatura rilevata, il controllore calcola il comando e il motore varia la ventilazione.",
            check: ["Perché un modello deve dichiarare le grandezze incluse e quelle trascurate?", "Perché la validità delle previsioni dipende dalle ipotesi e dallo scopo per cui il modello è stato costruito."]
          },
          {
            title: "Funzione di trasferimento: ingresso e uscita in Laplace",
            objective: "Interpretare la funzione di trasferimento di un sistema lineare stazionario in condizioni iniziali nulle.",
            paragraphs: [
              "Per un sistema lineare e stazionario, la funzione di trasferimento è il rapporto tra trasformata di Laplace dell'uscita e dell'ingresso, assumendo nulle le condizioni iniziali. Essa descrive la dinamica del sistema senza ripetere ogni volta la forma dell'ingresso. Numeratore e denominatore contengono i parametri che determinano guadagno, poli e zeri; l'ordine del denominatore è legato all'ordine del modello.",
              "La funzione non è una formula da applicare senza controlli: occorre verificare linearità, stazionarietà e condizioni iniziali. Se il sistema satura o i parametri cambiano nel tempo, il modello lineare può descriverlo solo localmente. Le unità del guadagno dipendono dalle unità di ingresso e uscita."
            ],
            formula: ["H(s) = Y(s)/X(s)  (condizioni iniziali nulle)", "Y(s) = H(s) · X(s)"],
            example: "Per un amplificatore ideale con guadagno costante K, H(s)=K: un ingresso raddoppiato produce un'uscita raddoppiata nel campo lineare.",
            check: ["Quale ipotesi si usa nel definire H(s) come rapporto tra trasformate?", "Le condizioni iniziali sono nulle; il modello considerato è lineare e stazionario."]
          },
          {
            title: "Risposta al gradino: leggere rapidità e regime",
            objective: "Descrivere qualitativamente la risposta transitoria e il valore di regime di un sistema semplice.",
            paragraphs: [
              "Applicando un gradino unitario si osserva come il sistema passa dal valore iniziale a quello finale. Una risposta può essere lenta, rapida, oscillante o instabile; si distinguono il transitorio e il regime. Tempo di salita, sovraelongazione e tempo di assestamento sono indici diversi e vanno letti secondo la convenzione adottata.",
              "Per un sistema del primo ordine la risposta esponenziale è governata dalla costante di tempo: dopo una costante di tempo il sistema ha percorso circa il 63% della variazione totale. L'ampiezza del gradino cambia i valori, ma in un sistema lineare non cambia la forma normalizzata della risposta. Un andamento misurato molto diverso da quello previsto può rivelare saturazione, ritardi o parametri errati."
            ],
            formula: ["H(s) = K/(τs + 1)", "y(t) = K[1 − e^(−t/τ)] per gradino unitario"],
            example: "Con τ = 2 s e valore finale 10 unità, dopo 2 s la risposta è circa 6,3 unità; non ha ancora raggiunto il regime.",
            check: ["Che cosa indica la costante di tempo τ nel modello del primo ordine?", "La rapidità caratteristica del transitorio; a t=τ la risposta ha raggiunto circa il 63% del valore finale."]
          }
        ]
      },
      {
        title: "02 · Schemi a blocchi e retroazione",
        lessons: [
          {
            title: "Blocchi in serie e in parallelo",
            objective: "Ridurre collegamenti elementari mantenendo esplicite le relazioni tra segnali.",
            paragraphs: [
              "Due blocchi in serie trasferiscono il segnale uno dopo l'altro: l'uscita del primo diventa l'ingresso del secondo. Il blocco equivalente ha funzione di trasferimento pari al prodotto. In parallelo, invece, i blocchi ricevono lo stesso ingresso e i contributi si sommano o si sottraggono secondo il nodo sommatore.",
              "La riduzione algebrica è lecita solo se si rispettano i punti di prelievo e somma. Spostare un nodo attraverso un blocco può cambiare il valore del segnale e richiede una trasformazione equivalente. Segna sempre la convenzione del nodo sommatore: il segno meno è ciò che distingue la sottrazione di feedback dalla somma."
            ],
            formula: ["serie: H_eq(s) = H₁(s) · H₂(s)", "parallelo: H_eq(s) = H₁(s) ± H₂(s)"],
            example: "Un sensore con guadagno 0,2 V/°C seguito da un amplificatore di guadagno 5 produce un guadagno complessivo di 1 V/°C.",
            check: ["Qual è il guadagno equivalente di due blocchi in serie?", "Il prodotto delle loro funzioni di trasferimento, se il collegamento è diretto e non altera il carico."]
          },
          {
            title: "Anello aperto e anello chiuso",
            objective: "Distinguere un comando senza misura di ritorno da un sistema che confronta uscita e riferimento.",
            paragraphs: [
              "In anello aperto il controllore applica un comando senza usare la misura dell'uscita per correggerlo. È semplice, ma disturbi e variazioni del processo non vengono compensati automaticamente. In anello chiuso una parte dell'uscita viene misurata e riportata al confronto con il riferimento.",
              "Il comparatore calcola l'errore tra riferimento e segnale di retroazione; il controllore usa l'errore per determinare l'azione. La retroazione può essere negativa o positiva in base ai segni del modello. Non si conclude che ogni retroazione migliori sempre il sistema: occorre controllare stabilità, sensore, guadagno e ritardi."
            ],
            formula: ["e(t) = r(t) − y_m(t)", "anello aperto: r → controllore → processo", "anello chiuso: r − misura → controllore → processo"],
            example: "Un tostapane a tempo è approssimativamente ad anello aperto; un forno che misura la temperatura e riattiva la resistenza quando serve usa retroazione.",
            check: ["Che informazione rende possibile la correzione in anello chiuso?", "La misura dell'uscita, confrontata con il riferimento per calcolare l'errore."]
          },
          {
            title: "Funzione di trasferimento con retroazione",
            objective: "Calcolare la funzione equivalente di un anello di retroazione negativa semplice.",
            paragraphs: [
              "In un anello standard il blocco diretto G(s) riceve l'errore; il blocco H(s) misura o riporta l'uscita al nodo di confronto. Risolvendo le relazioni tra segnali si ottiene la funzione chiusa: il numeratore dipende dal percorso diretto e il denominatore contiene il prodotto d'anello. Se H(s)=1 la retroazione è unitaria.",
              "La relazione mostra una competizione tra guadagno diretto e retroazione. Per guadagno d'anello elevato e ipotesi adatte, l'uscita può dipendere meno da variazioni del processo; tuttavia ritardi e poli possono ridurre il margine di stabilità. Il solo denominatore non basta a descrivere la qualità: si studiano anche risposta e margini."
            ],
            formula: ["T(s) = Y(s)/R(s) = G(s) / [1 + G(s)H(s)]"],
            example: "Con G=10 e retroazione unitaria, il guadagno statico chiuso è 10/11 ≈ 0,91, mentre l'anello aperto avrebbe guadagno 10.",
            check: ["Qual è il denominatore della funzione chiusa per feedback negativo?", "1 + G(s)H(s), per la convenzione standard del nodo sommatore."]
          },
          {
            title: "Risposta in frequenza, diagrammi e stabilità",
            objective: "Collegare la risposta sinusoidale al comportamento del sistema e alla stabilità.",
            paragraphs: [
              "La risposta in frequenza si studia applicando sinusoidi a frequenze diverse e osservando rapporto tra ampiezze e sfasamento tra ingresso e uscita. Il diagramma di Bode rappresenta modulo e fase rispetto alla frequenza logaritmica; il diagramma polare riporta il numero complesso G(jω) al variare di ω. Sono rappresentazioni diverse dello stesso comportamento sinusoidale.",
              "La stabilità descrive se le risposte naturali restano limitate e si esauriscono dopo una perturbazione, secondo il modello considerato. Per sistemi a retroazione la stabilità dipende dal percorso d'anello e dai ritardi; un guadagno troppo alto può causare oscillazioni. Nei casi introduttivi si leggono i diagrammi e si ragiona qualitativamente, senza dedurre margini numerici che non siano stati calcolati."
            ],
            formula: ["s = jω", "Bode: 20 log₁₀|G(jω)| e ∠G(jω)"],
            example: "Se l'ampiezza d'uscita diminuisce all'aumentare della frequenza, il sistema attenua le variazioni rapide e si comporta da passa-basso nel campo osservato.",
            check: ["Che cosa mostrano separatamente i due grafici di Bode?", "Il modulo del guadagno e la fase in funzione della frequenza."]
          }
        ]
      }
    ],
    "3bc-telecom": [
      {
        title: "01 · Grandezze elettriche e reti lineari",
        lessons: [
          {
            title: "Tensione, corrente, potenza e convenzioni",
            objective: "Associare grandezze, unità di misura e verso di riferimento nei circuiti.",
            paragraphs: [
              "La carica elettrica si misura in coulomb; la corrente è la variazione di carica nel tempo, la tensione è una differenza di potenziale e la potenza descrive il trasferimento di energia per unità di tempo. Nei circuiti si assegnano versi di riferimento prima di calcolare: un risultato negativo indica che il verso reale è opposto a quello scelto, non che il calcolo sia necessariamente sbagliato.",
              "Un bipolo ha due morsetti; un quadripolo ha una porta d'ingresso e una d'uscita. La massa è il nodo scelto come riferimento di potenziale nel circuito, non un punto che abbia sempre potenziale fisico assoluto nullo. Disegni e misure devono condividere la stessa convenzione."
            ],
            formula: ["i = dq/dt", "p = v · i", "E = P · t"],
            example: "Un resistore attraversato da 20 mA con 5 V ai capi assorbe 0,1 W secondo la convenzione passiva.",
            check: ["Che cosa significa una corrente calcolata negativa?", "Che il verso reale è opposto al verso di riferimento scelto nel disegno."]
          },
          {
            title: "Legge di Ohm e reti resistive",
            objective: "Calcolare tensioni, correnti e resistenze equivalenti in reti serie e parallelo.",
            paragraphs: [
              "Per un resistore ohmico la tensione è proporzionale alla corrente e il rapporto v/i è la resistenza. In serie scorre la stessa corrente e le resistenze si sommano; in parallelo i rami condividono la stessa tensione e si sommano le conduttanze. Prima di sostituire un circuito con una resistenza equivalente, individua nodi e rami.",
              "Il calcolo serve anche a controllare il progetto: una corrente eccessiva può superare la potenza nominale del resistore. Distingui valori nominali, tolleranza e misura reale; verifica le unità e usa prefissi coerenti tra milli, kilo e mega."
            ],
            formula: ["V = R · I", "Rserie = ΣRᵢ", "1/Rparallelo = Σ(1/Rᵢ)"],
            example: "Due resistori da 1 kΩ in parallelo equivalgono a 500 Ω; con 5 V la corrente totale ideale è 10 mA.",
            check: ["In un collegamento parallelo, quale grandezza è uguale su ogni ramo?", "La tensione ai capi di ciascun ramo."]
          },
          {
            title: "Leggi di Kirchhoff: nodi e maglie",
            objective: "Applicare le leggi di Kirchhoff impostando correttamente segni e versi.",
            paragraphs: [
              "La legge dei nodi deriva dalla conservazione della carica: la somma algebrica delle correnti in un nodo è zero. La legge delle maglie deriva dalla conservazione dell'energia: lungo un percorso chiuso la somma delle variazioni di tensione è zero. Un verso di corrente o di percorrenza può essere scelto arbitrariamente, purché sia mantenuto coerente.",
              "Per risolvere una rete, assegna correnti di ramo, scrivi le equazioni indipendenti e sostituisci le relazioni costitutive dei componenti. Se il risultato è negativo, interpreta il verso; non cambiare segno a posteriori senza aggiornare le equazioni."
            ],
            formula: ["Σ iₖ = 0 al nodo", "Σ vₖ = 0 lungo la maglia"],
            example: "A un nodo entrano 8 mA e 3 mA; se un ramo porta fuori 6 mA, il quarto ramo deve portare fuori 5 mA.",
            check: ["Quale legge si applica direttamente a un nodo?", "La legge di Kirchhoff delle correnti, basata sulla conservazione della carica."]
          },
          {
            title: "Partitori, sovrapposizione e generatori equivalenti",
            objective: "Scegliere una tecnica di analisi adatta a una rete lineare semplice.",
            paragraphs: [
              "Un partitore resistivo distribuisce una tensione in proporzione alle resistenze quando il carico e i collegamenti rispettano le ipotesi previste. Il teorema di sovrapposizione consente, in una rete lineare con più generatori indipendenti, di calcolare i contributi separatamente e sommarli; i generatori ideali di tensione spenti si sostituiscono con cortocircuiti e quelli di corrente con circuiti aperti.",
              "Gli equivalenti di Thévenin e Norton riducono una rete lineare vista da due morsetti a un generatore equivalente e alla sua resistenza. Sono utili per studiare come cambia il carico collegato, ma non autorizzano a sostituire componenti non lineari con un unico equivalente valido in ogni condizione."
            ],
            formula: ["Vout = Vin · R₂/(R₁ + R₂)", "Thévenin: Vth in serie a Rth"],
            example: "Con Vin=12 V, R₁=2 kΩ e R₂=4 kΩ, il partitore ideale fornisce 8 V a vuoto; un carico in parallelo a R₂ modifica il risultato.",
            check: ["Perché il partitore a vuoto può dare un valore diverso quando si collega un carico?", "Il carico modifica la resistenza del ramo d'uscita e quindi il rapporto di divisione."]
          }
        ]
      },
      {
        title: "02 · Circuiti combinatori e sequenziali",
        lessons: [
          {
            title: "Livelli logici, porte e tabelle di verità",
            objective: "Rappresentare il comportamento di porte logiche mediante tabella di verità.",
            paragraphs: [
              "Un circuito digitale associa intervalli di tensione a simboli logici, tipicamente 0 e 1. I livelli non sono valori ideali puntuali: gli intervalli ammessi dipendono dalla famiglia logica e dalle specifiche del componente. Le porte NOT, AND, OR e le loro versioni negate realizzano funzioni elementari.",
              "La tabella di verità elenca tutte le combinazioni degli ingressi e l'uscita associata. Con n ingressi ci sono 2ⁿ righe: controllare di non averne saltata una è una verifica semplice ma essenziale prima del montaggio."
            ],
            formula: ["AND: Y = A · B", "OR: Y = A + B", "NOT: Y = Ā", "n ingressi → 2ⁿ combinazioni"],
            example: "Un allarme che si attiva solo quando l'impianto è abilitato A e il sensore rileva un evento B ha uscita Y=A·B.",
            check: ["Quante righe ha la tabella di verità di una funzione a tre ingressi?", "Otto, perché 2³ = 8."]
          },
          {
            title: "Algebra di Boole e semplificazione",
            objective: "Tradurre una specifica in una funzione logica e semplificarla con identità booleane.",
            paragraphs: [
              "L'algebra di Boole descrive variabili binarie e operazioni logiche. Le leggi di identità, complemento, idempotenza, assorbimento e De Morgan permettono di trasformare espressioni equivalenti. Un'espressione semplificata può ridurre porte e collegamenti, ma deve conservare la tabella di verità richiesta.",
              "La procedura inizia con una frase precisa: definisci ingressi, significato di 0 e 1, condizioni di attivazione e uscita. Poi scrivi la tabella, ricava la funzione e controlla l'equivalenza dopo ogni trasformazione. Non semplificare prima di aver chiarito il comportamento desiderato."
            ],
            formula: ["Ā·B̄ = (A + B)̄", "A + A·B = A", "A·(A + B) = A"],
            example: "Se Y=AB + AĀ, raccogli A: Y=A(B+Ā); la verifica con tabella conferma i casi in cui l'uscita vale 1.",
            check: ["Che cosa deve restare invariato quando si semplifica una funzione?", "La funzione logica, cioè l'uscita per ogni combinazione ammessa degli ingressi."]
          },
          {
            title: "Reti combinatorie: codifica e selezione",
            objective: "Riconoscere la funzione di multiplexer, demultiplexer, codificatori e decodificatori.",
            paragraphs: [
              "Una rete combinatoria produce l'uscita dalla combinazione presente agli ingressi, senza conservare memoria del passato. Il multiplexer seleziona uno tra più ingressi tramite linee di selezione; il demultiplexer indirizza un ingresso verso una delle uscite. Codificatori e decodificatori trasformano rappresentazioni binarie secondo una convenzione definita.",
              "LED e display richiedono attenzione a polarità, resistenza limitatrice e tipo di pilotaggio. Le uscite logiche non si collegano a carichi oltre i limiti del componente; si verifica la corrente massima e si usa un'interfaccia quando necessario."
            ],
            formula: ["multiplexer 2ⁿ:1 → n linee di selezione", "decoder n→2ⁿ uscite (caso completo)"],
            example: "Un multiplexer 4:1 usa due linee di selezione per collegare una delle quattro sorgenti all'uscita.",
            check: ["Un multiplexer conserva il valore selezionato dopo che gli ingressi cambiano?", "No: è combinatorio e l'uscita dipende dalla selezione e dagli ingressi presenti."]
          },
          {
            title: "Circuiti sequenziali: flip-flop, contatori e registri",
            objective: "Distinguere logica combinatoria e sequenziale e interpretare una memoria elementare.",
            paragraphs: [
              "Una rete sequenziale dipende dagli ingressi attuali e dallo stato memorizzato. Il flip-flop conserva un bit e può aggiornarsi al livello o al fronte di un segnale di clock, secondo il dispositivo. Contatori e registri combinano elementi di memoria e logica per contare eventi o conservare parole binarie.",
              "Per leggere un diagramma temporale, confronta ingressi, clock e uscita nel tempo; un cambiamento può avvenire solo all'evento previsto. Il reset e le condizioni iniziali definiscono lo stato da cui parte la sequenza. Se il clock è assente o irregolare, il circuito può comportarsi in modo diverso dal previsto."
            ],
            formula: ["combinatorio: y(t)=f(x(t))", "sequenziale: y(t)=f(x(t), stato(t))"],
            example: "Un contatore binario a due bit passa, agli impulsi di clock, per 00, 01, 10, 11 e torna a 00.",
            check: ["Qual è la caratteristica che distingue un circuito sequenziale da uno combinatorio?", "Il sequenziale conserva uno stato e quindi dipende anche dalla storia o da un aggiornamento temporizzato."]
          }
        ]
      }
    ],
    "4b-telecom": [
      {
        title: "01 · Segnali ed elettronica analogica",
        lessons: [
          {
            title: "Audio, video e segnali digitali: tempo e spettro",
            objective: "Collegare la forma d'onda nel tempo alle componenti in frequenza e alla banda.",
            paragraphs: [
              "Un segnale può essere osservato nel dominio del tempo oppure descritto mediante le frequenze che lo compongono. Una sinusoide pura ha una sola frequenza; un segnale complesso può contenere fondamentale e armoniche. Lo spettro aiuta a capire banda occupata, filtraggio e possibilità di trasmissione.",
              "Audio e video hanno contenuti in frequenza diversi e il segnale digitale presenta transizioni e componenti spettrali legate alla velocità di commutazione. La banda di un sistema indica l'intervallo di frequenze trattate con prestazioni definite, non la frequenza di campionamento né il numero di bit."
            ],
            formula: ["T = 1/f", "banda: B = fmax − fmin"],
            example: "Un tono di 1 kHz ripete il proprio ciclo ogni 1 ms; un'onda quadra alla stessa frequenza contiene anche armoniche superiori.",
            check: ["Perché un'onda quadra non ha lo stesso spettro di una sinusoide alla stessa frequenza fondamentale?", "Perché i fronti ripidi richiedono componenti armoniche aggiuntive."]
          },
          {
            title: "Diodi: polarizzazione, rettificazione e protezione",
            objective: "Interpretare il funzionamento essenziale di un diodo in polarizzazione diretta e inversa.",
            paragraphs: [
              "Il diodo è un componente a giunzione che conduce prevalentemente in un verso quando è polarizzato direttamente e blocca idealmente la corrente nel verso opposto. Il modello reale include una caduta di tensione e limiti di corrente e dissipazione indicati dal costruttore. Non si collega un diodo a una sorgente senza limitare la corrente.",
              "In un raddrizzatore il diodo seleziona una semionda o, in un ponte, consente di ottenere una tensione pulsante di polarità costante. Un condensatore di filtro riduce l'ondulazione ma non rende automaticamente la tensione regolata. Diodi di protezione e LED hanno polarità e condizioni d'uso specifiche."
            ],
            formula: ["I ≈ (Vin − Vf)/R per circuito serie resistivo"],
            example: "Con alimentazione 5 V, LED con Vf=2 V e corrente desiderata 10 mA, il resistore ideale è circa (5−2)/0,01=300 Ω; si sceglie un valore normalizzato compatibile.",
            check: ["Perché si inserisce un resistore in serie a un LED?", "Per limitare la corrente ed evitare di superare i limiti del diodo."]
          },
          {
            title: "BJT e FET: interruttori e amplificatori",
            objective: "Confrontare il ruolo essenziale dei transistor BJT e FET in una catena analogica.",
            paragraphs: [
              "Il transistor può essere usato come interruttore o come elemento attivo in un amplificatore. Il BJT è controllato dalla corrente di base nel modello introduttivo; il FET è controllato dalla tensione al gate e presenta un ingresso ad alta impedenza in molte configurazioni. I dettagli dipendono dal componente e dalla regione di funzionamento.",
              "Come interruttore, si progetta il passaggio tra interdizione e conduzione, considerando corrente e dissipazione. Come amplificatore, si stabilisce un punto di polarizzazione che mantenga il segnale nel campo utile: se l'escursione porta il dispositivo in saturazione o interdizione, si produce distorsione."
            ],
            formula: ["guadagno di tensione Av = Vout/Vin", "potenza dissipata: P = VCE·IC (modello BJT)"],
            example: "Un transistor pilotato da un segnale logico può comandare un carico tramite un circuito dimensionato; la corrente del carico non deve gravare direttamente sull'uscita logica.",
            check: ["Che cosa accade a un amplificatore se il transistor esce dalla regione lineare durante il segnale?", "La forma d'onda viene tagliata o distorta e l'uscita non è più proporzionale all'ingresso."]
          },
          {
            title: "Generatori e misura della risposta in frequenza",
            objective: "Impostare una prova sinusoidale e ricavare il comportamento in frequenza di un circuito.",
            paragraphs: [
              "Il generatore di funzioni imposta forma, frequenza e ampiezza del segnale di prova; l'oscilloscopio permette di osservare ingresso e uscita. Per ogni frequenza si misura il rapporto tra ampiezze e, se utile, lo sfasamento. Si mantiene costante l'ampiezza del generatore e si annotano impostazioni, carico e punto di misura.",
              "Una curva di risposta mostra come cambia il guadagno al variare della frequenza. Un filtro passa-basso lascia passare meglio le componenti basse; un passa-alto quelle alte; un passa-banda privilegia un intervallo. Simulazione e banco possono differire per tolleranze, impedenze degli strumenti e componenti reali."
            ],
            formula: ["|Av(f)| = Vout(f)/Vin(f)", "guadagno(dB) = 20 log₁₀|Av|"],
            example: "Se un circuito riceve 0,5 V e restituisce 2 V alla frequenza provata, il guadagno di tensione è 4, circa 12 dB.",
            check: ["Perché misurare il solo valore d'uscita non basta per ricavare il guadagno?", "Occorre rapportarlo al valore effettivamente applicato all'ingresso."]
          }
        ]
      },
      {
        title: "02 · Linee metalliche e fibre ottiche",
        lessons: [
          {
            title: "Doppino e cavo coassiale: struttura e impiego",
            objective: "Confrontare doppino e coassiale considerando struttura, schermatura e caratteristiche del collegamento.",
            paragraphs: [
              "Il doppino è formato da due conduttori intrecciati; la torsione aiuta a ridurre l'accoppiamento dei disturbi differenziali. Può essere schermato o non schermato e viene impiegato in collegamenti di comunicazione con prestazioni che dipendono dalla categoria, dalla lunghezza e dalla posa.",
              "Il cavo coassiale usa un conduttore centrale e uno schermo concentrici, separati da un dielettrico. Lo schermo contribuisce al ritorno e alla protezione dai disturbi. Per entrambi i mezzi vanno rispettate impedenza, connettori, raggio di curvatura e specifiche: la forma fisica non garantisce da sola banda o attenuazione."
            ],
            formula: ["bilancio linea: livello ricevuto = livello trasmesso − attenuazione + guadagni"],
            example: "Se una tratta attenua 8 dB e l'amplificatore fornisce 12 dB, il guadagno netto ideale è +4 dB, prima di connettori e altre perdite.",
            check: ["A che cosa serve l'intreccio dei conduttori nel doppino?", "A ridurre l'accoppiamento dei disturbi, soprattutto quelli che si inducono in modo simile sui due conduttori."]
          },
          {
            title: "Impedenza caratteristica e riflessioni",
            objective: "Spiegare perché il disadattamento d'impedenza produce riflessioni sulla linea.",
            paragraphs: [
              "Una linea di trasmissione è descritta dalla propria impedenza caratteristica, determinata dai parametri distribuiti del cavo. Quando la lunghezza è significativa rispetto alla lunghezza d'onda o i fronti sono rapidi, non basta trattare il cavo come un collegamento ideale: il segnale viaggia e può riflettersi al carico.",
              "Se il carico è adattato, la riflessione è idealmente nulla; un disadattamento produce un'onda riflessa che si somma a quella incidente. In oscilloscopio si possono osservare sovraelongazioni o oscillazioni. Terminazioni e adattatori si scelgono secondo la linea e l'apparato, evitando collegamenti casuali."
            ],
            formula: ["Γ = (ZL − Z0)/(ZL + Z0)", "adattamento ideale: ZL = Z0 → Γ = 0"],
            example: "Una linea da 50 Ω terminata su 50 Ω è idealmente adattata; collegarla a un carico molto diverso produce una riflessione maggiore.",
            check: ["Quando la riflessione ideale è nulla?", "Quando l'impedenza di carico coincide con l'impedenza caratteristica della linea."]
          },
          {
            title: "Attenuazione, banda e lunghezza del collegamento",
            objective: "Valutare se un mezzo trasmissivo soddisfa i requisiti di livello, banda e distanza.",
            paragraphs: [
              "L'attenuazione dipende dal mezzo, dalla frequenza, dalla lunghezza e dalle giunzioni. Le schede tecniche specificano valori e condizioni di prova: si leggono unità, frequenza di riferimento e margini, senza confrontare direttamente numeri ottenuti in condizioni diverse.",
              "Dimensionare un collegamento significa verificare che il livello ricevuto resti entro la finestra ammessa e che la banda sia sufficiente. Si sommano perdite di tratta, connettori e giunzioni e si confrontano con la potenza disponibile e la sensibilità del ricevitore. Un margine di progetto considera variazioni e invecchiamento."
            ],
            formula: ["A_tot(dB) = α(dB/km)·L(km) + Σ perdite di giunzione", "margine = livello ricevuto − sensibilità minima"],
            example: "Una fibra con attenuazione 0,4 dB/km lunga 5 km perde 2 dB nel modello lineare, prima di connettori e giunzioni.",
            check: ["Quali voci vanno aggiunte alla perdita distribuita del cavo?", "Perdite concentrate di connettori, giunzioni, adattatori e altri elementi della tratta."]
          },
          {
            title: "Fibra ottica: propagazione e bilancio di potenza",
            objective: "Descrivere il principio della trasmissione ottica e impostare un bilancio elementare.",
            paragraphs: [
              "La fibra guida la luce nel nucleo grazie alla struttura ottica del mezzo. Il trasmettitore converte il segnale elettrico in ottico; fotodiodo e ricevitore ricostruiscono il segnale. Fibra multimodale e monomodale differiscono per propagazione e applicazioni; tipo, lunghezza d'onda, connettori e apparati devono essere compatibili.",
              "Il bilancio ottico parte dalla potenza lanciata, sottrae attenuazione della fibra e perdite di connettori e giunzioni e confronta il risultato con la sensibilità del ricevitore. Pulizia delle superfici, curvatura e qualità delle terminazioni influenzano l'affidabilità. Il valore calcolato è un progetto preliminare da verificare con strumenti e specifiche."
            ],
            formula: ["Prx(dBm) = Ptx(dBm) − αL − ΣLgiunzioni − ΣLconnettori"],
            example: "Con Ptx=0 dBm, 3 dB di tratta e 2 dB complessivi di giunzioni e connettori, la stima al ricevitore è −5 dBm.",
            check: ["Perché un bilancio ottico include un margine oltre alla sensibilità nominale?", "Per coprire variazioni reali, tolleranze, invecchiamento e perdite non perfettamente note."]
          }
        ]
      }
    ],
    "4a-tps": [
      {
        title: "01 · Componenti, materiali e schemi",
        lessons: [
          {
            title: "Componenti passivi e attivi",
            objective: "Distinguere componenti passivi e attivi e collegarli alla funzione nel circuito.",
            paragraphs: [
              "Resistori, condensatori e induttori sono componenti passivi: dissipano o immagazzinano energia senza fornire guadagno attivo. Diodi e transistor sono componenti a semiconduttore che controllano il passaggio di corrente; circuiti integrati riuniscono più funzioni in un dispositivo. La classificazione è un punto di partenza, non sostituisce l'analisi del comportamento reale.",
              "La selezione considera valore, tolleranza, potenza, tensione massima, temperatura, frequenza e formato meccanico. Un componente nominalmente corretto può essere inadatto se supera i limiti o non è compatibile con il montaggio. La scheda tecnica è la fonte per piedinatura e condizioni d'uso."
            ],
            formula: ["resistore: V = R·I", "condensatore: i = C·dv/dt"],
            example: "Un condensatore scelto per filtrare una tensione deve avere capacità e tensione nominale adeguate e polarità rispettata se elettrolitico.",
            check: ["Perché la sola capacità nominale non basta per scegliere un condensatore?", "Vanno verificati anche tensione, polarità se presente, tolleranza, frequenza e condizioni di impiego."]
          },
          {
            title: "Leggere schema, simboli e riferimenti",
            objective: "Seguire le connessioni di uno schema elettrico e associare simboli a componenti e morsetti.",
            paragraphs: [
              "Lo schema rappresenta connessioni e funzioni con simboli normalizzati. Un incrocio di linee non indica sempre una connessione: si controllano giunzioni, etichette e riferimenti. I nomi di rete possono collegare punti lontani senza disegnare ogni filo.",
              "Prima di montare, individua alimentazione, massa, ingressi, uscite, polarità e numerazione dei pin. Confronta schema e pinout del componente: la vista dall'alto o dal basso può cambiare l'orientamento. Una revisione del disegno deve essere riportata nella documentazione perché un cablaggio basato su una versione precedente può diventare pericoloso o non funzionante."
            ],
            formula: ["schema → distinta componenti → collegamenti → verifica"],
            example: "Per un circuito con LED, segui il percorso dal positivo al resistore, al LED e al ritorno: controlla verso del diodo e pin effettivi prima di alimentare.",
            check: ["Quale documento si consulta per conoscere la numerazione reale dei piedini?", "Il datasheet del componente, verificando la vista e l'orientamento indicati."]
          },
          {
            title: "Materiali, contenitori e requisiti ambientali",
            objective: "Scegliere materiali e soluzioni costruttive coerenti con funzione e ambiente.",
            paragraphs: [
              "La scelta dei materiali dipende da conducibilità, isolamento, dissipazione termica, resistenza meccanica e condizioni ambientali. Scheda, piste, saldature e involucro svolgono funzioni diverse: sostegno, collegamento, protezione e gestione del calore. Umidità, polvere, vibrazioni e temperatura possono modificare il comportamento o la durata.",
              "Il progetto deve rendere accessibili i controlli e impedire contatti o cortocircuiti non previsti. Distanze, isolamento e protezioni si definiscono in base alla tensione e alle prescrizioni applicabili; non si improvvisano valori di sicurezza. In laboratorio si opera solo con procedure e supervisione previste."
            ],
            formula: ["requisiti → ambiente → materiale → verifica"],
            example: "Un dispositivo usato vicino a una sorgente calda richiede componenti e involucro con limiti termici compatibili, oltre a una verifica della dissipazione.",
            check: ["Perché si considera l'ambiente d'uso già in fase di scelta dei materiali?", "Perché temperatura, umidità e sollecitazioni incidono su sicurezza, prestazioni e affidabilità."]
          },
          {
            title: "Manuali tecnici, distinta e simulazione",
            objective: "Usare schede tecniche e strumenti di progetto per ridurre errori prima del prototipo.",
            paragraphs: [
              "Una scheda tecnica descrive caratteristiche e limiti in condizioni definite. Si cercano parametro, unità, curva, tolleranza e configurazione di prova; i valori massimi assoluti non sono normali valori di funzionamento. La distinta componenti associa codice, quantità e caratteristiche necessarie all'acquisto e al montaggio.",
              "Il software di progettazione o simulazione permette di controllare connessioni e comportamento atteso, ma usa modelli e parametri impostati. Verifica che il modello del componente sia adeguato, annota le ipotesi e confronta la simulazione con il circuito reale. La simulazione integra, non sostituisce, il collaudo."
            ],
            formula: ["requisito → parametro datasheet → margine → verifica"],
            example: "Prima di usare un transistor come interruttore, controlla corrente ammessa, tensione, dissipazione, piedinatura e componente di protezione per il carico induttivo.",
            check: ["Un risultato corretto in simulazione dimostra che il prototipo è sicuro?", "No: occorre verificare componenti reali, cablaggio, condizioni e procedura di collaudo."]
          }
        ]
      },
      {
        title: "02 · Segnali e circuiti logici",
        lessons: [
          {
            title: "Segnali analogici, digitali e livelli logici",
            objective: "Confrontare segnali analogici e digitali e interpretare livelli logici in un'interfaccia.",
            paragraphs: [
              "Un segnale analogico può assumere un insieme continuo di valori nel proprio intervallo; un segnale digitale rappresenta informazione mediante livelli o simboli discreti. La conversione tra i due mondi richiede interfacce e, quando si acquisiscono misure, campionamento e quantizzazione. Disturbi e tempi di salita possono influire sulla corretta interpretazione.",
              "Un livello logico alto o basso è definito da intervalli di tensione e soglie, non da valori ideali universali. Verifica compatibilità tra uscita e ingresso: una tensione di alimentazione diversa o un riferimento di massa mancante può generare letture errate o danneggiare il dispositivo."
            ],
            formula: ["margine di rumore alto = VOH(min) − VIH(min)", "verificare livelli, riferimento comune e limiti d'ingresso"],
            example: "Un sensore con uscita a 5 V non va collegato direttamente a un ingresso che tollera al massimo 3,3 V senza l'interfaccia prevista.",
            check: ["Perché 0 e 1 non corrispondono sempre a una tensione unica?", "Perché il componente definisce intervalli di tensione validi e soglie di riconoscimento."]
          },
          {
            title: "Porte logiche e tabelle di verità",
            objective: "Descrivere le funzioni elementari e verificare un circuito a porte.",
            paragraphs: [
              "Le porte logiche realizzano operazioni NOT, AND, OR, NAND, NOR e XOR. La tabella di verità specifica l'uscita per tutte le combinazioni degli ingressi e permette di confrontare il progetto con le misure. Con n ingressi occorrono 2ⁿ righe; la completezza della tabella è parte del collaudo logico.",
              "I circuiti reali hanno tempi di propagazione e limiti elettrici. In una catena di porte, un impulso può essere ritardato e le transizioni non sono istantanee. Si rispettano piedinatura, alimentazione e condensatori di disaccoppiamento raccomandati dal costruttore."
            ],
            formula: ["AND: Y=A·B", "OR: Y=A+B", "XOR: Y=1 se A≠B"],
            example: "Un indicatore di disuguaglianza tra due ingressi binari si realizza con XOR: si accende se esattamente uno è alto.",
            check: ["Quale porta produce 1 quando gli ingressi sono diversi?", "XOR."]
          },
          {
            title: "Dalla specifica alla funzione booleana",
            objective: "Tradurre una descrizione funzionale in tabella e in espressione logica.",
            paragraphs: [
              "Per progettare una rete, definisci gli ingressi e l'uscita con nomi non ambigui, esplicita il significato di 0 e 1 e scrivi i casi di funzionamento. La tabella di verità rende visibili tutte le condizioni; da essa si ricava una funzione somma di prodotti o prodotto di somme.",
              "La semplificazione riduce la rete quando produce una funzione equivalente. Dopo ogni passaggio controlla almeno la tabella o una forma indipendente di verifica. Negli ingressi non usati, i casi indifferenti sono ammessi solo se la specifica li dichiara tali."
            ],
            formula: ["n variabili → 2ⁿ righe", "funzione semplificata ≡ funzione specificata"],
            example: "Se una spia si attiva quando A è presente e B è assente, la funzione è Y=A·B̄; la tabella chiarisce che gli altri due casi tengono la spia spenta.",
            check: ["Perché non si può assegnare liberamente un valore ai casi non specificati?", "Perché sono indifferenti solo se la specifica li dichiara non rilevanti."]
          },
          {
            title: "Realizzare e verificare una rete logica",
            objective: "Passare dalla funzione allo schema e verificare ogni combinazione in simulazione o al banco.",
            paragraphs: [
              "Lo schema si costruisce scegliendo porte e integrati disponibili, controllando numero di ingressi, polarità, livelli e alimentazione. Si aggiungono connessioni di alimentazione e riferimenti, si evita di lasciare ingressi flottanti e si pianifica la prova prima del montaggio. La simulazione consente di scoprire errori logici, ma non sempre riproduce disturbi e tolleranze.",
              "Durante il collaudo si applicano le combinazioni previste e si registra l'uscita. Se il circuito non coincide con la tabella, si procede per punti: alimentazione, segnali ai pin, cablaggio, orientamento del componente e tempo di propagazione. Si documentano versione, risultati e modifiche."
            ],
            formula: ["specifica → tabella → funzione → schema → prova"],
            example: "Per due ingressi, prova 00, 01, 10 e 11; confronta ogni uscita con la tabella prima di dichiarare funzionante il circuito.",
            check: ["Qual è la prima verifica pratica se nessuna uscita del circuito è corretta?", "Controllare alimentazione e massa, poi piedinatura e segnali d'ingresso prima di modificare la funzione."]
          }
        ]
      }
    ]
  };

  Object.keys(supplementalUnits).forEach((courseId) => {
    courses[courseId].units = supplementalUnits[courseId].concat(courses[courseId].units);
  });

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

  function renderLesson(lesson, lessonNumber) {
    const id = `lezione-${lessonNumber}`;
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

      unit.lessons.forEach((lesson) => {
        lessonNumber += 1;
        const rendered = renderLesson(lesson, lessonNumber);
        const link = element("a", "");
        link.href = `#${rendered.id}`;
        const number = element("span", "", String(lessonNumber).padStart(2, "0"));
        link.append(number, document.createTextNode(lesson.title));
        link.dataset.search = [
          lesson.title,
          lesson.objective,
          lesson.paragraphs.join(" "),
          (lesson.formula || []).join(" "),
          lesson.example,
          lesson.check.join(" ")
        ].join(" ").toLocaleLowerCase("it");
        group.appendChild(link);
        content.appendChild(rendered.article);
        renderedLessons += 1;
      });

      toc.appendChild(group);
    });

    document.getElementById("manual-count").textContent = `${renderedLessons} lezioni · ${course.units.length} unità di apprendimento`;

    const source = document.getElementById("manual-source");
    source.appendChild(document.createTextNode("Rielaborazione didattica delle unità 1–4, sulla base dei documenti di programmazione 2026/27: "));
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
        ? `${visible} ${visible === 1 ? "lezione trovata" : "lezioni trovate"}`
        : `${renderedLessons} lezioni · ${course.units.length} unità di apprendimento`;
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
