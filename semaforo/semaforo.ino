// Semaforo a chiamata pedonale - Arduino Uno
const byte Pchiamata = 2;  // Pulsante verso 5 V, pull-down esterna da 10 kΩ
const byte verdeAuto = 8;
const byte gialloAuto = 9;
const byte rossoAuto = 10;
const byte verdePedoni = 11;
const byte rossoPedoni = 12;

const byte AUTO = 0;
const byte GIALLO = 1;
const byte ATTRAVERSAMENTO = 2;
const byte LAMPEGGIO = 3;
byte fase = AUTO;
unsigned long inizioFase = 0;

bool prenotazionePedone = false;
bool letturaPrecedente = LOW;
bool pulsanteStabile = LOW;
unsigned long ultimoCambio = 0;

void leggiPulsante(unsigned long ora) {
  bool lettura = digitalRead(Pchiamata);
  if (lettura != letturaPrecedente) {
    letturaPrecedente = lettura;
    ultimoCambio = ora;
  }
  // Accetta il nuovo livello dopo 30 ms di stabilità, anche al rilascio.
  if (lettura != pulsanteStabile && ora - ultimoCambio >= 30) {
    pulsanteStabile = lettura;
    if (pulsanteStabile && fase == AUTO) {
      prenotazionePedone = true;
    }
  }
}

void setup() {
  pinMode(Pchiamata, INPUT);
  pinMode(verdeAuto, OUTPUT);
  pinMode(gialloAuto, OUTPUT);
  pinMode(rossoAuto, OUTPUT);
  pinMode(verdePedoni, OUTPUT);
  pinMode(rossoPedoni, OUTPUT);
  digitalWrite(rossoPedoni, HIGH);
  digitalWrite(verdeAuto, HIGH);
  inizioFase = millis();
}

void loop() {
  unsigned long ora = millis();
  unsigned long trascorso = ora - inizioFase;
  leggiPulsante(ora);

  switch (fase) {
    case AUTO:
      if (prenotazionePedone && trascorso >= 5000) {
        prenotazionePedone = false;
        digitalWrite(verdeAuto, LOW);
        digitalWrite(gialloAuto, HIGH);
        fase = GIALLO;
        inizioFase = ora;
      }
      break;

    case GIALLO:
      if (trascorso >= 2000) {
        digitalWrite(gialloAuto, LOW);
        digitalWrite(rossoAuto, HIGH);
        digitalWrite(rossoPedoni, LOW);
        digitalWrite(verdePedoni, HIGH);
        fase = ATTRAVERSAMENTO;
        inizioFase = ora;
      }
      break;

    case ATTRAVERSAMENTO:
      if (trascorso >= 5000) {
        digitalWrite(verdePedoni, LOW);
        fase = LAMPEGGIO;
        inizioFase = ora;
      }
      break;

    case LAMPEGGIO:
      if (trascorso >= 3000) {
        digitalWrite(verdePedoni, LOW);
        digitalWrite(rossoPedoni, HIGH);
        digitalWrite(rossoAuto, LOW);
        digitalWrite(verdeAuto, HIGH);
        fase = AUTO;
        inizioFase = ora;
      } else {
        // Sei lampeggi: 250 ms spento, 250 ms acceso.
        digitalWrite(verdePedoni, (trascorso / 250) % 2);
      }
      break;
  }
}
