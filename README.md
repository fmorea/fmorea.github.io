# Piattaforma Esami Telematici

Piattaforma telematica d'esame eseguibile direttamente da **GitHub Pages** (`fmorea.github.io`) o in locale.

## Caratteristiche Principali
- **Scansione Automatica Repository**: `index.html` scansiona automaticamente la cartella `quiz/` del repository GitHub alla ricerca dei file di verifica e legge classe, specializzazione, materia, scuola, periodo, anno, durata e soglia dal nome.
- **Ripasso con Materiali Didattici**: testo e pagine illustrate dei PDF vengono estratti in schede indipendenti, con miniature, navigazione, spiegazioni dei quesiti e audio preregistrato con voce maschile neurale. Le pagine si possono ingrandire con il pinch touch, lo slider, i pulsanti o i tasti `+`/`-` (rotellina con `Ctrl`); `0` ripristina la dimensione iniziale.
- **Mappe degli Argomenti**: la mappa viene creata su richiesta nel browser raggruppando i titoli completi delle schede, senza inviare contenuti a servizi esterni; ogni argomento apre le pagine del materiale da cui proviene.
- **Compatibilità dei materiali**: Internet Explorer e i browser senza supporto WebP possono sfogliare le schede tramite immagini JPEG, con navigazione e zoom; audio e alcune funzioni avanzate possono non essere disponibili. Il PDF originale resta accessibile e viene usato come fallback se mancano le schede statiche.
- **Percorso guidato**: prima si sceglie la classe, poi si sceglie se seguire una lezione o fare una simulazione d'esame.
- **Presentazione Erasmus+ (4B INF)**: Presentazione interattiva e curata in lingua inglese per docenti e colleghi in visita Erasmus+ (`erasmus/`), accessibile sia dal quadratino **ERASMUS** nella home page, sia dal quadratino dedicato nella scelta attività della classe 4B INF. Include 12 schede tematiche sul curricolo di Telecomunicazioni dell'IIS Lagrange, audio narrazione neurale offline generata con Kokoro ONNX (`am_adam`) con fallback integrato su Web Speech API, barra controlli audio (Play/Pausa, scrubber temporale, regolazione velocità, auto-play all'avanzamento e sottotitoli sincronizzati), simulatori interattivi (generatore tempo-variante, Fourier, riflessione totale in fibra ottica con legge di Snell, modulazioni AM/FM/ASK/FSK, banda oscilloscopio regola del 5 e calcolo link budget ottico in dB), navigazione da tastiera/touch e layout stampabile in PDF.
- **QR Code della Piattaforma**: Nella pagina principale della home è presente un QR Code dinamico per inquadrare e aprire all'istante la piattaforma da smartphone o tablet.
- **Tempo Attivo in Piattaforma**: il conteggio parte dalla home e continua solo mentre la pagina è visibile e attiva; il tempo viene salvato nel browser, mostrato nell'indicatore con orologio e riportato nel certificato PDF. Quando viene inserito un nominativo, include anche il tempo anonimo trascorso nella home. Il dato è locale al dispositivo e non è verificato da un server.
- **Ripristino della simulazione**: risposte, domanda corrente e tempo residuo vengono salvati localmente durante la prova; dopo un refresh la simulazione si riapre dal punto raggiunto e il conto alla rovescia considera anche il tempo trascorso.
- **Bozze Arduino**: gli sketch modificati vengono salvati localmente per esperienza; dopo un aggiornamento della pagina puoi scegliere di riprendere la bozza, senza sostituire automaticamente l'esempio.
- **Prova in anonimo**: nome e cognome sono facoltativi; lascia entrambi i campi vuoti per svolgere la prova e ottenere un certificato indicato come “Anonimo”. Se inserisci un solo dato, la piattaforma chiede di completare entrambi i campi.
- **Supporto Immagini Didattiche**: Possibilità di associare immagini a qualunque quesito via tag `[IMMAGINE] img/figura.png` o URL, visibili durante il test e nella scheda di revisione.
- **Scheda d'Esame Touch**: Mappa numerata delle domande, pulsanti VERO / FALSO, conto alla rovescia e controllo di sicurezza prima della consegna.
- **Controllo webcam e microfono**: Durante l'esame si possono selezionare i dispositivi, verificare l'inquadratura e monitorare il livello audio in tempo reale. I flussi non vengono registrati né inviati.
- **QR Code di Verifica e Spiegazione**: Al termine della prova viene generato un QR Code (a video e nel PDF) che codifica lo stato delle risposte fornite. Inquadrandolo con lo smartphone si apre la scheda di revisione con la spiegazione didattica di ogni singolo quesito.
- **Revisione Interattiva**: Schermata dedicata con filtri per visualizzare tutte le domande, solo gli errori commessi o le risposte corrette, con la motivazione di ciascuna soluzione.
- **Esportazione Scheda Risultati in PDF & Stampa Universale**: Generazione client-side del riepilogo con tabella esiti e QR Code (jsPDF su browser moderni + foglio stile `@media print` compatibile al 100% con Internet Explorer 9/10/11 per la stampa nativa in PDF).

## Libreria di simulazione condivisa
`assets/js/fmorea-sim.js` espone l'API globale `FMOREASim`, caricabile direttamente dalle pagine statiche senza build o dipendenze:
- `vec3` e `cameraBasis` condividono operazioni 3D e basi camera con asse verticale Y o Z tra Arduino, Breadboard e Fibra.
- `mesh.tubeRings` e `mesh.latheRings` generano le geometrie; `mesh.createPrimitiveBuilder({ triangle, quad, tubeCaps })` riusa la topologia di `box`, `lathe` e `tube` nei renderer Arduino e Breadboard, mantenendo stile e selezione nei callback locali.
- `rendering.createBreadboardRenderer(meshCanvas, labelCanvas)` crea il renderer WebGL della breadboard MB-30; restituisce `null` quando WebGL non è disponibile, così la pagina può mantenere il fallback 2D.
- `ui.createMultimeterApplet({ host, anchor, onMeasure, onClear })` crea il multimetro compatto condiviso da Breadboard e Arduino; `update({ probes, reading, active, error })` aggiorna display e puntali.
- `electrical.solveDC` risolve reti didattiche con resistori, diodi e transistor NPN; accetta anche nodi a tensione imposta tramite `fixedVoltages`.
- `optics.opticalLinkBudget` calcola il bilancio in dB a partire da lunghezze in km, attenuazioni in dB/km e perdite esplicite di connettori, giunti e splitter.

I modelli elettrici e ottici sono semplificati a scopo didattico; il bilancio ottico non assegna parametri impliciti alla rete FTTH.

## Modulo Concorso docenti
Il percorso `concorso-docenti/` aggiunge una simulazione statica e un manuale di studio per la preparazione al concorso della scuola secondaria. La home page rimanda al modulo senza cambiare il flusso degli esami esistente.

- `concorso-docenti/data/blueprint.json` contiene durata, punteggio e distribuzione dei 50 quesiti.
- `concorso-docenti/data/knowledge-base.json` mappa gli argomenti ai domini e ai materiali sorgente in `Concorso/`.
- `concorso-docenti/data/question-bank.json` contiene una banca di quesiti originali più ampia della singola prova, con chiavi, spiegazioni, pattern e riferimenti. Ogni simulazione estrae 50 quesiti rispettando le quote per ambito e distribuendoli tra gli argomenti disponibili.
- `concorso-docenti/data/theory-units.json` contiene 12 capitoli in un percorso continuo, con spiegazioni di base e approfondimenti originali mappati sui nuclei del manuale EdiSES e sulle richieste del programma; ogni capitolo collega mappa visiva, distinzioni, caso d'aula, richiamo attivo e riferimenti alle pagine delle fonti.
- `concorso-docenti/data/theory-schemas.json` contiene uno schema visuale originale per ciascun capitolo: confronti per gli autori e le prospettive, percorsi per progettazione, inclusione, valutazione, normativa, lingua e competenze digitali.
- `concorso-docenti/data/study-cards.json` contiene schede di richiamo rapido con concetto, confusioni frequenti e scenario in classe.
- Risposte, timer, flag, risultati e statistiche per argomento sono conservati in `localStorage` sul dispositivo; non vengono inviati a un server.

I capitoli e gli schemi sono rielaborazioni originali dei temi pertinenti in `Concorso/Il nuovo concorso a cattedra.pdf`, `Concorso/Concorso docenti 2024-25 facile .pdf` e nelle mappe di `Concorso/Manuale_per_il_Concorso_Docenti_PNRR_3_Guida_per_la_Preparazione (Unknown) (z-library.sk, 1lib.sk, z-lib.sk).pdf`; organizzano i concetti con confronti e percorsi didattici, senza riprodurre le figure o il testo dei manuali. Gli schemi del volume *Concorso docenti 2024-25 facile* sono stati usati come riferimento per il modo di rendere visibili relazioni e gerarchie, con rimandi puntuali a orientamento e curricolo (pagina stampata 279), approcci didattici (pp. 292-293), mappa tematica delle fonti (p. 208) e osservazione/valutazione (pp. 324-326). Il manuale EdiSES consultato è la II edizione e viene usato come mappa tematica per psicologia dello sviluppo, teorie, competenze didattiche e sociali, curricolo, tecnologie, BES e valutazione. La sua parte normativa è storica: per preparare la prova e per decisioni operative fanno fede il programma attuale e gli atti ufficiali vigenti. Gli aggiornamenti contemporanei e l'inglese B2 sono integrazioni editoriali, non contenuti attribuiti al manuale. La navigazione presenta un capitolo alla volta e prosegue senza interruzioni tra gli ambiti, con schemi visuali, mappe concettuali, confronti, caso d'aula, richiamo attivo e riferimenti PDF.

Per modificare o ampliare il contenuto, aggiornare capitoli, schemi, quesiti, schede e mappature, quindi eseguire `node concorso-docenti/validate-content.cjs`. Il controllo verifica che la banca copra ogni argomento e possa sostenere le quote della prova, oltre a controllare le quattro alternative distinte, le chiavi, i duplicati dei prompt, lo sviluppo minimo dei capitoli e i riferimenti. Non può certificare la correttezza disciplinare o normativa: i quesiti e le sintesi restano contenuti editoriali che richiedono revisione esperta. La cartella `Concorso/` è materiale sorgente; non viene modificata dal modulo.

La struttura della prova è quella richiesta per questa simulazione, non una dichiarazione di conformità ufficiale. Verificare durata, punteggio e riferimenti normativi sui bandi e sugli atti ministeriali vigenti prima di usare il modulo come riproduzione ufficiale della prova.

Il TTY 2 di `programmazione.html` avvia un kernel Linux x86 reale tramite [v86](https://github.com/copy/v86), con animazione di avvio BIOS POST + barra di caricamento, console seriale xterm (`ResizeObserver`, `stty` e wheel-scroll non bloccante per la pagina), shell BusyBox `ash` e filesystem 9p condiviso in `/mnt/` con i file dell'editor C (TTY 1), inclusi riavvio VM e sincronizzazione bidirezionale. Il runtime e l’immagine Buildroot sono in `assets/vendor/v86/`; xterm.js 5.5.0 è in `assets/vendor/xterm/`. Le licenze BSD di v86 e MIT di xterm.js sono incluse accanto ai rispettivi file. La pagina va servita via HTTP/HTTPS: l’avvio WebAssembly non funziona aprendo direttamente un file `file://`. Poiché l’immagine Buildroot minimale non include `gcc` nativo, all’avvio della shell vengono installati in `/tmp/.fmorea/bin` i comandi `gcc` / `cc` / `fmorea-run` che collegano il terminale Linux al checker `FMOREAC.check` (`assets/js/fmorea-c.js`) e all’interprete C (supportando compilazione `-o`, `./out` e `scanf` interattivo su stdin Linux), oltre al pannello di esecuzione rapida sotto l’editor TTY 1.

## Convenzione Nomi File Quiz (`quiz/`)
I file nella cartella `quiz/` seguono la sintassi:
```
[CLASSE]_[SPECIALIZZAZIONE]_[MATERIA]_[SCUOLA]_[PERIODO]_[ANNO]-[Minuti]min-[Soglia]soglia.txt
```
Esempi:
- `quiz/3B_INF_Telecomunicazioni_IIS-LAGRANGE_trimestre_2026-2027-60min-55soglia.txt`
- `quiz/4A_ELE_TPSEE_IIS-LAGRANGE_trimestre_2026-2027-60min-55soglia.txt`

Il catalogo `appunti/manifest.json` collega la chiave classe-specializzazione-materia (in minuscolo, con `_` come separatore) al PDF originale. La 3B e la 3C utilizzano lo stesso PDF di telecomunicazioni. Il catalogo `appunti/slides/manifest.json` collega gli stessi corsi ai testi estratti e alle immagini WebP delle singole pagine; per i browser senza supporto WebP vengono generate anche immagini JPEG.

Per rigenerare le schede dopo aver aggiornato un PDF, eseguire `python appunti/build_slides.py` con Poppler (`pdftotext` e `pdftoppm`), ImageMagick (`magick`) e il pacchetto Python `rapidocr_onnxruntime` installati. L'OCR integra il testo delle pagine scansionate quando è più completo del testo incorporato nel PDF. Per aggiornare solo i testi riutilizzando le immagini WebP già generate e creare le relative JPEG compatibili con IE, eseguire `python appunti/build_slides.py --reuse-images`. La piattaforma pubblicata utilizza i file statici generati, senza elaborare i PDF nel browser.

Le tracce audio vengono generate **localmente**, senza inviare il testo OCR a servizi esterni, con Kokoro ONNX e la voce italiana maschile `im_nicola`. Installare `kokoro-onnx` e `soundfile`, quindi scaricare dal [rilascio ufficiale Kokoro](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.1) `kokoro-v1.0.onnx` e `voices-v1.0.bin` in `%USERPROFILE%\.cache\kokoro-onnx\`. Per provare una singola scheda prima di generare tutti gli audio:
```powershell
python appunti/build_speech.py --course 3a_ele_sistemi --page 1
```
Per generare in seguito le tracce delle schede con testo OCR in tutte le raccolte:
```powershell
python appunti/build_speech.py
```
Il generatore salva audio OGG e aggiorna il relativo `slides.json`; le pagine senza testo OCR restano senza traccia.
Per associare subito al manifest le tracce già presenti senza sintetizzare nuovo audio:
```powershell
python appunti/build_speech.py --link-existing-only
```
Le tracce vengono associate e salvate una alla volta; i blocchi di sintesi sono dimensionati per ridurre le chiamate al modello.

Per generare o aggiornare le tracce audio della **presentazione Erasmus+** (`erasmus/audio/`):
```powershell
python erasmus/build_erasmus_speech.py
```
Il comando crea o rigenera le tracce OGG per le 12 schede e sincronizza `erasmus/audio/manifest.json`.

Il conteggio delle ore è locale al browser e al dispositivo: non è sincronizzato tra dispositivi né verificato da un server. Il tempo viene conteggiato a piattaforma aperta, in primo piano e con la finestra attiva.

## Sintassi dei File Quiz `.txt`
All'interno del file di testo, i quesiti sono separati da `---` e definiti con tag intuitivi:
```txt
[DOMANDA] Il segnale con veicolo che sbanda indica strada scivolosa.
[RISPOSTA] VERO
[ARGOMENTO] Segnali di pericolo
[SPIEGAZIONE] Avverte di un tratto particolarmente sdrucciolevole con pioggia o ghiaccio.
[IMMAGINE] img/strada_sdrucciolevole.svg

---

[DOMANDA] Il limite sulle autostrade è di 150 km/h.
[RISPOSTA] FALSO
[ARGOMENTO] Limiti di velocità
[SPIEGAZIONE] Il limite generale per autovetture è di 130 km/h.
```

## Come pubblicare su GitHub Pages
1. Apri la repository: `https://github.com/fmorea/fmorea.github.io`
2. Committa o aggiorna `index.html`, la cartella `quiz/` e le immagini in `quiz/img/`.
3. Vai su `https://fmorea.github.io`: la piattaforma caricherà in autonomia i quiz presenti nel repository!
