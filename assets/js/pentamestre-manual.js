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

  const deepeningLessons = {};
  deepeningLessons["3a-sistemi"] = [
    [
      {
        title: "Modelli continui e discreti: scegliere la rappresentazione",
        objective: "Distinguere tempo continuo e discreto, valori analogici e digitali e segnali periodici e aperiodici.",
        paragraphs: [
          "Per descrivere un segnale occorre separare almeno due domande. La prima riguarda il tempo: il segnale è definito in ogni istante o soltanto in istanti numerati? La seconda riguarda i valori: può assumere un insieme continuo di ampiezze o soltanto livelli codificati? Un segnale analogico campionato diventa discreto nel tempo, ma conserva inizialmente valori analogici; dopo la quantizzazione anche le ampiezze sono ricondotte a livelli finiti.",
          "La notazione x(t) indica una funzione del tempo continuo; x[n] indica una successione. Il periodo T di un segnale continuo si misura in secondi, mentre il periodo di una sequenza periodica è un numero intero di campioni. Confondere queste rappresentazioni porta a errori quando si leggono grafici o si imposta un acquisitore.",
          "La classificazione è utile nel progetto: i sistemi continui si descrivono spesso con equazioni differenziali e variabile s; quelli discreti con equazioni alle differenze e variabile z. Un controllore digitale che comanda un impianto fisico unisce entrambe le parti: campiona una grandezza analogica, elabora numeri e aggiorna un'uscita a intervalli regolari."
        ],
        formula: ["tempo continuo: x(t)", "tempo discreto: x[n] = x(n·Ts)", "fs = 1/Ts"],
        procedure: ["Indica la variabile indipendente e la sua unità.", "Verifica se i valori sono continui o quantizzati.", "Specifica il periodo di campionamento quando il segnale è discreto.", "Indica in quale dominio è definito il modello del sistema."],
        example: "Un sensore di temperatura viene letto ogni 10 ms da un convertitore a 12 bit. La sequenza x[n] è discreta nel tempo e ha valori numerici finiti; la temperatura reale tra due letture continua invece a variare.",
        worked: ["Ts = 10 ms = 0,01 s.", "La frequenza di campionamento è fs = 1/0,01 = 100 campioni/s.", "Il dato acquisito è una rappresentazione campionata e quantizzata della grandezza fisica, non la grandezza continua stessa."],
        practice: { question: "Una sinusoide analogica è campionata ogni 2 ms: qual è la frequenza di campionamento?", answer: "fs = 1/0,002 s = 500 Hz. La sequenza ottenuta è discreta nel tempo; il numero di bit dell'ADC determina invece la risoluzione dei valori." },
        pitfalls: ["Non usare «digitale» come sinonimo di «discreto nel tempo»: sono proprietà diverse.", "Annota sempre le unità di Ts e fs e converti i millisecondi in secondi prima di calcolare."],
        check: ["Un segnale campionato è necessariamente già quantizzato?", "No. Il campionamento rende discreto il tempo; la quantizzazione discretizza i valori di ampiezza."]
      },
      {
        title: "Sistemi lineari e stazionari: che cosa consentono di prevedere",
        objective: "Riconoscere linearità e stazionarietà e capire i limiti del modello LTI.",
        paragraphs: [
          "Un sistema lineare rispetta sovrapposizione e omogeneità: la risposta alla somma di due ingressi è la somma delle risposte e moltiplicare l'ingresso per una costante moltiplica l'uscita per la stessa costante. Un sistema stazionario, o tempo-invariante, non cambia comportamento se l'esperimento viene traslato nel tempo: a parità di ingresso traslato, anche l'uscita si trasla nello stesso modo.",
          "La combinazione delle due proprietà è detta LTI. Per questi sistemi si può descrivere la risposta tramite la risposta all'impulso e usare strumenti come convoluzione, trasformata di Laplace e funzione di trasferimento. Non è una proprietà automatica di qualsiasi apparato: saturazione, attrito variabile, isteresi, commutazioni o parametri che dipendono dalla temperatura possono violare le ipotesi.",
          "In laboratorio si verifica il modello con più ampiezze e condizioni iniziali. Se raddoppiare l'ingresso non raddoppia l'uscita, può esserci saturazione o un offset; se la stessa prova dà risultati diversi in momenti diversi, possono essere cambiati parametri o condizioni. Il modello è una rappresentazione da confrontare con evidenze, non una descrizione infallibile."
        ],
        formula: ["linearità: F{a·x₁ + b·x₂} = a·F{x₁} + b·F{x₂}", "stazionarietà: F{x(t − t₀)} = y(t − t₀)"],
        procedure: ["Applica un ingresso noto e registra l'uscita.", "Ripeti con ingresso scalato della stessa costante.", "Confronta le uscite, tenendo conto di offset e incertezza.", "Ripeti la stessa prova in condizioni temporali differenti."],
        example: "Un amplificatore produce 2 V in uscita con ingresso 0,2 V e 4 V con ingresso 0,4 V: nel campo provato il guadagno è compatibile con un modello lineare di valore 10.",
        worked: ["Calcola i due rapporti: 2/0,2 = 10 e 4/0,4 = 10.", "La proporzionalità è verificata per questi due punti, non per ogni ingresso possibile.", "Occorre provare vicino ai limiti per individuare saturazione e controllare se l'offset è trascurabile."],
        practice: { question: "Con ingresso 0,5 V l'uscita è 5 V; con ingresso 1 V resta 5 V. Quale ipotesi va verificata?", answer: "Il sistema potrebbe essere entrato in saturazione e quindi non rispettare più la proporzionalità lineare. Controlla limiti di alimentazione, escursione d'uscita e condizioni di misura." },
        pitfalls: ["Non dichiarare lineare un sistema sulla base di un solo punto di funzionamento.", "La costanza dei parametri nel tempo e la linearità sono due proprietà distinte."],
        check: ["Che cosa permette la sovrapposizione in un sistema lineare?", "Di ricavare la risposta a una somma di ingressi sommando le risposte ai singoli ingressi."]
      }
    ],
    [
      {
        title: "Sommatori e punti di prelievo negli schemi a blocchi",
        objective: "Leggere i nodi sommatori e i punti di prelievo senza alterare i segnali del modello.",
        paragraphs: [
          "Un nodo sommatore combina segnali algebricamente; i segni indicati vicino agli ingressi definiscono quali contributi si sommano e quali si sottraggono. Un punto di prelievo duplica il valore di un segnale in più rami: non lo divide automaticamente. Queste convenzioni sono essenziali per tradurre il disegno in equazioni.",
          "Quando due blocchi sono in serie, l'uscita del primo è l'ingresso del secondo e i guadagni si moltiplicano. Un anello non si riduce come una serie: il segnale ritorna a un nodo e influenza l'errore. Prima di applicare una formula, identifica i segnali e scrivi le relazioni del diagramma.",
          "Spostare un sommatore o un prelievo attraverso un blocco richiede compensare il guadagno. Un errore di posizione cambia la funzione equivalente. Per i diagrammi complessi conviene numerare i nodi, attribuire una variabile a ogni ramo e ridurre una porzione alla volta controllando l'equivalenza."
        ],
        formula: ["serie: H_eq = H₁H₂", "nodo: v = (+)a + (−)b", "prelievo: stesso segnale, rami distinti"],
        procedure: ["Scrivi i nomi dei segnali nei rami.", "Trascrivi i nodi sommatori con segni espliciti.", "Individua serie, paralleli e anelli.", "Riduci una struttura per volta e annota ogni funzione equivalente."],
        example: "Il riferimento r attraversa un nodo con segno +, mentre la misura b entra con segno −. L'uscita del nodo è l'errore e = r − b; se si inverte un segno, il sistema cambia tipo di retroazione.",
        worked: ["Con r=5 e b=4, l'errore è e=5−4=1.", "Se per errore si sommano i segnali, si otterrebbe 9: un valore che non rappresenta lo scarto dal riferimento.", "La verifica numerica aiuta a controllare che il segno abbia il significato fisico previsto."],
        practice: { question: "Due blocchi in serie hanno guadagni 3 e 0,2. Qual è il guadagno equivalente?", answer: "H_eq = 3·0,2 = 0,6. Se invece i due blocchi fossero in parallelo sullo stesso ingresso con uscite sommate, il risultato sarebbe 3+0,2=3,2." },
        pitfalls: ["Un punto di prelievo non dimezza il segnale.", "Non ridurre un circuito di retroazione come una semplice catena in serie."],
        check: ["Che cosa deve comparire nell'equazione di un nodo sommatore?", "Tutti i segnali incidenti con il segno indicato dal diagramma."]
      },
      {
        title: "Retroazione: errore, disturbi e sensibilità",
        objective: "Spiegare come la retroazione negativa modifica errore e risposta ai disturbi.",
        paragraphs: [
          "Il controllo in retroazione confronta il riferimento con una misura dell'uscita. Il controllore agisce sull'errore, ma tra uscita reale e misura possono esserci guadagno, offset e rumore del sensore. La retroazione non confronta direttamente «la realtà» con il riferimento: lavora sulle informazioni disponibili nel punto di misura.",
          "Nel modello lineare standard la funzione chiusa è G/(1+GH). Se il guadagno d'anello GH è grande e il sistema resta stabile, alcune variazioni del blocco diretto incidono meno sul guadagno complessivo. Questa proprietà non equivale a eliminare ogni disturbo: un disturbo introdotto in un punto diverso ha una funzione di trasferimento propria e la misura può essere rumorosa.",
          "Aumentare il guadagno può ridurre l'errore in certe condizioni ma peggiorare sovraelongazione e stabilità. Un ritardo nel sensore o nel processo aggiunge sfasamento; se l'azione di ritorno arriva tardi, il controllore può correggere troppo. La scelta va quindi verificata con risposte temporali e, quando previsto, con diagrammi di frequenza."
        ],
        formula: ["T(s) = G(s)/(1 + G(s)H(s))", "sensibilità: S(s) = 1/(1 + G(s)H(s))", "errore = riferimento − misura"],
        procedure: ["Disegna il punto in cui entra il disturbo.", "Scrivi la funzione dal disturbo all'uscita.", "Separa errore di inseguimento e attenuazione del disturbo.", "Controlla misura, ritardi, saturazione e stabilità prima di aumentare il guadagno."],
        example: "Un termostato misura la temperatura vicino alla parete, mentre il sensore è lontano dalla zona occupata. Il controllo può inseguire perfettamente la misura e lasciare comunque una differenza di comfort nella stanza.",
        worked: ["Il riferimento è la temperatura desiderata.", "La variabile di retroazione è la lettura del sensore, non la temperatura uniforme dell'intero locale.", "Per migliorare il risultato si esamina il posizionamento e la dinamica termica, non solo il guadagno del controllore."],
        practice: { question: "Perché un guadagno molto alto può causare oscillazioni?", answer: "Perché ritardi e dinamiche accumulano fase: l'azione di correzione può arrivare quando l'errore si è già invertito e rinforzare l'oscillazione invece di ridurla." },
        pitfalls: ["Non affermare che ogni retroazione negativa garantisca stabilità.", "Specificare sempre dove agisce il disturbo e dove viene misurata l'uscita."],
        check: ["Qual è il compromesso da controllare quando si aumenta il guadagno d'anello?", "Riduzione dell'errore rispetto a stabilità, sovraelongazione, rumore e sensibilità ai ritardi."]
      }
    ],
    [
      {
        title: "Calibrazione e caratteristica statica del sensore",
        objective: "Ricavare la sensibilità di un trasduttore da punti di calibrazione e interpretare residui.",
        paragraphs: [
          "La caratteristica statica lega la grandezza d'ingresso x all'uscita y dopo che il transitorio è terminato. In un intervallo ristretto può essere approssimata da una retta y=mx+q: m è la sensibilità e q l'offset. Il campo di misura è l'intervallo dichiarato; accuratezza, ripetibilità, risoluzione e linearità descrivono aspetti diversi delle prestazioni.",
          "La calibrazione confronta il sensore con un riferimento nelle stesse condizioni. Si raccolgono più coppie di valori, si controllano gli estremi e si osservano gli scarti dalla retta. Una differenza quasi costante suggerisce un offset; uno scarto che cresce con x può indicare una sensibilità non corretta o una non linearità.",
          "Il risultato dipende anche dal montaggio e dall'ambiente. Temperatura, alimentazione, carico d'uscita e tempo di assestamento possono cambiare la lettura. Nel rapporto si specificano strumento di riferimento, procedura, unità, punti misurati e condizioni, senza dichiarare una precisione superiore a quella supportata dalle prove."
        ],
        formula: ["m = (y₂ − y₁)/(x₂ − x₁)", "q = y₁ − m·x₁", "errore residuo = ymisurato − ymodello"],
        procedure: ["Scegli almeno due valori di riferimento distribuiti nel campo.", "Attendi l'assestamento e registra più letture per ciascun punto.", "Calcola m e q oppure confronta con la caratteristica del costruttore.", "Riporta residui, incertezza e condizioni ambientali."],
        example: "Un trasduttore fornisce 1,0 V a 20 °C e 3,0 V a 70 °C: la sensibilità media tra i punti è 0,04 V/°C.",
        worked: ["m=(3,0−1,0)/(70−20)=2/50=0,04 V/°C.", "q=1,0−0,04·20=0,2 V.", "Il modello interpolato è y=0,04x+0,2 V: a 45 °C prevede 2,0 V."],
        practice: { question: "Con il modello appena ricavato, quale temperatura corrisponde a 2,8 V?", answer: "x=(2,8−0,2)/0,04=65 °C. Il risultato è valido nell'intervallo calibrato e con le condizioni di misura usate." },
        pitfalls: ["Sensibilità elevata non significa automaticamente misura accurata.", "Non estrapolare molto oltre i punti calibrati senza una specifica giustificazione."],
        check: ["Come si distingue un errore di offset da un errore di sensibilità?", "L'offset produce uno scarto simile lungo il campo; un errore di sensibilità tende a variare con la grandezza misurata."]
      },
      {
        title: "Campionamento, quantizzazione e aliasing nel controllo",
        objective: "Scegliere una frequenza di campionamento e stimare la risoluzione di un ADC.",
        paragraphs: [
          "Un sistema di acquisizione campiona il segnale, converte ogni campione in un codice e rende disponibile il dato al controllore. La frequenza deve consentire di descrivere le variazioni utili; il teorema del campionamento fornisce una condizione teorica rispetto alla massima frequenza presente, ma presuppone un segnale limitato in banda e un filtraggio anti-alias adeguato.",
          "Se si campiona troppo lentamente, componenti diverse possono apparire come frequenze più basse: è aliasing e non si corregge aumentando i bit dell'ADC. Il filtro anti-alias attenua le componenti oltre la banda utile prima della conversione. Nei processi lenti si scelgono tempi compatibili con la dinamica e con il tempo di calcolo del controllore.",
          "La quantizzazione divide il campo d'ingresso in livelli. Un ADC a N bit ha 2ᴺ codici; la dimensione del passo dipende dal fondo scala e dalla convenzione usata per rappresentare gli estremi. Rumore, riferimento di tensione e non idealità rendono la risoluzione nominale diversa dall'accuratezza effettiva."
        ],
        formula: ["fs > 2·fmax (condizione ideale di Nyquist)", "Ncodici = 2ᴺ", "passo ideale ≈ VFS/2ᴺ"],
        procedure: ["Definisci la più rapida variazione che deve essere osservata.", "Scegli banda utile e filtro d'ingresso.", "Imposta fs con margine rispetto alla dinamica e al tempo di elaborazione.", "Verifica codice, unità, saturazione e rumore dell'ADC."],
        example: "Un ADC a 10 bit usa codici da 0 a 1023. Su un intervallo nominale di 0–5 V, il passo medio ideale è circa 5/1024=4,88 mV.",
        worked: ["Il numero di codici è 2¹⁰=1024.", "Un segnale che cambia di 2 mV può non superare una soglia di quantizzazione.", "Ripetere la misura può mostrare rumore, ma non crea automaticamente informazione analogica mancante."],
        practice: { question: "Un segnale utile arriva a 300 Hz. Qual è il limite teorico minimo della frequenza di campionamento?", answer: "Il limite teorico è superiore a 600 campioni/s, con filtraggio anti-alias. In un progetto reale si sceglie un margine e si considera la banda dei filtri e la risposta richiesta." },
        pitfalls: ["Il teorema di Nyquist non sostituisce il filtro anti-alias.", "Più bit migliorano la quantizzazione, non recuperano campioni temporali mancanti."],
        check: ["Che differenza c'è tra aliasing e errore di quantizzazione?", "L'aliasing nasce da campionamento insufficiente nel tempo; la quantizzazione dall'arrotondamento dei valori a livelli discreti."]
      }
    ],
    [
      {
        title: "Ciclo di scansione del PLC e aggiornamento degli ingressi",
        objective: "Descrivere le fasi principali del ciclo PLC e valutare gli effetti del tempo di scansione.",
        paragraphs: [
          "Un PLC esegue tipicamente un ciclo ripetuto: acquisisce gli ingressi, esegue il programma, aggiorna le uscite e svolge attività di diagnostica e comunicazione. Durante una scansione gli ingressi possono essere conservati in un'immagine di processo, così il programma usa una fotografia coerente dei segnali all'inizio del ciclo.",
          "Il tempo di scansione dipende dalla dimensione del programma, dalle istruzioni e dalle comunicazioni. Un evento più breve del tempo necessario può non essere rilevato se non esistono ingressi veloci o circuiti di cattura dedicati. Il ritardo tra sensore e attuatore comprende acquisizione, elaborazione, aggiornamento dell'uscita e inerzia del processo.",
          "Il progetto deve considerare avvio, arresto, perdita di alimentazione e riavvio. Lo stato iniziale delle uscite va definito e verificato secondo il sistema; una variabile mantenuta in memoria può non essere appropriata per un comando pericoloso. Le funzioni legate alla sicurezza seguono componenti, procedure e norme specifiche, non si improvvisano nella sola logica ordinaria."
        ],
        formula: ["ingressi → immagine di processo → programma → immagine uscite → attuatori", "ritardo di reazione ≥ tempo acquisizione + scansione + aggiornamento"],
        procedure: ["Individua la durata minima dell'evento da rilevare.", "Confrontala con tempo di scansione e specifiche degli ingressi.", "Definisci lo stato di avvio e il comportamento in caso di arresto.", "Prova eventi brevi, riavvio e perdita del sensore in condizioni controllate."],
        example: "Un impulso di sensore dura 2 ms mentre la scansione è 8 ms: il programma potrebbe non leggerlo se l'impulso cade tra due acquisizioni.",
        worked: ["Confronta 2 ms e 8 ms: l'evento è più breve di una scansione.", "Non basta aggiungere un contatto nel programma: valuta un ingresso veloce o un dispositivo di memorizzazione dell'impulso.", "Verifica la soluzione sulle specifiche reali del PLC e con prova autorizzata."],
        practice: { question: "Perché un ingresso PLC potrebbe non vedere un impulso molto breve?", answer: "Perché il segnale può iniziare e terminare tra due aggiornamenti dell'immagine ingressi. La soluzione dipende dall'hardware: ingresso veloce, interrupt o latch previsto dal costruttore." },
        pitfalls: ["Non confondere il tempo di scansione con il tempo di risposta complessivo dell'impianto.", "Non affidare una funzione di sicurezza a una normale uscita PLC non progettata per tale scopo."],
        check: ["Quale ordine descrive una scansione tipica?", "Acquisizione degli ingressi, esecuzione del programma, aggiornamento delle uscite e attività diagnostiche o di comunicazione."]
      },
      {
        title: "Dal diagramma di stato alla sequenza programmata",
        objective: "Progettare una sequenza con stati, transizioni, temporizzazioni e condizioni di ripristino.",
        paragraphs: [
          "Un automa finito rappresenta il processo mediante stati nominati e transizioni. Ogni stato descrive che cosa fa il sistema; ogni transizione specifica la condizione necessaria per avanzare. Questa descrizione è più leggibile di una lunga catena di condizioni quando il processo comprende attesa, funzionamento, completamento e anomalie.",
          "Per una sequenza ciclica occorre definire lo stato iniziale, il comando di avvio, il criterio di completamento, l'arresto e il comportamento in caso di ingresso incoerente. I temporizzatori si usano quando il tempo è parte della specifica, ma non sostituiscono un sensore se la durata reale varia. Le uscite devono essere assegnate chiaramente a stati e transizioni.",
          "Prima della programmazione si costruisce una tabella di transizione: stato corrente, condizione, stato successivo e azioni. Si controlla che non esistano stati senza uscita, condizioni impossibili o passaggi non previsti. Il diagramma si collauda con casi nominali, pulsanti premuti a lungo, sensore guasto e interruzione della sequenza."
        ],
        formula: ["stato successivo = f(stato corrente, ingressi)", "uscite = g(stato corrente, ingressi)"],
        procedure: ["Elenca stati mutuamente distinguibili.", "Scrivi le condizioni di ingresso e uscita da ogni stato.", "Definisci reset, arresto e gestione dei guasti.", "Simula ogni transizione e confronta la traccia con il diagramma."],
        example: "Un piccolo nastro usa ATTESA, AVVIO, TRASPORTO e BLOCCO. Il sensore pezzo porta da TRASPORTO a BLOCCO; il ripristino richiede rimozione del pezzo e nuovo consenso.",
        worked: ["Stato iniziale: ATTESA, motore spento.", "Transizione ATTESA→TRASPORTO: consenso abilitato e pulsante di avvio.", "Transizione TRASPORTO→BLOCCO: sensore attivo; l'uscita motore viene disattivata.", "Il ritorno a ATTESA richiede una condizione di ripristino esplicita, non un reset automatico ambiguo."],
        practice: { question: "Che cosa deve accadere se il sensore di fine corsa non si attiva entro il tempo massimo previsto?", answer: "La sequenza dovrebbe passare a uno stato di anomalia definito, disattivare le uscite secondo la procedura prevista e segnalare la condizione; non dovrebbe proseguire come se il fine corsa fosse stato raggiunto." },
        pitfalls: ["Un timer non dimostra che il processo fisico sia davvero terminato.", "Prevedi come si esce da uno stato di arresto e chi può autorizzare il riavvio."],
        check: ["Perché si modella un automatismo con stati invece di sole istruzioni successive?", "Per rendere espliciti modi di funzionamento, condizioni di passaggio e comportamenti di arresto o anomalia."]
      }
    ]
  ];
  deepeningLessons["3bc-telecom"] = [
    [
      {
        title: "Reti in corrente continua: metodo dei nodi e delle maglie",
        objective: "Impostare un sistema di equazioni per determinare le correnti in una rete lineare.",
        paragraphs: [
          "Le leggi di Kirchhoff consentono di analizzare reti che non si riducono subito a serie e paralleli. Nel metodo dei nodi si sceglie un nodo di riferimento, si assegna un potenziale agli altri nodi e si scrive la conservazione delle correnti. Nel metodo delle maglie si assegnano correnti circolari e si impone che la somma delle tensioni lungo ciascuna maglia indipendente sia nulla.",
          "La scelta del metodo dipende dalla topologia: pochi nodi essenziali favoriscono il metodo dei nodi; poche maglie indipendenti possono rendere più rapido quello delle maglie. I versi incogniti si scelgono arbitrariamente. Un valore finale negativo indica che il verso reale è opposto, non che si debba cambiare il segno a metà del procedimento.",
          "Prima di risolvere, controlla che le equazioni siano indipendenti e coerenti con i segni. Dopo il calcolo verifica le correnti ai nodi e le tensioni alle maglie; confronta inoltre la potenza fornita dai generatori con quella assorbita dai componenti. Questi controlli intercettano errori di algebra e di unità."
        ],
        formula: ["KCL: Σik = 0", "KVL: Σvk = 0", "Ohm: vR = R·iR"],
        procedure: ["Scegli riferimento e versi delle correnti.", "Scrivi una KCL per ogni nodo indipendente oppure una KVL per ogni maglia indipendente.", "Aggiungi le relazioni v=Ri dei resistori.", "Risolvi il sistema e verifica i bilanci."],
        example: "Due rami resistivi da 1 kΩ e 2 kΩ collegano un nodo a massa; un generatore ideale impone 6 V sul nodo superiore. La tensione sul resistore da 2 kΩ è la stessa del nodo.",
        worked: ["La corrente nel ramo da 1 kΩ è 6/1000 = 6 mA.", "La corrente nel ramo da 2 kΩ è 6/2000 = 3 mA.", "La sorgente fornisce complessivamente 9 mA; la KCL è rispettata."],
        practice: { question: "In un nodo entrano 12 mA e ne escono 5 mA e una corrente incognita. Quanto vale la corrente incognita uscente?", answer: "KCL: 12−5−Ix=0, quindi Ix=7 mA. Se il verso fosse stato scelto entrante, il risultato sarebbe −7 mA." },
        pitfalls: ["Mantenere coerenti versi e convenzione dei segni in tutte le equazioni.", "Non scrivere un'equazione ridondante se la somma di quelle precedenti la rende dipendente."],
        check: ["Che cosa significa ottenere una corrente di ramo negativa?", "Che il verso reale della corrente è opposto al verso di riferimento assunto nel disegno."]
      },
      {
        title: "Partitori sotto carico ed equivalenti di Thévenin",
        objective: "Prevedere come il carico modifica la tensione d'uscita e usare un equivalente a due morsetti.",
        paragraphs: [
          "Il partitore resistivo ideale è calcolato assumendo che il carico non assorba corrente significativa. Collegando un carico in parallelo al resistore d'uscita, la resistenza equivalente del ramo diminuisce e la tensione d'uscita cambia. Per capire la variazione è utile guardare la resistenza vista dai morsetti del carico.",
          "L'equivalente di Thévenin sostituisce una rete lineare vista da due morsetti con un generatore Vth in serie a una resistenza Rth. Vth è la tensione a vuoto; Rth si determina annullando i generatori indipendenti ideali oppure dal rapporto tra tensione a vuoto e corrente di cortocircuito, quando applicabile. Le sorgenti dipendenti richiedono una procedura specifica.",
          "Dopo aver collegato RL, la corrente vale Vth/(Rth+RL). Il modello equivalente semplifica il calcolo per più carichi, ma descrive il comportamento ai morsetti soltanto nelle condizioni lineari del circuito originale. Componenti non lineari e limiti di potenza restano da verificare."
        ],
        formula: ["Vout a vuoto = Vin·R₂/(R₁+R₂)", "Vth = Voc", "IL = Vth/(Rth + RL)"],
        procedure: ["Scegli i due morsetti del carico.", "Calcola tensione a vuoto Vth.", "Calcola la resistenza vista dai morsetti Rth.", "Collega RL all'equivalente e verifica potenza e limiti."],
        example: "Un generatore equivalente ha Vth=12 V e Rth=1 kΩ; un carico RL=1 kΩ riceve metà della tensione a vuoto.",
        worked: ["La resistenza totale è 1 kΩ+1 kΩ=2 kΩ.", "La corrente è 12/2000=6 mA.", "La tensione sul carico è 6 mA·1 kΩ=6 V."],
        practice: { question: "Se il carico diventa 9 kΩ mantenendo Vth=12 V e Rth=1 kΩ, quale tensione riceve?", answer: "V_L = 12·9/(1+9)=10,8 V, usando resistenze espresse nella stessa unità. Il carico più elevato assorbe meno corrente e la tensione si avvicina al valore a vuoto." },
        pitfalls: ["Il partitore non caricato non predice l'uscita quando il carico è comparabile con R₂.", "Per calcolare Rth si spengono solo le sorgenti indipendenti secondo il modello, non si eliminano arbitrariamente le sorgenti dipendenti."],
        check: ["Che cosa rappresenta Vth?", "La tensione a vuoto presente ai morsetti della rete equivalente."]
      }
    ],
    [
      {
        title: "Multiplexer, decoder e display: dal codice all'uscita",
        objective: "Seguire le linee di selezione di un multiplexer e il rapporto tra codice binario e uscite decodificate.",
        paragraphs: [
          "Un multiplexer collega all'uscita uno tra più ingressi. Per 2ⁿ ingressi servono n linee di selezione; la tabella funzionale stabilisce quale codice seleziona ciascun canale. Un decoder svolge una funzione diversa: interpreta un codice d'ingresso e attiva una delle uscite, eventualmente con abilitazioni e uscite attive basse.",
          "Codificatori e decoder dipendono dalle convenzioni dei livelli. Un decoder BCD-sette segmenti, per esempio, deve essere compatibile con il tipo di display, anodo o catodo comune. Corrente dei LED, resistenze e polarità sono parte del progetto elettrico, non dettagli puramente logici.",
          "Per verificare un circuito si scrive la corrispondenza codice-uscita e si provano combinazioni rappresentative, comprese quelle non valide. I codici fuori dal dominio previsto vanno trattati come specifica: possono essere ignorati, segnalati o portare a una condizione definita."
        ],
        formula: ["multiplexer con 2ⁿ ingressi → n selettori", "decoder n→2ⁿ uscite (se tutte le combinazioni sono usate)"],
        procedure: ["Numera ingressi e selettori.", "Costruisci la tabella di selezione.", "Verifica polarità attiva e pin di abilitazione.", "Dimensiona interfaccia, display e correnti d'uscita."],
        example: "Un MUX 4:1 riceve D0=0, D1=1, D2=0, D3=1. Con selettori S1S0=10, l'uscita seleziona D2 e vale 0.",
        worked: ["Interpreta 10 binario come indice 2.", "Segui la tabella del componente: S1S0=10 corrisponde a D2.", "Leggi D2=0; quindi Y=0, salvo eventuale ingresso di abilitazione disattivo."],
        practice: { question: "Quanti selettori servono in un multiplexer 8:1?", answer: "Tre, perché 2³=8. Una tabella completa contiene otto codici di selezione." },
        pitfalls: ["Non confondere un multiplexer, che sceglie un ingresso, con un decoder, che attiva un'uscita.", "Controllare se un ingresso di abilitazione o un'uscita è attivo basso."],
        check: ["Quanti ingressi sceglie un MUX con tre linee di selezione?", "Uno tra otto ingressi."]
      },
      {
        title: "Temporizzazione digitale: clock, setup, hold e rimbalzo",
        objective: "Interpretare i vincoli temporali di un flip-flop e riconoscere transizioni spurie agli ingressi.",
        paragraphs: [
          "Un flip-flop campiona l'ingresso in corrispondenza del fronte di clock previsto. Il dato deve essere stabile per un intervallo prima del fronte, detto setup, e dopo il fronte, detto hold. Se il vincolo non è rispettato, l'uscita può diventare imprevedibile o instabile per un tempo; nei sistemi sincronizzati si controlla il percorso combinatorio tra registri.",
          "Un pulsante meccanico non produce necessariamente un solo fronte: i contatti possono aprire e chiudere più volte durante la pressione. Il rimbalzo può essere interpretato come più impulsi e far avanzare un contatore più volte. Si usano antirimbalzo hardware o software, scelti in base ai tempi e alla funzione.",
          "Il diagramma temporale mostra la relazione fra clock, dati, reset e uscite. Va letto da sinistra a destra, verificando quale fronte aggiorna la memoria e quando cambia l'uscita. Il reset può essere sincrono o asincrono e attivo alto o basso: si consulta il datasheet prima di applicarlo."
        ],
        formula: ["dato stabile: tsetup prima del fronte", "dato stabile: thold dopo il fronte", "periodo clock T = 1/fclock"],
        procedure: ["Individua fronte attivo e polarità del reset.", "Controlla finestre di setup e hold dal datasheet.", "Verifica la durata minima degli impulsi.", "Filtra o sincronizza ingressi asincroni e meccanici."],
        example: "Un pulsante collegato direttamente al clock di un contatore può generare più fronti per una sola pressione, facendo incrementare il conteggio di più unità.",
        worked: ["Osserva il segnale con l'oscilloscopio durante una pressione.", "Confronta le oscillazioni con l'ingresso di clock del componente.", "Inserisci un circuito antirimbalzo e verifica che ogni azione generi un solo fronte valido."],
        practice: { question: "Perché un pulsante non è una sorgente di clock affidabile senza trattamento?", answer: "Per il rimbalzo dei contatti, che genera fronti multipli, e per il fatto che la transizione è asincrona rispetto al clock del circuito." },
        pitfalls: ["Non presumere che «un clic» corrisponda elettricamente a un singolo fronte.", "Non confondere tempo di propagazione, setup e hold: sono vincoli distinti."],
        check: ["Che cosa descrive il tempo di setup?", "L'intervallo minimo in cui il dato deve essere stabile prima del fronte attivo."]
      }
    ],
    [
      {
        title: "Valore efficace, fase e misura di segnali sinusoidali",
        objective: "Calcolare periodo, frequenza e valori efficaci e confrontare fase e ampiezza di due segnali.",
        paragraphs: [
          "Un segnale sinusoidale è descritto da ampiezza, frequenza e fase iniziale. Il valore picco-picco è la differenza tra massimo e minimo; il valore efficace è quello della tensione continua che produrrebbe la stessa potenza su un resistore. Per una sinusoide pura il valore efficace si ricava dal picco, ma la relazione non vale automaticamente per qualsiasi forma d'onda.",
          "La frequenza è l'inverso del periodo. Due segnali della stessa frequenza possono essere sfasati; il ritardo temporale tra punti omologhi rappresenta una frazione del periodo. Si indica quale segnale anticipa e si mantiene la stessa convenzione in disegno e calcolo.",
          "L'oscilloscopio mostra tensione rispetto al tempo; la scala verticale e quella orizzontale determinano i valori ricavati. Prima di leggere, controlla sonda ×1 o ×10, accoppiamento AC/DC, riferimento di massa e trigger. Un errore di attenuazione della sonda moltiplica sistematicamente la misura."
        ],
        formula: ["T = 1/f", "Veff = Vp/√2 (sinusoide)", "φ = 360°·Δt/T"],
        procedure: ["Leggi scale e rapporto della sonda.", "Misura più periodi e dividi il tempo totale.", "Ricava Vp o Vpp secondo il dato richiesto.", "Per due canali misura Δt e specifica anticipo o ritardo."],
        example: "Una sinusoide ha Vpp=8 V e T=2 ms. L'ampiezza di picco è 4 V, il valore efficace è circa 2,83 V e la frequenza è 500 Hz.",
        worked: ["Vp=Vpp/2=4 V.", "Veff=4/√2≈2,83 V.", "f=1/0,002=500 Hz."],
        practice: { question: "Due segnali hanno periodo 1 ms e il secondo ritarda di 0,25 ms. Qual è lo sfasamento?", answer: "φ=360°·0,25/1=90°. Scrivi che il secondo segnale è in ritardo di 90° rispetto al primo." },
        pitfalls: ["Non chiamare Vpp «ampiezza di picco»: per una sinusoide simmetrica Vp=Vpp/2.", "La relazione Veff=Vp/√2 vale per una sinusoide, non per una forma d'onda arbitraria."],
        check: ["Che cosa rappresenta il valore efficace?", "Il valore continuo che dissiperebbe la stessa potenza media su un resistore."]
      },
      {
        title: "Oscilloscopio e generatore: impostare una misura ripetibile",
        objective: "Preparare strumenti, collegamenti e registrazioni per una misura di laboratorio ripetibile.",
        paragraphs: [
          "Il generatore di funzioni ha impedenza d'uscita e può visualizzare l'ampiezza prevista per un carico specifico. Se il carico effettivo è diverso, l'ampiezza ai morsetti può non coincidere con quella indicata sul display. Anche terminazione, cavo e sonda possono alterare la forma d'onda.",
          "La sonda passiva attenua il segnale e il suo selettore deve corrispondere all'impostazione del canale dell'oscilloscopio. La massa della sonda è collegata al riferimento dello strumento: collegarla a un nodo che non può essere messo a terra può cortocircuitare il circuito. Si seguono sempre le procedure del laboratorio e le indicazioni del docente.",
          "Una misura ripetibile riporta strumento, portata, accoppiamento, rapporto sonda, frequenza, forma e ampiezza del generatore, punto di collegamento e incertezza di lettura. Il dato grezzo va distinto dal valore calcolato e dal valore atteso. Salvare una schermata senza le impostazioni non basta a documentare la prova."
        ],
        formula: ["Vmisurata = lettura · rapporto sonda configurato", "frequenza del generatore verificata: f = 1/T"],
        procedure: ["Disattiva l'uscita prima di collegare il circuito.", "Controlla massa, attenuazione sonda e accoppiamento.", "Imposta scala e trigger per una traccia stabile.", "Registra condizioni, unità, letture e immagine con le impostazioni."],
        example: "La sonda è su ×10, ma il canale è configurato ×1: il valore mostrato può essere dieci volte inferiore a quello reale.",
        worked: ["Controlla il selettore fisico ×10.", "Imposta il fattore ×10 nel menu del canale o correggi il calcolo documentando il fattore.", "Applica un segnale di riferimento noto e controlla che la lettura sia coerente."],
        practice: { question: "Quali dati servono per permettere a un compagno di ripetere la misura di frequenza?", answer: "Schema e punto di misura, generatore e forma d'onda, collegamento e impostazioni, base dei tempi, numero di periodi letti, unità e calcolo della frequenza." },
        pitfalls: ["Non collegare la clip di massa senza aver identificato il riferimento elettrico.", "Non confondere la risoluzione dello schermo con l'accuratezza dello strumento."],
        check: ["Perché il rapporto di attenuazione della sonda deve essere coerente con il canale?", "Perché l'oscilloscopio applica quel fattore per convertire la tensione letta nella tensione reale."]
      }
    ],
    [
      {
        title: "Catena di comunicazione: codifica, trasmissione e ricezione",
        objective: "Seguire l'informazione attraverso i blocchi funzionali e distinguere segnale informativo e portante.",
        paragraphs: [
          "Una catena di comunicazione comprende sorgente, trasduttore, elaborazione o codifica, trasmettitore, canale, ricevitore e destinazione. Non tutte le tecnologie implementano ogni blocco nello stesso modo, ma la separazione aiuta a individuare dove si verificano attenuazione, rumore, distorsione o errori.",
          "Il trasduttore trasforma la grandezza fisica in un segnale elettrico; la codifica rappresenta l'informazione secondo regole; la modulazione adatta un segnale a un canale modificando un parametro di una portante. Il ricevitore compie le operazioni necessarie in senso inverso, ma rumore e limiti possono impedire una ricostruzione perfetta.",
          "Quando analizzi un guasto, non saltare direttamente alla conclusione che «la rete non funziona». Verifica alimentazione, livello all'origine, continuità del canale, sincronizzazione e risposta del ricevitore. Ogni misura va riferita a un punto preciso della catena."
        ],
        formula: ["informazione → codifica → trasmettitore → canale → ricevitore → informazione"],
        procedure: ["Definisci quale informazione deve arrivare.", "Individua trasformazioni e interfacce lungo la catena.", "Scegli i punti di misura e il livello atteso.", "Confronta ingresso e uscita separando attenuazione, rumore e distorsione."],
        example: "In una comunicazione vocale, il microfono produce un segnale elettrico, il trasmettitore lo adatta al mezzo e il ricevitore ricostruisce un segnale che l'altoparlante converte in suono.",
        worked: ["La sorgente è la voce.", "Il microfono è il trasduttore d'ingresso.", "Il canale introduce perdite e disturbi.", "L'altoparlante è il trasduttore d'uscita verso l'ascoltatore."],
        practice: { question: "In quale punto conviene misurare per distinguere un problema di trasmettitore da uno del canale?", answer: "Confronta il segnale all'uscita del trasmettitore e quello all'ingresso del ricevitore, se i punti sono accessibili e le misure sono sicure e compatibili." },
        pitfalls: ["Non confondere portante e informazione: la portante è il supporto modulato.", "Specificare sempre punto, unità e riferimento della misura."],
        check: ["Qual è la funzione del canale?", "Trasferire il segnale tra trasmettitore e ricevitore, introducendo caratteristiche e possibili degradazioni."]
      },
      {
        title: "Bilancio in decibel, dBm e margine del collegamento",
        objective: "Calcolare livelli relativi e assoluti mantenendo coerenti riferimenti e punti della catena.",
        paragraphs: [
          "Il decibel esprime un rapporto logaritmico: per potenze si usa dieci volte il logaritmo del rapporto; per tensioni si usa venti volte solo quando le impedenze di riferimento sono uguali. Un valore in dB non è una potenza assoluta. dBm è invece un livello di potenza riferito a 1 mW.",
          "In una catena si possono sommare guadagni e attenuazioni espressi in dB, purché si segua il percorso del segnale e si usino riferimenti coerenti. Una perdita ha segno negativo se è espressa come contributo al livello; talvolta le schede riportano l'attenuazione come numero positivo da sottrarre. Dichiarare la convenzione evita errori.",
          "Il margine confronta il livello ricevuto previsto con la soglia minima del ricevitore. Un bilancio appena positivo non garantisce un collegamento affidabile: si considerano variazioni, tolleranze e condizioni ambientali. La stima si verifica con misure e dati tecnici."
        ],
        formula: ["Gₚ(dB)=10log₁₀(P₂/P₁)", "Gᵥ(dB)=20log₁₀(V₂/V₁) a impedenza uguale", "dBm=10log₁₀(P/1mW)"],
        procedure: ["Indica livello di partenza e unità.", "Aggiungi i guadagni e sottrai le perdite lungo il percorso.", "Confronta il livello finale con la sensibilità.", "Calcola e interpreta il margine."],
        example: "Un trasmettitore fornisce 0 dBm, l'amplificatore guadagna 15 dB, il cavo perde 6 dB e i connettori 2 dB: il livello stimato è 7 dBm.",
        worked: ["P_rx = 0+15−6−2 = 7 dBm.", "Se la sensibilità è −80 dBm, il margine ideale è 87 dB.", "Il margine reale va ridotto considerando fading, interferenze, variazioni e requisiti del sistema."],
        practice: { question: "Una potenza di 10 mW corrisponde a quanti dBm?", answer: "10log₁₀(10 mW/1 mW)=10 dBm. Il riferimento di 1 mW è incluso nella definizione di dBm." },
        pitfalls: ["Non sommare dBm come se fossero potenze indipendenti: per sommare potenze assolute si converte in unità lineari.", "La formula di tensione in dB richiede impedenze uguali o una convenzione definita."],
        check: ["Che differenza c'è tra dB e dBm?", "dB esprime un rapporto; dBm esprime un livello di potenza riferito a 1 mW."]
      }
    ]
  ];
  deepeningLessons["4b-telecom"] = [
    [
      {
        title: "Spettro, armoniche e banda utile",
        objective: "Interpretare componenti spettrali e collegarle alla forma d'onda e alla banda del circuito.",
        paragraphs: [
          "Nel dominio del tempo si osserva come il segnale varia; nel dominio della frequenza si descrivono le componenti sinusoidali che lo compongono. Una sinusoide ideale ha una sola riga spettrale, mentre forme non sinusoidali contengono armoniche. Un'onda quadra simmetrica ideale presenta armoniche dispari, con ampiezza che diminuisce al crescere dell'ordine.",
          "La banda utile dipende dalle prestazioni richieste e dal contenuto informativo. Limitare troppo la banda può smussare i fronti o attenuare parti dello spettro; una banda eccessiva può ammettere rumore. Frequenza portante, banda del segnale modulante e banda del canale sono concetti distinti.",
          "Per osservare lo spettro si usa uno strumento o un'analisi numerica con frequenza di campionamento, durata della finestra e risoluzione adeguate. Una registrazione breve distingue male frequenze vicine; il leakage distribuisce energia tra righe se la finestra non contiene un numero intero di periodi o non viene trattata correttamente."
        ],
        formula: ["onda quadra ideale: f₀, 3f₀, 5f₀, ...", "Δf ≈ 1/Tosservazione", "B = fmax − fmin"],
        procedure: ["Osserva la forma nel tempo e identifica periodicità e fronti.", "Indica la fondamentale e cerca armoniche.", "Definisci la banda necessaria per l'applicazione.", "Controlla durata d'acquisizione e risoluzione dello spettro."],
        example: "Un'onda quadra a 1 kHz ha periodo 1 ms e contiene componenti a 1, 3, 5 kHz e successive nel modello ideale.",
        worked: ["La fondamentale è f₀=1 kHz.", "Le prime armoniche dispari sono 3 kHz e 5 kHz.", "Un filtro che lasci passare solo 1 kHz rende la forma più sinusoidale e attenua i fronti."],
        practice: { question: "Per distinguere due righe spettrali separate di 20 Hz, quanto deve essere circa la durata minima dell'osservazione?", answer: "La risoluzione teorica è dell'ordine di 1/T. Serve quindi T circa 1/20=0,05 s o maggiore; in pratica influiscono finestra, rumore e metodo di stima." },
        pitfalls: ["Non identificare la banda del canale con la sola frequenza fondamentale.", "La risoluzione in frequenza migliora aumentando la durata d'osservazione, non solo il numero di cifre sullo schermo."],
        check: ["Perché un'onda quadra ha più componenti spettrali di una sinusoide?", "Perché i fronti ripidi richiedono armoniche oltre la fondamentale."]
      },
      {
        title: "Filtri RC: frequenza di taglio e risposta reale",
        objective: "Calcolare la frequenza di taglio di un filtro RC del primo ordine e interpretarne il comportamento.",
        paragraphs: [
          "Un filtro passa-basso RC lascia passare meglio le variazioni lente e attenua quelle più rapide; scambiando posizione di R e C si ottiene una configurazione passa-alto. La frequenza di taglio è il punto in cui il modulo è pari a 1/√2 del valore di banda passante, cioè circa −3 dB. Non è un muro: oltre il taglio l'attenuazione cresce gradualmente.",
          "La costante di tempo τ=RC determina la rapidità del circuito. Nel passa-basso il condensatore si carica attraverso la resistenza; aumentando R o C si abbassa la frequenza di taglio. Carico d'uscita e impedenza dello strumento possono modificare la risposta teorica, perciò lo schema va analizzato con il carico collegato.",
          "Per misurare la risposta si applica una sinusoide di ampiezza costante e si registrano ingresso e uscita a frequenze distribuite sotto, vicino e sopra il taglio. Si calcolano guadagno e fase, poi si confrontano con il modello. Una sola misura al taglio non descrive l'intera curva."
        ],
        formula: ["τ = R·C", "fc = 1/(2πRC)", "|H(jω)|passa-basso = 1/√[1+(ωRC)²]"],
        procedure: ["Annota R e C con prefissi corretti.", "Calcola τ e fc.", "Scegli frequenze di prova inferiori, prossime e superiori a fc.", "Misura Vin e Vout senza cambiare ampiezza del generatore."],
        example: "Con R=10 kΩ e C=10 nF, la frequenza di taglio è circa 1,59 kHz.",
        worked: ["RC=10 000·10·10⁻⁹=10⁻⁴ s.", "fc=1/(2π·10⁻⁴)≈1592 Hz.", "A fc il guadagno ideale è 0,707, cioè circa −3 dB rispetto alla banda passante."],
        practice: { question: "Se la capacità raddoppia e la resistenza resta invariata, come cambia fc?", answer: "fc si dimezza perché è inversamente proporzionale a RC." },
        pitfalls: ["−3 dB corrisponde a circa 0,707 in tensione solo alle condizioni d'impedenza previste.", "Considera il carico: può alterare la resistenza equivalente e quindi il taglio."],
        check: ["Come si modifica fc aumentando C?", "Diminuisce in proporzione inversa: raddoppiando C, fc si dimezza."]
      }
    ],
    [
      {
        title: "Linee di trasmissione: impedenza, onde incidenti e riflessioni",
        objective: "Calcolare il coefficiente di riflessione e spiegare gli effetti del disadattamento.",
        paragraphs: [
          "Quando una linea è sufficientemente lunga rispetto alla lunghezza d'onda, tensione e corrente non sono uguali in ogni punto e istante: il segnale si propaga come onda. L'impedenza caratteristica Z0 descrive il rapporto tra tensione e corrente dell'onda progressiva in una linea ideale. La terminazione ZL determina quanta energia viene assorbita e quanta torna verso la sorgente.",
          "Se ZL=Z0, il coefficiente di riflessione è idealmente nullo. Se il carico è aperto la riflessione di tensione è positiva; se è un cortocircuito è negativa. Nei casi intermedi l'onda riflessa si somma a quella incidente e può creare massimi e minimi lungo la linea.",
          "La riflessione si osserva con discontinuità, ringing e sovraelongazioni. Nei segnali digitali i fronti rapidi contengono frequenze elevate e possono richiedere attenzione anche se la frequenza di ripetizione è bassa. Terminazione, lunghezza, connettori e impedenza dello strumento vanno considerati insieme."
        ],
        formula: ["Γ = (ZL − Z0)/(ZL + Z0)", "ROS = (1+|Γ|)/(1−|Γ|)", "ZL=Z0 → Γ=0"],
        procedure: ["Leggi Z0 e ZL dai dati del collegamento.", "Calcola Γ mantenendo le unità di impedenza coerenti.", "Interpreta segno e modulo della riflessione.", "Verifica la terminazione e osserva la forma d'onda ai punti previsti."],
        example: "Una linea da 50 Ω termina su 75 Ω. Il disadattamento produce una riflessione di tensione positiva.",
        worked: ["Γ=(75−50)/(75+50)=25/125=0,20.", "Il modulo della riflessione è 0,20, cioè il 20% dell'onda incidente in tensione.", "La potenza riflessa idealizzata è |Γ|²=0,04, pari al 4%."],
        practice: { question: "Qual è Γ per una linea Z0=75 Ω terminata su 75 Ω?", answer: "Γ=(75−75)/(75+75)=0. In condizioni ideali non c'è onda riflessa dal carico." },
        pitfalls: ["Non confondere coefficiente di riflessione di tensione e percentuale di potenza: la potenza dipende dal quadrato del modulo.", "Un cavo collegato a un oscilloscopio può essere terminato in modo diverso a seconda dell'impedenza d'ingresso e dell'accessorio usato."],
        check: ["Che cosa succede idealmente quando ZL=Z0?", "Il carico è adattato e il coefficiente di riflessione è zero."]
      },
      {
        title: "Fibra ottica: dispersione e budget di potenza",
        objective: "Completare un bilancio ottico includendo attenuazione distribuita, giunzioni e margine.",
        paragraphs: [
          "La fibra trasporta luce nel nucleo; il sistema comprende trasmettitore ottico, tratta, connettori e ricevitore. La potenza si esprime spesso in dBm e le perdite in dB, così i contributi possono essere sommati algebricamente. L'attenuazione distribuita dipende da lunghezza d'onda e fibra; le giunzioni introducono perdite localizzate.",
          "Un collegamento può fallire anche se la potenza ricevuta è sufficiente, qualora la dispersione allarghi gli impulsi e provochi sovrapposizione. Modalità, lunghezza, sorgente e velocità di trasmissione influenzano la dispersione. Il budget di potenza e il budget temporale sono verifiche complementari.",
          "Il margine di progetto copre incertezze di componenti, contaminazione, invecchiamento e riparazioni. Non si attribuisce un valore universale: si usa la specifica del progetto e del costruttore. Pulizia e raggio di curvatura sono condizioni pratiche importanti, ma vanno controllate secondo procedure e strumenti adatti."
        ],
        formula: ["P_rx = P_tx − αL − ΣLconnettori − ΣLgiunzioni", "margine = P_rx − sensibilità minima"],
        procedure: ["Individua unità e lunghezza d'onda della specifica.", "Somma le perdite distribuite e localizzate.", "Confronta P_rx con la sensibilità.", "Verifica separatamente dispersione, velocità e margine."],
        example: "Un trasmettitore fornisce −2 dBm. La fibra perde 0,35 dB/km per 8 km; quattro connessioni perdono 0,4 dB ciascuna.",
        worked: ["Perdita fibra: 0,35·8=2,8 dB.", "Perdita connessioni: 4·0,4=1,6 dB.", "P_rx stimata = −2−2,8−1,6=−6,4 dBm, prima del margine di progetto."],
        practice: { question: "Se la sensibilità minima è −10 dBm, qual è il margine nominale del collegamento dell'esempio?", answer: "−6,4−(−10)=3,6 dB. La sufficienza del margine va giudicata rispetto ai requisiti e alle tolleranze previste, non solo dal segno positivo." },
        pitfalls: ["Non sommare dBm con dB senza distinguere livello assoluto e perdita relativa.", "Un budget di potenza soddisfatto non dimostra che la dispersione consenta la velocità richiesta."],
        check: ["Quali sono le due verifiche principali di un collegamento ottico?", "Budget di potenza e qualità temporale del segnale, inclusi gli effetti della dispersione."]
      }
    ],
    [
      {
        title: "Modulazione AM: indice, inviluppo e spettro",
        objective: "Calcolare l'indice di modulazione AM e riconoscere le componenti laterali.",
        paragraphs: [
          "Nella modulazione di ampiezza l'informazione modifica l'ampiezza istantanea della portante. Per una modulante sinusoidale il rapporto tra ampiezza della modulante e ampiezza della portante determina l'indice m. L'inviluppo della portante riproduce la modulante se il sistema è lineare e non è sovramodulato.",
          "Con m<1 l'inviluppo non si annulla; con m=1 si raggiunge la modulazione al 100%; con m>1 l'inviluppo si incrocia e un rivelatore d'inviluppo semplice produce distorsione. Lo spettro contiene portante e due bande laterali, a fc−fm e fc+fm per una modulante singola.",
          "La banda AM a doppia banda laterale è circa due volte la massima frequenza modulante. La potenza della portante non trasporta da sola l'informazione e la distribuzione di potenza dipende dall'indice. Nel laboratorio si osservano portante, inviluppo e spettro distinguendo valori di picco da valori efficaci."
        ],
        formula: ["m = (Vmax − Vmin)/(Vmax + Vmin)", "fUSB = fc + fm", "fLSB = fc − fm", "BAM ≈ 2·fm(max)"],
        procedure: ["Misura Vmax e Vmin dell'inviluppo.", "Calcola m e verifica che sia nell'intervallo previsto.", "Individua portante e bande laterali.", "Confronta spettro e segnale demodulato."],
        example: "L'inviluppo varia tra 6 V e 2 V: l'indice di modulazione vale 0,5.",
        worked: ["m=(6−2)/(6+2)=4/8=0,5.", "La modulazione è al 50% nel modello considerato.", "Se fc=100 kHz e fm=3 kHz, le bande laterali sono 97 e 103 kHz."],
        practice: { question: "Con Vmax=9 V e Vmin=1 V, qual è m?", answer: "m=(9−1)/(9+1)=0,8. L'indice è inferiore a 1, quindi non c'è sovramodulazione ideale." },
        pitfalls: ["Non calcolare m come Vmax/Vmin.", "Le due bande laterali non vanno confuse con due portanti indipendenti."],
        check: ["Che cosa accade all'inviluppo AM quando m supera 1?", "Si sovramodula e l'inviluppo si incrocia, causando distorsione nella rivelazione semplice."]
      },
      {
        title: "Da analogico a digitale: catena PCM e dimensionamento del flusso",
        objective: "Ordinare filtraggio, campionamento, quantizzazione e codifica e calcolare il bit rate PCM.",
        paragraphs: [
          "La conversione PCM comincia limitando la banda con un filtro anti-alias. Il campionatore misura il segnale a intervalli regolari; il quantizzatore associa ogni misura a uno dei livelli disponibili; il codificatore rappresenta il livello con una parola binaria. Ricevitore e trasmettitore devono concordare frequenza, numero di bit, codifica e sincronizzazione.",
          "Con N bit si hanno 2ᴺ livelli nominali. Aumentare N riduce il passo di quantizzazione ma aumenta il flusso di bit e richiede maggiore capacità di memoria e trasmissione. L'errore di quantizzazione dipende anche dalla scala e dal segnale; clipping avviene quando il segnale supera il fondo scala e non si risolve con più campioni.",
          "Il flusso PCM grezzo di più canali si calcola moltiplicando frequenza di campionamento, bit per campione e numero di canali. A questo possono aggiungersi sincronizzazione, codici di linea, intestazioni e protezione d'errore. Perciò il bit rate fisico può superare quello informativo."
        ],
        formula: ["fs > 2·fmax (con anti-alias)", "Δ ≈ VFS/2ᴺ", "Rb = fs·Nbit·Ncanali"],
        procedure: ["Definisci banda massima e filtro.", "Scegli fs e risoluzione N.", "Calcola codici e passo di quantizzazione.", "Calcola il flusso grezzo e aggiungi overhead se richiesto."],
        example: "Audio mono campionato a 8 kHz con 8 bit per campione genera 64 kbit/s grezzi.",
        worked: ["Rb=8000 campioni/s·8 bit/campione·1 canale.", "Le unità campione si cancellano e resta bit/s.", "Rb=64 000 bit/s=64 kbit/s, senza overhead."],
        practice: { question: "Qual è il bit rate PCM grezzo di due canali a 16 kHz con 12 bit per campione?", answer: "Rb=16 000·12·2=384 000 bit/s=384 kbit/s, prima di eventuali bit di servizio." },
        pitfalls: ["Non dimenticare il numero di canali.", "Il campionamento non elimina clipping e quantizzazione; sono fenomeni differenti."],
        check: ["In quale ordine avvengono le fasi principali della conversione?", "Filtraggio anti-alias, campionamento, quantizzazione e codifica."]
      }
    ],
    [
      {
        title: "Modulazione FM: deviazione, indice e banda",
        objective: "Distinguere modulazione di frequenza e di ampiezza e stimare la banda FM con la regola di Carson.",
        paragraphs: [
          "Nella modulazione FM l'informazione varia la frequenza istantanea della portante, mentre l'ampiezza ideale resta costante. L'ampiezza della variazione di frequenza è la deviazione di picco Δf; il rapporto tra deviazione e massima frequenza modulante definisce l'indice di modulazione β. Una modulante più ampia aumenta la deviazione, mentre una modulante più rapida modifica la distanza delle componenti spettrali.",
          "Lo spettro FM contiene la portante e coppie di bande laterali distanziate di multipli della frequenza modulante. In generale non è limitato a una sola coppia: le componenti più lontane diventano progressivamente meno significative in funzione dell'indice. La regola di Carson fornisce una stima pratica della banda occupata, non un confine assoluto dello spettro.",
          "Un modulatore FM converte il segnale informativo in variazione di frequenza; il ricevitore usa un discriminatore o un altro demodulatore per ricostruirlo. L'ampiezza costante facilita la limitazione del rumore d'ampiezza, ma non elimina interferenze, rumore di fase o i vincoli di banda e sensibilità."
        ],
        formula: ["β = Δf/fm", "BFM ≈ 2(Δf + fm(max))  (regola di Carson)"],
        procedure: ["Individua la massima frequenza modulante e la deviazione di picco.", "Calcola l'indice β usando unità coerenti.", "Stima la banda con la regola di Carson.", "Confronta la stima con il canale assegnato e con le specifiche del sistema."],
        example: "Un segnale con fm(max)=3 kHz e deviazione Δf=15 kHz ha β=5 e una banda stimata di circa 36 kHz.",
        worked: ["β=15/3=5.", "BFM≈2(15+3) kHz.", "La stima è 36 kHz; la verifica reale considera maschere spettrali e requisiti normativi."],
        practice: { question: "Con deviazione di 5 kHz e frequenza modulante massima di 2 kHz, quale banda si stima con Carson?", answer: "BFM≈2(5+2) kHz=14 kHz. È una stima ingegneristica della banda significativa, non la larghezza matematica totale dello spettro." },
        pitfalls: ["Non confondere la deviazione di frequenza Δf con la frequenza della portante.", "La regola di Carson è un'approssimazione pratica e non afferma che fuori banda non esista energia."],
        check: ["Quali grandezze determinano la stima della banda FM con Carson?", "La deviazione di picco e la massima frequenza del segnale modulante."]
      },
      {
        title: "Telefonia e multiplazione: suddividere una risorsa trasmissiva",
        objective: "Confrontare multiplazione a divisione di frequenza e di tempo e dimensionare un flusso digitale elementare.",
        paragraphs: [
          "Una rete telefonica deve trasferire più comunicazioni mantenendo separati i flussi e condividendo i mezzi trasmissivi. La multiplazione combina più canali su una risorsa comune; la demultiplazione ricostruisce i flussi all'estremità ricevente. Sincronizzazione, identificazione dei canali e capacità totale sono requisiti essenziali.",
          "Nella multiplazione a divisione di frequenza (FDM) ogni comunicazione occupa una banda distinta; servono bande di guardia e filtri per limitare le interferenze tra canali. Nella multiplazione a divisione di tempo (TDM) i flussi condividono la stessa risorsa in intervalli temporali diversi, organizzati in slot e spesso in trame periodiche. Per TDM la sincronizzazione stabilisce a quale canale appartiene ciascuno slot.",
          "Nei sistemi digitali la capacità richiesta dipende dal bit rate dei flussi e dall'eventuale informazione di servizio. La somma dei bit rate utili rappresenta un limite inferiore: trame, sincronismi, segnalazione e protezione d'errore aggiungono overhead. Una linea va quindi dimensionata in base al flusso lordo e alle condizioni di qualità richieste."
        ],
        formula: ["Rb,tot ≥ Σ Rb,i", "Ttrama = numero di bit per trama / Rb,tot", "efficienza = bit utili / bit trasmessi"],
        procedure: ["Elenca i flussi da trasportare e i rispettivi bit rate.", "Somma i bit rate utili.", "Aggiungi overhead, sincronizzazione e margini previsti.", "Verifica che capacità e temporizzazione della linea siano sufficienti."],
        example: "Quattro flussi telefonici digitali da 64 kbit/s richiedono almeno 256 kbit/s utili prima dei bit di trama e di servizio.",
        worked: ["Rutile=4·64 kbit/s=256 kbit/s.", "Se la trama e la segnalazione aggiungono 16 kbit/s, il flusso lordo diventa 272 kbit/s.", "Il valore effettivo va confrontato con la capacità disponibile e con la struttura di trama adottata."],
        practice: { question: "Se tre flussi da 32 kbit/s vengono multiplati e l'overhead è 12 kbit/s, qual è il bit rate minimo lordo?", answer: "3·32+12=108 kbit/s. Il calcolo presuppone che l'overhead indicato sia già il totale necessario." },
        pitfalls: ["Non identificare la capacità utile con il bit rate lordo della linea.", "In TDM, senza sincronizzazione di trama i bit possono essere assegnati al canale sbagliato."],
        check: ["Qual è la differenza essenziale tra FDM e TDM?", "FDM separa i canali in bande di frequenza; TDM li separa in intervalli temporali."]
      }
    ]
  ];
  deepeningLessons["4a-tps"] = [
    [
      {
        title: "Componenti passivi: resistori, condensatori e induttori",
        objective: "Collegare parametri, unità e comportamento essenziale dei componenti passivi.",
        paragraphs: [
          "Il resistore oppone il passaggio della corrente e dissipa energia; il condensatore immagazzina energia nel campo elettrico; l'induttore la immagazzina nel campo magnetico. I loro comportamenti dipendono dalla frequenza e dalla variazione temporale, non solo dal valore scritto sul componente.",
          "La tolleranza indica lo scostamento ammesso dal valore nominale secondo la specifica; la potenza e la tensione massime sono limiti, non valori raccomandati da raggiungere. Nei condensatori polarizzati si rispettano polarità e margine di tensione. Gli induttori hanno resistenza del filo e possono saturare secondo il materiale e la corrente.",
          "La scelta parte dalla funzione e dalle condizioni: frequenza, temperatura, tensione, corrente, potenza, dimensioni e affidabilità. Una simulazione con componenti ideali non mostra automaticamente riscaldamento, tolleranze, rumore o saturazione; si consultano curve e modelli quando il dettaglio è rilevante."
        ],
        formula: ["resistore: v=Ri", "condensatore: i=C·dv/dt", "induttore: v=L·di/dt", "energia C: E=½CV²"],
        procedure: ["Definisci la funzione del componente.", "Ricava tensione, corrente, potenza e frequenza previste.", "Controlla valori, tolleranze, polarità e rating sul datasheet.", "Verifica dissipazione e condizioni reali di montaggio."],
        example: "Un resistore da 1 kΩ è collegato a 5 V. Il modello ideale permette di stimare corrente e potenza prima della scelta definitiva.",
        worked: ["I=V/R=5/1000=5 mA.", "P=VI=5·0,005=25 mW.", "Si sceglie un componente con potenza nominale adeguata alle condizioni e alle regole di progetto, non soltanto uguale al valore teorico."],
        practice: { question: "Quanta energia immagazzina idealmente un condensatore da 100 µF caricato a 10 V?", answer: "E=½CV²=0,5·100·10⁻⁶·100=0,005 J, cioè 5 mJ." },
        pitfalls: ["La potenza nominale non indica quanta potenza il componente assorbirà in ogni circuito.", "Usa farad, microfarad e nanofarad con conversioni esplicite."],
        check: ["Quale grandezza limita la potenza dissipata da un resistore?", "La potenza dipende da tensione e corrente nel circuito e va confrontata con la potenza nominale ammessa nelle condizioni d'uso."]
      },
      {
        title: "Datasheet e piedinatura: leggere prima di montare",
        objective: "Estrarre dal datasheet piedinatura, limiti e condizioni operative di un componente.",
        paragraphs: [
          "Il datasheet identifica il componente e la versione, mostra piedinatura e contenitore, specifica parametri elettrici e condizioni di prova. Occorre distinguere valori tipici, minimi o massimi e absolute maximum ratings: questi ultimi indicano limiti da non superare, non condizioni normali di funzionamento.",
          "La piedinatura si interpreta guardando la vista dichiarata, il riferimento del pin 1 e la forma del contenitore. Un disegno visto dal lato saldature può apparire speculare rispetto al lato componenti. Prima di alimentare si confrontano marcatura reale, package, schema e orientamento.",
          "Le curve sono spesso più informative di un singolo numero. Guadagno, corrente o dissipazione possono variare con temperatura, frequenza e punto di lavoro. Nel progetto si annotano codice esatto, revisione e parametri usati per la scelta; sostituti con sigle simili non sono automaticamente equivalenti."
        ],
        formula: ["limite assoluto ≠ valore di progetto", "verifica: funzione + pinout + rating + condizioni"],
        procedure: ["Conferma sigla completa e package.", "Identifica la vista del pinout e il pin 1.", "Leggi condizioni di test, unità e rating.", "Confronta i valori con il circuito e conserva la revisione consultata."],
        example: "Due transistor nello stesso package possono avere piedinature differenti pur avendo caratteristiche nominali simili.",
        worked: ["Leggi la sigla del componente montato.", "Apri il pinout corrispondente a quel package.", "Controlla base, collettore ed emettitore rispetto allo schema.", "Prima dell'alimentazione, verifica orientamento e continuità a circuito spento."],
        practice: { question: "Perché non si sceglie il punto di lavoro usando direttamente il valore massimo assoluto?", answer: "Perché quel valore è un limite di sopravvivenza o un vincolo massimo, non una condizione garantita e affidabile di funzionamento. Si usano parametri operativi e margini." },
        pitfalls: ["Non confrontare un valore tipico con un limite massimo senza controllare le condizioni di test.", "La stessa famiglia logica o lo stesso contenitore non garantiscono identica piedinatura."],
        check: ["Che cosa va controllato prima di inserire un integrato sul circuito?", "Sigla e package, orientamento, pinout, alimentazione e limiti indicati nel datasheet."]
      }
    ],
    [
      {
        title: "Sistemi di numerazione e rappresentazione binaria",
        objective: "Convertire numeri binari e decimali e dimensionare il numero di bit.",
        paragraphs: [
          "Un numero binario usa le cifre 0 e 1, con pesi che sono potenze di due. La posizione più a destra ha peso 2⁰; procedendo a sinistra i pesi raddoppiano. In esadecimale ogni cifra rappresenta quattro bit, utile per abbreviare sequenze digitali.",
          "Con n bit senza segno si rappresentano 2ⁿ combinazioni, da 0 a 2ⁿ−1. Il numero di bit necessario dipende dal massimo codice richiesto. Per numeri con segno si adottano convenzioni come il complemento a due e l'intervallo cambia; non si applica la formula unsigned senza dichiarare la rappresentazione.",
          "La conversione si controlla ricostruendo il valore decimale dalla somma pesata. Nei circuiti reali la larghezza di bus e registri limita l'intervallo; overflow e troncamento possono modificare il risultato senza generare un avviso visibile all'utente."
        ],
        formula: ["(bₙ...b₀)₂ = Σ bᵢ·2ⁱ", "n bit unsigned: 0 ... 2ⁿ−1", "1 cifra esadecimale = 4 bit"],
        procedure: ["Numera le posizioni da 0 a partire da destra.", "Moltiplica ogni bit per il peso 2ⁱ.", "Somma i contributi non nulli.", "Controlla che il risultato rientri nella larghezza disponibile."],
        example: "Il numero 101101₂ rappresenta un valore decimale ottenuto sommando i pesi corrispondenti ai bit uguali a 1.",
        worked: ["Pesi attivi: 2⁵, 2³, 2² e 2⁰.", "Somma: 32+8+4+1=45.", "Quindi 101101₂=45₁₀; servono almeno sei bit unsigned per rappresentare 45."],
        practice: { question: "Qual è il massimo valore unsigned rappresentabile con 8 bit?", answer: "2⁸−1=255. Il codice 11111111₂ corrisponde a 255₁₀." },
        pitfalls: ["In un bus a larghezza fissa, gli zeri iniziali non cambiano il valore ma possono essere significativi per la dimensione.", "Non confondere il valore numerico con la codifica in complemento a due."],
        check: ["Quanti codici distinti può rappresentare un registro a 5 bit?", "2⁵=32 codici distinti."]
      },
      {
        title: "Dalla specifica booleana allo schema logico verificato",
        objective: "Definire ingressi e uscite, costruire una funzione logica e controllarne la realizzazione.",
        paragraphs: [
          "Una specifica funzionale deve dire che cosa rappresentano gli ingressi, quando l'uscita deve attivarsi e come si trattano combinazioni anomale. Si crea una tabella di verità prima di scegliere le porte: così si separa il requisito dalla soluzione circuitale.",
          "Dalla tabella si ricava una funzione e la si semplifica con identità booleane o una mappa di Karnaugh, se prevista. Una semplificazione è valida soltanto se conserva tutte le righe. Gli stati indifferenti si usano solo quando la specifica garantisce che quelle combinazioni non si presentano o non sono rilevanti.",
          "Lo schema si traduce in integrati, alimentazioni, collegamenti e carichi. Si simula la logica, si verifica il pinout, si inseriscono resistenze e interfacce necessarie e si prova ogni combinazione. La documentazione registra la versione dello schema e gli esiti, altrimenti una correzione successiva non è tracciabile."
        ],
        formula: ["specifica → tabella di verità → funzione → semplificazione → schema → collaudo"],
        procedure: ["Definisci simboli e polarità degli ingressi.", "Compila tutte le 2ⁿ righe della tabella.", "Ricava e semplifica la funzione.", "Confronta simulazione e misura con la tabella completa."],
        example: "Una spia di protezione deve accendersi quando il sistema è abilitato A e il sensore B rileva una condizione: Y=A·B.",
        worked: ["Tabella: 00→0, 01→0, 10→0, 11→1.", "La funzione è una porta AND a due ingressi.", "Si controllano livelli logici, alimentazione e corrente della spia; il LED si pilota tramite l'interfaccia prevista."],
        practice: { question: "Un allarme deve attivarsi se A oppure B è attivo, ma soltanto quando il sistema è abilitato E. Scrivi la funzione.", answer: "Y=E·(A+B). Prima si realizza la condizione OR, poi la si combina con l'abilitazione tramite AND." },
        pitfalls: ["Descrivere «oppure» inclusivo o esclusivo: nel linguaggio comune è ambiguo, nella logica sono funzioni diverse.", "Le uscite logiche non si usano per pilotare carichi oltre corrente e tensione ammesse."],
        check: ["Perché si prepara la tabella prima dello schema?", "Per avere un criterio verificabile per tutte le combinazioni e ridurre ambiguità nella traduzione della specifica."]
      }
    ],
    [
      {
        title: "Interfaccia sensore-controllore: livelli, pull-up e isolamento",
        objective: "Verificare la compatibilità elettrica tra uscita del sensore e ingresso del controllore.",
        paragraphs: [
          "Un sensore può fornire un contatto, un'uscita open collector, una tensione analogica o una corrente. Prima del collegamento si verificano alimentazione, tipo di uscita, polarità, livelli logici, corrente e riferimento comune. Un ingresso digitale non interpreta qualsiasi tensione come 0 o 1: usa soglie definite dal costruttore.",
          "Un'uscita open collector può portare il nodo a livello basso ma non genera da sola il livello alto; serve una resistenza di pull-up verso una tensione compatibile. Se sensore e controllore hanno alimentazioni o masse differenti, si valutano le specifiche e l'eventuale isolamento. Non si uniscono riferimenti alla cieca.",
          "Il cablaggio influenza il rumore: fili lunghi, carichi induttivi e commutazioni possono introdurre disturbi. Si seguono le indicazioni di schermatura, separazione, filtraggio e messa a terra del progetto. Le prove iniziali si fanno con alimentazione e protezioni previste, sotto supervisione."
        ],
        formula: ["uscita open collector: pull-up → livello alto", "Vingresso deve restare entro i limiti del datasheet"],
        procedure: ["Identifica il tipo d'uscita del sensore.", "Confronta livelli e alimentazioni con l'ingresso.", "Aggiungi pull-up o interfaccia solo se richiesta.", "Verifica il segnale con strumento e schema di riferimento."],
        example: "Un sensore open collector NPN può chiudere il nodo verso 0 V quando attivo; una resistenza lo porta a livello alto quando il transistor è spento.",
        worked: ["Definisci la tensione di pull-up ammessa dall'ingresso.", "Scegli la resistenza secondo corrente, tempi e specifiche del circuito.", "Misura il livello in stato attivo e inattivo prima di collegare il sistema completo."],
        practice: { question: "Perché un'uscita open collector può sembrare sempre bassa o flottante se il pull-up manca?", answer: "Perché l'uscita può solo assorbire corrente verso il riferimento e non impone il livello alto; senza pull-up il nodo non è definito quando il transistor è spento." },
        pitfalls: ["Non collegare un'uscita a 5 V a un ingresso 3,3 V senza verifica di tolleranza.", "Il colore dei fili non sostituisce la documentazione del sensore."],
        check: ["Che cosa rende definito il livello alto di un'uscita open collector?", "Una resistenza di pull-up verso una tensione compatibile."]
      },
      {
        title: "Isteresi e temporizzazione nel controllo ON-OFF",
        objective: "Scegliere due soglie e prevedere come il controllo reagisce a rumore e ritardi.",
        paragraphs: [
          "Un controllo a soglia singola commuta quando la misura attraversa un valore. Se la misura oscilla per rumore intorno alla soglia, l'uscita può commutare rapidamente. L'isteresi usa una soglia di attivazione e una di disattivazione; tra i due valori mantiene lo stato precedente.",
          "La distanza tra soglie va scelta rispetto a rumore, precisione del sensore, inerzia del processo e requisito di regolazione. Un'isteresi troppo stretta non elimina le commutazioni; una troppo ampia provoca variazioni del processo eccessive. L'esempio termico è intuitivo, ma lo stesso principio vale per livello, pressione o illuminamento.",
          "I ritardi del processo richiedono cautela: quando l'attuatore viene disattivato, la grandezza può continuare a salire o scendere per inerzia. La progettazione considera soglie, tempi e posizione del sensore e verifica la risposta con prove graduali. La soglia non sostituisce gli interblocchi o i dispositivi di sicurezza."
        ],
        formula: ["ON se x ≤ xlow", "OFF se x ≥ xhigh", "xlow < x < xhigh → conserva lo stato"],
        procedure: ["Definisci intervallo accettabile del processo.", "Stima rumore e precisione di misura.", "Scegli soglie con distanza sufficiente ma compatibile col requisito.", "Prova salita e discesa della grandezza e registra i punti di commutazione."],
        example: "Un riscaldatore si attiva sotto 18 °C e si disattiva sopra 20 °C; tra le soglie mantiene lo stato precedente.",
        worked: ["In discesa a 17,9 °C: uscita ON.", "A 19 °C: non cambia, perché la misura è nella banda.", "In salita a 20,1 °C: uscita OFF.", "Il diverso valore di commutazione nei due versi costituisce isteresi."],
        practice: { question: "Una misura oscilla tra 19,8 e 20,2 °C e la soglia singola è 20 °C. Come può aiutare un'isteresi?", answer: "Usando, per esempio, soglie di accensione e spegnimento distanziate, la sola oscillazione intorno a 20 °C non fa commutare continuamente. I valori reali vanno scelti in base al processo e ai requisiti." },
        pitfalls: ["L'isteresi riduce il chatter ma non rimuove il rumore dalla misura.", "Non scegliere soglie solo per comodità: documenta tolleranza e conseguenze sul processo."],
        check: ["Che cosa accade all'uscita dentro la banda di isteresi?", "Rimane nello stato precedente fino al superamento della soglia opposta."]
      }
    ],
    [
      {
        title: "Incertezza di misura e cifre significative",
        objective: "Stimare l'incertezza di una misura e riportare risultati senza precisione apparente.",
        paragraphs: [
          "Ogni misura è una stima accompagnata da incertezza. La risoluzione dello strumento, la taratura, il metodo, la ripetibilità e le condizioni ambientali contribuiscono in modi diversi. Ripetere la misura consente di osservare la dispersione casuale, ma non elimina un errore sistematico dovuto a strumento o procedura.",
          "La media riassume misure ripetute quando il modello statistico è appropriato; la deviazione standard descrive la dispersione. Un'incertezza strumentale non si deduce sempre dall'ultima cifra visualizzata: si consulta la specifica, che può includere percentuale della lettura e conteggi. Si mantiene distinta la risoluzione dall'accuratezza.",
          "Il risultato si riporta con unità e cifre coerenti con l'incertezza. Se si calcola una grandezza derivata, le incertezze delle variabili si propagano secondo la relazione matematica e le ipotesi di indipendenza. Nei laboratori scolastici è essenziale almeno identificare le principali fonti e non presentare risultati con decimali non giustificati."
        ],
        formula: ["media: x̄ = (Σxi)/n", "errore relativo = |xmis−xrif|/|xrif|", "percentuale = errore relativo·100%"],
        procedure: ["Esegui più letture nelle stesse condizioni.", "Calcola valore medio e dispersione.", "Consulta risoluzione e accuratezza dichiarate.", "Riporta valore, unità e incertezza con cifre compatibili."],
        example: "Tre letture sono 9,8 V, 10,0 V e 10,2 V. La media è 10,0 V, ma il risultato non dovrebbe essere descritto come esatto.",
        worked: ["Media=(9,8+10,0+10,2)/3=10,0 V.", "Le letture si distribuiscono di circa 0,2 V dal valore centrale.", "Si documentano strumento, portata, numero di letture e condizioni."],
        practice: { question: "Una misura è 9,6 V e il riferimento è 10,0 V. Qual è lo scarto percentuale assoluto?", answer: "|9,6−10,0|/10,0·100%=4%. Il riferimento e la convenzione usata vanno indicati." },
        pitfalls: ["Molte cifre sul display non dimostrano alta accuratezza.", "Non attribuire ogni differenza al componente: includi strumento, collegamenti e procedura."],
        check: ["Che cosa distingue risoluzione e accuratezza?", "La risoluzione è la più piccola variazione visualizzabile; l'accuratezza riguarda la vicinanza al valore di riferimento."]
      },
      {
        title: "Collaudo, valutazione del rischio e tracciabilità del progetto",
        objective: "Pianificare un collaudo sicuro e produrre documentazione utile a ripetere le prove.",
        paragraphs: [
          "Il collaudo verifica se il sistema soddisfa requisiti dichiarati. Ogni prova ha precondizioni, configurazione, stimolo applicato, risultato atteso e risultato osservato. Si inizia con verifiche visive e di continuità a circuito non alimentato, poi si procede con alimentazione controllata e misure previste.",
          "Pericolo e rischio non sono sinonimi: il pericolo è una possibile fonte di danno, mentre il rischio dipende anche da esposizione e probabilità. In laboratorio si seguono le procedure, si usano protezioni previste e non si modifica il cablaggio sotto tensione. Un arresto o un'anomalia si gestiscono secondo indicazioni del docente e regole del laboratorio.",
          "La documentazione collega requisiti, schema, distinta, versione, risultati e anomalie. Una modifica va annotata con motivazione e prova di regressione: verificare che la correzione non abbia rotto una funzione già funzionante. Foto, misure e simulazioni sono evidenze diverse e vanno etichettate con data e configurazione."
        ],
        formula: ["requisito → caso di prova → risultato atteso → misura → esito", "tracciabilità: versione + configurazione + evidenza"],
        procedure: ["Identifica pericoli e condizioni autorizzate.", "Controlla schema, componenti, polarità e cablaggio a circuito spento.", "Esegui una prova per requisito e registra l'esito.", "Dopo ogni modifica ripeti i test correlati e aggiorna la versione."],
        example: "Un prototipo deve spegnere un motore quando si apre il carter. Il collaudo verifica lo stato iniziale, l'apertura del carter, la risposta dell'uscita e il ripristino secondo la procedura prevista.",
        worked: ["Requisito: apertura carter → comando motore disattivato.", "Precondizione: prototipo configurato e prova autorizzata.", "Registrazione: sensore, stato dell'uscita, tempo osservato e anomalia.", "La prova non sostituisce una valutazione di sicurezza né certifica un dispositivo industriale."],
        practice: { question: "Dopo aver corretto un errore di cablaggio, basta ripetere soltanto la prova che prima falliva?", answer: "Si ripete quella prova e anche le prove correlate alla modifica, per verificare che la correzione non abbia introdotto regressioni. Si aggiorna schema e registro delle versioni." },
        pitfalls: ["Non eseguire prove non autorizzate su tensioni o carichi pericolosi.", "Un prototipo didattico funzionante non è automaticamente un prodotto sicuro o certificato."],
        check: ["Quali informazioni rendono ripetibile un test?", "Configurazione, precondizioni, strumenti, procedura, risultato atteso, misura osservata e versione del progetto."]
      }
    ]
  ];

  Object.keys(deepeningLessons).forEach((courseId) => {
    deepeningLessons[courseId].forEach((lessons, unitIndex) => {
      courses[courseId].units[unitIndex].lessons.push(...lessons);
    });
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

    if (lesson.procedure && lesson.procedure.length) {
      article.appendChild(element("h4", "", "Procedura di lavoro"));
      const procedure = element("ol", "lesson-procedure");
      lesson.procedure.forEach((step) => procedure.appendChild(element("li", "", step)));
      article.appendChild(procedure);
    }

    const example = element("div", "book-example");
    example.appendChild(element("strong", "", lesson.worked ? "Esempio svolto" : "Applicazione"));
    example.appendChild(element("p", "", lesson.example));
    if (lesson.worked) {
      const worked = element("ol", "worked-steps");
      lesson.worked.forEach((step) => worked.appendChild(element("li", "", step)));
      example.appendChild(worked);
    }
    article.appendChild(example);

    if (lesson.practice) {
      const practice = element("details", "book-practice");
      practice.appendChild(element("summary", "", "Esercizio guidato · " + lesson.practice.question));
      practice.appendChild(element("p", "", lesson.practice.answer));
      article.appendChild(practice);
    }

    if (lesson.pitfalls && lesson.pitfalls.length) {
      article.appendChild(element("h4", "", "Controlli ed errori frequenti"));
      const pitfalls = element("ul", "lesson-pitfalls");
      lesson.pitfalls.forEach((item) => pitfalls.appendChild(element("li", "", item)));
      article.appendChild(pitfalls);
    }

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
          (lesson.procedure || []).join(" "),
          lesson.example,
          (lesson.worked || []).join(" "),
          lesson.practice ? `${lesson.practice.question} ${lesson.practice.answer}` : "",
          (lesson.pitfalls || []).join(" "),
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
