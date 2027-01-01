"use strict";

const fs = require("node:fs");
const path = require("node:path");

const dataPath = path.join(__dirname, "data");
const readJson = (name) => JSON.parse(fs.readFileSync(path.join(dataPath, name), "utf8"));
const blueprint = readJson("blueprint.json");
const knowledge = readJson("knowledge-base.json");
const questions = readJson("question-bank.json");
const cards = readJson("study-cards.json");
const units = readJson("theory-units.json");
const schemas = readJson("theory-schemas.json");
const metadata = readJson("bank-meta.json");
const errors = [];

function addError(message) {
  errors.push(message);
}

function normalize(value) {
  return value.toLocaleLowerCase("it").normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenSimilarity(first, second) {
  const firstTokens = new Set(normalize(first).split(" ").filter((token) => token.length > 2));
  const secondTokens = new Set(normalize(second).split(" ").filter((token) => token.length > 2));
  const union = new Set([...firstTokens, ...secondTokens]);
  if (!union.size) return 1;
  let intersection = 0;
  firstTokens.forEach((token) => {
    if (secondTokens.has(token)) intersection += 1;
  });
  return intersection / union.size;
}

const sourceIds = new Set(knowledge.sources.map((source) => source.id));
const topicsById = new Map(knowledge.topics.map((topic) => [topic.id, topic]));
const cardsById = new Map(cards.map((card) => [card.id, card]));
const schemasById = new Map(schemas.map((schema) => [schema.id, schema]));
const unitIds = new Set();
const domainCounts = new Map(blueprint.domains.map((domain) => [domain.id, 0]));
const questionIds = new Set();
const promptOwners = new Map();

if (sourceIds.size !== knowledge.sources.length) addError("ID fonte duplicati nella mappa del programma.");
if (topicsById.size !== knowledge.topics.length) addError("ID argomento duplicati nella mappa del programma.");
if (cardsById.size !== cards.length) addError("ID scheda rapida duplicati.");
if (schemasById.size !== schemas.length) addError("ID schema teorico duplicati.");

if (!metadata.requiresSubjectMatterReview || metadata.status !== "editorial-draft") {
  addError("La banca deve dichiarare lo stato editoriale e la revisione disciplinare richiesta.");
}
if (!metadata.sampling) addError("La banca deve documentare il criterio di estrazione delle prove.");

questions.forEach((question) => {
  if (questionIds.has(question.id)) addError(`ID quesito duplicato: ${question.id}`);
  questionIds.add(question.id);

  if (!domainCounts.has(question.domain)) {
    addError(`Ambito non previsto nel quesito ${question.id}`);
  } else {
    domainCounts.set(question.domain, domainCounts.get(question.domain) + 1);
  }

  const topic = topicsById.get(question.topicId);
  if (!topic || topic.domain !== question.domain) {
    addError(`Mappatura ambito/argomento non valida nel quesito ${question.id}`);
  }
  if (!cardsById.has(question.cardId)) addError(`Scheda mancante nel quesito ${question.id}`);
  if (!question.prompt || !question.explanation || !question.pattern) {
    addError(`Testo, spiegazione o pattern mancanti nel quesito ${question.id}`);
  }
  if (!Array.isArray(question.options) || question.options.length !== 4) {
    addError(`Il quesito ${question.id} deve avere esattamente quattro opzioni.`);
  } else {
    const options = question.options.map(normalize);
    if (new Set(options).size !== 4 || options.some((option) => !option)) {
      addError(`Opzioni vuote o duplicate nel quesito ${question.id}`);
    }
    if (!Number.isInteger(question.correctOption) || question.correctOption < 0 || question.correctOption > 3) {
      addError(`Chiave di risposta non valida nel quesito ${question.id}`);
    }
  }
  if (!Array.isArray(question.sourceIds) || question.sourceIds.length === 0) {
    addError(`Fonti mancanti nel quesito ${question.id}`);
  } else {
    question.sourceIds.forEach((sourceId) => {
      if (!sourceIds.has(sourceId)) addError(`Fonte ${sourceId} non riconosciuta nel quesito ${question.id}`);
    });
  }

  const normalizedPrompt = normalize(question.prompt);
  if (promptOwners.has(normalizedPrompt)) {
    addError(`Prompt duplicato: ${promptOwners.get(normalizedPrompt)} e ${question.id}`);
  } else {
    promptOwners.set(normalizedPrompt, question.id);
  }
});

if (questions.length < blueprint.questionsPerAttempt) {
  addError(`La banca deve contenere almeno ${blueprint.questionsPerAttempt} quesiti per una prova.`);
}

const blueprintTotal = blueprint.domains.reduce((total, domain) => total + domain.count, 0);
if (blueprintTotal !== blueprint.questionsPerAttempt) {
  addError("La distribuzione per ambito non coincide con il numero di quesiti per prova.");
}

blueprint.domains.forEach((domain) => {
  const count = domainCounts.get(domain.id) || 0;
  if (count < domain.count) addError(`${domain.label}: necessari almeno ${domain.count} quesiti in banca, trovati ${count}.`);
});

cards.forEach((card) => {
  if (!topicsById.has(card.topicId)) addError(`Argomento mancante nella scheda ${card.id}`);
  if (!card.takeaway || !card.confusion || !card.scenario) {
    addError(`La scheda ${card.id} deve contenere sintesi, confusione frequente e scenario.`);
  }
  (card.sourceIds || []).forEach((sourceId) => {
    if (!sourceIds.has(sourceId)) addError(`Fonte ${sourceId} non riconosciuta nella scheda ${card.id}`);
  });
});

units.forEach((unit) => {
  const allLessons = [...(unit.lessons || []), ...(unit.additionalLessons || [])];
  if (unitIds.has(unit.id)) addError(`ID unità teorica duplicato: ${unit.id}`);
  unitIds.add(unit.id);
  if (!schemasById.has(unit.id)) addError(`Schema visuale mancante nell'unità ${unit.id}`);
  if (!unit.subtitle || !unit.map?.root || !Array.isArray(unit.map.branches) ||
      !Array.isArray(unit.lessons) || !Array.isArray(unit.contrasts) ||
      (unit.additionalLessons && !Array.isArray(unit.additionalLessons)) ||
      !unit.case?.context || !Array.isArray(unit.case.analysis) ||
      !unit.retrieval?.question || !unit.retrieval?.answer) {
    addError(`Struttura didattica incompleta nell'unità ${unit.id}`);
  }
  if (!Array.isArray(unit.topicIds) || unit.topicIds.length === 0) {
    addError(`Argomenti mancanti nell'unità ${unit.id}`);
  }
  if (!Array.isArray(unit.lessons) || unit.lessons.length < 3) {
    addError(`Il capitolo ${unit.id} deve sviluppare almeno tre sezioni.`);
  }
  (unit.topicIds || []).forEach((topicId) => {
    if (!topicsById.has(topicId)) addError(`Argomento non riconosciuto nell'unità ${unit.id}: ${topicId}`);
  });
  const unitSourceIds = (unit.sourceIds || []).concat((unit.reading || []).map((item) => item.sourceId));
  unitSourceIds.forEach((sourceId) => {
    if (!sourceIds.has(sourceId)) addError(`Fonte non riconosciuta nell'unità ${unit.id}: ${sourceId}`);
  });
  (unit.map?.branches || []).forEach((branch) => {
    if (!branch.title || !Array.isArray(branch.nodes) || branch.nodes.length < 2 || !branch.relation) {
      addError(`Nodo di mappa incompleto nell'unità ${unit.id}`);
    }
  });
  allLessons.forEach((lesson) => {
    const paragraphs = (lesson.body || "").split(/\n\s*\n/).filter((paragraph) => paragraph.trim());
    if (!lesson.heading || lesson.body.length < 1000 || paragraphs.length < 2) {
      addError(`Spiegazione troppo breve o incompleta nell'unità ${unit.id}`);
    }
  });
  const lessonCharacters = allLessons.reduce((total, lesson) => total + (lesson.body || "").length, 0);
  const lessonWords = allLessons.reduce((total, lesson) => {
    return total + (lesson.body || "").trim().split(/\s+/).filter(Boolean).length;
  }, 0);
  if (lessonCharacters < 3500 || lessonWords < 500) {
    addError(`Capitolo non sufficientemente sviluppato nell'unità ${unit.id}: ${lessonCharacters} caratteri.`);
  }
  (unit.contrasts || []).forEach((contrast) => {
    if (!contrast.left || !contrast.right || !contrast.difference) {
      addError(`Distinzione concettuale incompleta nell'unità ${unit.id}`);
    }
  });
  (unit.reading || []).forEach((reading) => {
    if (!reading.locator || !sourceIds.has(reading.sourceId)) {
      addError(`Riferimento di lettura incompleto nell'unità ${unit.id}`);
    }
  });
  (unit.illustrations || []).forEach((illustration) => {
    const imagePath = path.resolve(__dirname, illustration.image || "");
    const relativeImagePath = path.relative(__dirname, imagePath);
    if (!illustration.title || !illustration.alt || !Number.isInteger(illustration.page) ||
        !sourceIds.has(illustration.sourceId) || !illustration.image ||
        relativeImagePath.startsWith("..") || path.isAbsolute(relativeImagePath)) {
      addError(`Riferimento immagine non valido nell'unità ${unit.id}`);
    } else if (!fs.existsSync(imagePath)) {
      addError(`Immagine sorgente mancante nell'unità ${unit.id}: ${illustration.image}`);
    }
  });
});

schemas.forEach((schema) => {
  if (!unitIds.has(schema.id) || !schema.title || !schema.intro || !schema.takeaway || !schema.sourceNote) {
    addError(`Schema visuale senza capitolo o contenuto completo: ${schema.id}`);
  }
  if (schema.kind === "flow") {
    if (!Array.isArray(schema.steps) || schema.steps.length < 3 ||
        schema.steps.some((step) => !step.title || !step.detail)) {
      addError(`Sequenza visuale incompleta nello schema ${schema.id}`);
    }
  } else if (schema.kind === "compare") {
    if (!Array.isArray(schema.columns) || schema.columns.length < 2 ||
        schema.columns.some((column) => !column.title || !Array.isArray(column.items) ||
          column.items.length < 2 || column.items.some((item) => !item))) {
      addError(`Confronto visuale incompleto nello schema ${schema.id}`);
    }
  } else {
    addError(`Tipo di schema visuale non riconosciuto: ${schema.id}`);
  }
});

knowledge.topics.forEach((topic) => {
  if (!cards.some((card) => card.topicId === topic.id)) {
    addError(`Scheda di teoria mancante per l'argomento ${topic.id}`);
  }
  if (!units.some((unit) => unit.topicIds.includes(topic.id))) {
    addError(`Unità di teoria mancante per l'argomento ${topic.id}`);
  }
  if (!questions.some((question) => question.topicId === topic.id)) {
    addError(`Nessun quesito disponibile per l'argomento ${topic.id}`);
  }
});

for (let firstIndex = 0; firstIndex < questions.length; firstIndex += 1) {
  for (let secondIndex = firstIndex + 1; secondIndex < questions.length; secondIndex += 1) {
    const similarity = tokenSimilarity(questions[firstIndex].prompt, questions[secondIndex].prompt);
    if (similarity >= 0.88) {
      addError(`Possibile duplicato (${similarity.toFixed(2)}): ${questions[firstIndex].id} e ${questions[secondIndex].id}`);
    }
  }
}

if (errors.length) {
  console.error(`Validazione fallita con ${errors.length} errore/i:`);
  errors.forEach((error) => console.error(`- ${error}`));
  process.exitCode = 1;
} else {
  console.log(`Validazione strutturale superata: banca di ${questions.length} quesiti per ${blueprint.questionsPerAttempt} quesiti/prova, copertura di ${knowledge.topics.length} argomenti, ${units.length} unità e ${schemas.length} schemi visuali.`);
  console.log("La validazione automatica non sostituisce la revisione disciplinare e normativa.");
}
