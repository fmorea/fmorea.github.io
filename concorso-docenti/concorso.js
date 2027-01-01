(function () {
  "use strict";

  var STORAGE_KEY = "fmorea_concorso_progress_v1";
  var STORAGE_VERSION = 1;
  var OPTION_LETTERS = ["A", "B", "C", "D"];
  var data = null;
  var progress = createEmptyProgress();
  var timerId = null;
  var reviewFilter = "all";
  var storageAvailable = true;
  var selectedDomainId = "pedagogical";
  var selectedUnitId = null;

  function createEmptyProgress() {
    return { version: STORAGE_VERSION, telemetry: {}, activeAttempt: null, lastResult: null };
  }

  function selectExamQuestions() {
    return data.blueprint.domains.reduce(function (selected, domain) {
      var buckets = {};
      shuffle(data.questions.filter(function (question) {
        return question.domain === domain.id;
      })).forEach(function (question) {
        if (!buckets[question.topicId]) buckets[question.topicId] = [];
        buckets[question.topicId].push(question);
      });
      var topicIds = shuffle(Object.keys(buckets));
      var domainSelection = [];
      if (data.questions.filter(function (question) { return question.domain === domain.id; }).length < domain.count) {
        throw new Error("Banca insufficiente per l'ambito " + domain.label + ".");
      }
      while (domainSelection.length < domain.count && topicIds.length) {
        var remainingTopics = [];
        topicIds.forEach(function (topicId) {
          if (domainSelection.length >= domain.count) return;
          var question = buckets[topicId].shift();
          if (question) {
            domainSelection.push(question);
            if (buckets[topicId].length) remainingTopics.push(topicId);
          }
        });
        topicIds = shuffle(remainingTopics);
      }
      if (domainSelection.length !== domain.count) {
        throw new Error("Impossibile comporre la quota prevista per l'ambito " + domain.label + ".");
      }
      return selected.concat(domainSelection);
    }, []);
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&#39;"
      }[character];
    });
  }

  function setStatus(message) {
    byId("status-message").textContent = message || "";
  }

  function setError(message) {
    var error = byId("error-message");
    error.textContent = message;
    error.hidden = !message;
  }

  function shuffle(items) {
    var result = items.slice();
    for (var index = result.length - 1; index > 0; index -= 1) {
      var swapIndex = Math.floor(Math.random() * (index + 1));
      var item = result[index];
      result[index] = result[swapIndex];
      result[swapIndex] = item;
    }
    return result;
  }

  function getDomain(domainId) {
    return data.blueprint.domains.find(function (domain) {
      return domain.id === domainId;
    });
  }

  function getTopic(topicId) {
    return data.knowledge.topics.find(function (topic) {
      return topic.id === topicId;
    });
  }

  function getCard(cardId) {
    return data.cards.find(function (card) {
      return card.id === cardId;
    });
  }

  function getQuestion(questionId) {
    return data.questions.find(function (question) {
      return question.id === questionId;
    });
  }

  function getSource(sourceId) {
    return data.knowledge.sources.find(function (source) {
      return source.id === sourceId;
    });
  }

  function getTheorySchema(unitId) {
    return data.schemas.find(function (schema) {
      return schema.id === unitId;
    });
  }

  function getStudyUnits() {
    return data.units.slice().sort(function (first, second) {
      var firstDomain = getTopic(first.topicIds[0]).domain;
      var secondDomain = getTopic(second.topicIds[0]).domain;
      var firstDomainIndex = data.blueprint.domains.findIndex(function (domain) {
        return domain.id === firstDomain;
      });
      var secondDomainIndex = data.blueprint.domains.findIndex(function (domain) {
        return domain.id === secondDomain;
      });
      return firstDomainIndex - secondDomainIndex ||
        data.units.indexOf(first) - data.units.indexOf(second);
    });
  }

  function validateContent() {
    var errors = [];
    var expectedTotal = data.blueprint.questionsPerAttempt;
    var questionIds = new Set();
    var topicIds = new Set(data.knowledge.topics.map(function (topic) { return topic.id; }));
    if (topicIds.size !== data.knowledge.topics.length) errors.push("ID argomento duplicati nella mappa del programma.");
    var sourceIds = new Set(data.knowledge.sources.map(function (source) { return source.id; }));
    if (sourceIds.size !== data.knowledge.sources.length) errors.push("ID fonte duplicati nella mappa del programma.");
    var cardIds = new Set(data.cards.map(function (card) { return card.id; }));
    if (cardIds.size !== data.cards.length) errors.push("ID scheda rapida duplicati.");
    var schemaIds = new Set(data.schemas.map(function (schema) { return schema.id; }));
    if (schemaIds.size !== data.schemas.length) errors.push("ID schema teorico duplicati.");
    if (data.schemas.length !== data.units.length) errors.push("Ogni capitolo deve avere uno schema visuale.");
    var unitIds = new Set();
    var questionCounts = {};

    data.blueprint.domains.forEach(function (domain) {
      questionCounts[domain.id] = 0;
    });

    data.questions.forEach(function (question) {
      if (questionIds.has(question.id)) errors.push("ID quesito duplicato: " + question.id);
      questionIds.add(question.id);
      if (!Object.prototype.hasOwnProperty.call(questionCounts, question.domain)) {
        errors.push("Ambito non previsto nel quesito " + question.id);
      } else {
        questionCounts[question.domain] += 1;
      }
      var topic = data.knowledge.topics.find(function (item) { return item.id === question.topicId; });
      if (!topicIds.has(question.topicId) || !topic || topic.domain !== question.domain) {
        errors.push("Mappatura ambito/argomento non valida nel quesito " + question.id);
      }
      if (!cardIds.has(question.cardId)) errors.push("Scheda mancante nel quesito " + question.id);
      if (!Array.isArray(question.options) || question.options.length !== 4) {
        errors.push("Il quesito " + question.id + " deve avere quattro opzioni.");
      } else {
        var uniqueOptions = new Set(question.options.map(function (option) {
          return option.trim().toLocaleLowerCase("it");
        }));
        if (uniqueOptions.size !== 4) errors.push("Opzioni duplicate nel quesito " + question.id);
      }
      if (!Number.isInteger(question.correctOption) || question.correctOption < 0 || question.correctOption > 3) {
        errors.push("Chiave di risposta non valida nel quesito " + question.id);
      }
      if (!question.prompt || !question.explanation || !Array.isArray(question.sourceIds) || !question.sourceIds.length) {
        errors.push("Testo, spiegazione o fonti mancanti nel quesito " + question.id);
      }
      (question.sourceIds || []).forEach(function (sourceId) {
        if (!sourceIds.has(sourceId)) errors.push("Fonte non riconosciuta nel quesito " + question.id);
      });
    });
    data.knowledge.topics.forEach(function (topic) {
      if (!data.cards.some(function (card) { return card.topicId === topic.id; })) {
        errors.push("Scheda di teoria mancante per l'argomento " + topic.id);
      }
    });
    if (data.questions.length < expectedTotal) {
      errors.push("La banca contiene meno quesiti della durata prevista per una prova.");
    }
    var blueprintTotal = data.blueprint.domains.reduce(function (total, domain) {
      return total + domain.count;
    }, 0);
    if (blueprintTotal !== expectedTotal) errors.push("La distribuzione per ambito non coincide con il numero di quesiti per prova.");
    data.blueprint.domains.forEach(function (domain) {
      if (questionCounts[domain.id] < domain.count) {
        errors.push("Banca insufficiente per l'ambito " + domain.label + ".");
      }
    });
    data.knowledge.topics.forEach(function (topic) {
      if (!data.questions.some(function (question) { return question.topicId === topic.id; })) {
        errors.push("Nessun quesito disponibile per l'argomento " + topic.id);
      }
    });
    data.units.forEach(function (unit) {
      if (unitIds.has(unit.id)) errors.push("ID unità teorica duplicato: " + unit.id);
      unitIds.add(unit.id);
      var schema = getTheorySchema(unit.id);
      if (!schema || !schema.title || !schema.intro || !schema.takeaway || !schema.sourceNote ||
          (schema.kind === "flow" && (!Array.isArray(schema.steps) || schema.steps.length < 3 ||
            schema.steps.some(function (step) { return !step.title || !step.detail; }))) ||
          (schema.kind === "compare" && (!Array.isArray(schema.columns) || schema.columns.length < 2 ||
            schema.columns.some(function (column) {
              return !column.title || !Array.isArray(column.items) || column.items.length < 2 ||
                column.items.some(function (item) { return !item; });
            }))) ||
          (schema.kind !== "flow" && schema.kind !== "compare")) {
        errors.push("Schema visivo incompleto nell'unità " + unit.id);
      }
      if (!unit.subtitle || !unit.map || !unit.map.root || !Array.isArray(unit.map.branches) ||
          !Array.isArray(unit.lessons) ||
          (unit.additionalLessons && !Array.isArray(unit.additionalLessons)) ||
          !unit.contrasts || !unit.case || !unit.retrieval) {
        errors.push("Struttura didattica incompleta nell'unità " + unit.id);
      }
      if (!Array.isArray(unit.topicIds) || unit.topicIds.length === 0) {
        errors.push("Argomenti mancanti nell'unità " + unit.id);
      }
      (unit.topicIds || []).forEach(function (topicId) {
        if (!topicIds.has(topicId)) errors.push("Argomento non riconosciuto nell'unità " + unit.id + ": " + topicId);
      });
      (unit.sourceIds || []).concat((unit.reading || []).map(function (item) { return item.sourceId; }))
        .forEach(function (sourceId) {
          if (!sourceIds.has(sourceId)) errors.push("Fonte non riconosciuta nell'unità " + unit.id + ": " + sourceId);
        });
    });
    data.knowledge.topics.forEach(function (topic) {
      if (!data.units.some(function (unit) { return unit.topicIds.indexOf(topic.id) !== -1; })) {
        errors.push("Unità teorica mancante per l'argomento " + topic.id);
      }
    });

    data.cards.forEach(function (card) {
      if (!topicIds.has(card.topicId)) errors.push("Argomento mancante nella scheda " + card.id);
      (card.sourceIds || []).forEach(function (sourceId) {
        if (!sourceIds.has(sourceId)) errors.push("Fonte non riconosciuta nella scheda " + card.id);
      });
    });
    if (errors.length) throw new Error(errors.join(" "));
  }

  function readProgress() {
    try {
      var stored = window.localStorage.getItem(STORAGE_KEY);
      if (!stored) return createEmptyProgress();
      var parsed = JSON.parse(stored);
      if (!parsed || parsed.version !== STORAGE_VERSION || typeof parsed.telemetry !== "object") {
        throw new Error("La versione dei progressi salvati non è compatibile.");
      }
      return parsed;
    } catch (error) {
      storageAvailable = false;
      console.error("Impossibile leggere i progressi locali del Concorso.", error);
      setError("Non è stato possibile leggere i progressi salvati. Puoi continuare la sessione, ma il browser non ripristinerà i dati.");
      return createEmptyProgress();
    }
  }

  function saveProgress() {
    if (!storageAvailable) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (error) {
      storageAvailable = false;
      console.error("Impossibile salvare i progressi locali del Concorso.", error);
      setError("Il browser non consente di salvare i progressi. La sessione resta disponibile finché questa pagina è aperta.");
    }
  }

  function buildOptionOrder(question) {
    return shuffle(question.options.map(function (_, index) { return index; }));
  }

  function makeAttempt(questions, mode, timed, focusTopicIds) {
    var ids = shuffle(questions.map(function (question) { return question.id; }));
    var order = {};
    ids.forEach(function (questionId) {
      order[questionId] = buildOptionOrder(getQuestion(questionId));
    });
    var now = Date.now();
    return {
      mode: mode,
      questionIds: ids,
      focusTopicIds: focusTopicIds || [],
      currentIndex: 0,
      answers: {},
      flags: [],
      optionOrder: order,
      startedAt: now,
      deadline: timed ? now + data.blueprint.durationMinutes * 60 * 1000 : null
    };
  }

  function showScreen(screenId) {
    ["screen-dashboard", "screen-study", "screen-exam", "screen-results"].forEach(function (id) {
      byId(id).hidden = id !== screenId;
    });
    if (screenId !== "screen-exam" && timerId) {
      window.clearInterval(timerId);
      timerId = null;
    }
    window.scrollTo(0, 0);
  }

  function renderBlueprint() {
    var container = byId("blueprint-summary");
    container.innerHTML = data.blueprint.domains.map(function (domain) {
      return '<div class="blueprint-card"><strong>' + domain.count +
        '</strong><span>' + escapeHtml(domain.label) + '</span></div>';
    }).join("") +
      '<p class="blueprint-summary-meta">' + data.blueprint.questionsPerAttempt + " quesiti · " +
      data.blueprint.durationMinutes + " minuti · " + data.blueprint.pointsPerCorrect +
      " punti per risposta corretta · soglia " + data.blueprint.passScore + "/100 · banca di " +
      data.questions.length + " quesiti, estratti secondo le quote per ambito</p>";
  }

  function createSourceLinks(sourceIds) {
    return (sourceIds || []).map(function (sourceId) {
      var source = getSource(sourceId);
      if (!source) return "";
      if (!source.path) return '<span class="muted small">' + escapeHtml(source.label) + "</span>";
      return '<a href="' + escapeHtml(source.path) + '" target="_blank" rel="noopener">' +
        escapeHtml(source.label) + "</a>";
    }).join("");
  }

  function buildRecommendations() {
    return Object.keys(progress.telemetry).map(function (topicId) {
      var record = progress.telemetry[topicId];
      var errors = record.wrong + record.omitted;
      var errorRate = errors / Math.max(1, record.seen);
      return { topic: getTopic(topicId), record: record, errors: errors, errorRate: errorRate };
    }).filter(function (item) {
      return item.topic && item.errors > 0;
    }).sort(function (first, second) {
      return second.errorRate - first.errorRate || second.errors - first.errors;
    });
  }

  function recommendationMarkup(items, limit) {
    if (!items.length) {
      return '<div class="empty-recommendations">Completa una simulazione o un quiz di rinforzo: qui compariranno gli argomenti da ripassare in base ai tuoi errori.</div>';
    }
    return items.slice(0, limit).map(function (item) {
      var patternNames = {
        "situational-transfer": "Applicazione a uno scenario",
        "author-concept": "Abbinamento autore e concetto",
        "concept-discrimination": "Distinzione tra concetti vicini",
        "masked-reference": "Riconoscimento di un riferimento",
        "operational-regulation": "Applicazione normativa",
        "reading-comprehension": "Comprensione del testo",
        "use-of-english": "Use of English",
        "digital-use-case": "Scelta dello strumento digitale"
      };
      var frequentPattern = Object.keys(item.record.patterns || {}).sort(function (first, second) {
        return item.record.patterns[second] - item.record.patterns[first];
      })[0];
      var patternNote = frequentPattern
        ? '<p class="small">Formato di quesito più spesso associato agli errori: ' +
          escapeHtml(patternNames[frequentPattern] || frequentPattern) + ".</p>"
        : "";
      return '<article class="recommendation-card"><span class="domain-pill">' +
        escapeHtml(getDomain(item.topic.domain).label) + '</span><h3>' +
        escapeHtml(item.topic.label) + '</h3><p>' + item.errors + " errori o omissioni su " +
        item.record.seen + " risposte (" + Math.round(item.errorRate * 100) + "% di errore).</p>" + patternNote +
        '<p class="small">Evidenza corretta: ' + (item.record.seen - item.errors) + " su " +
        item.record.seen + " · ripassa e poi rifai esercizi mirati.</p>" +
        '<button class="button" type="button" data-action="open-topic" data-topic-id="' +
        escapeHtml(item.topic.id) + '">Apri l’unità di teoria</button>' +
        "</article>";
    }).join("");
  }

  function renderRecommendations() {
    var items = buildRecommendations();
    byId("recommendation-intro").textContent = items.length
      ? "Le priorità sono calcolate localmente dai quesiti sbagliati o omessi."
      : "Non ci sono ancora errori registrati: puoi iniziare dalla teoria o svolgere una simulazione.";
    byId("recommendations").innerHTML = recommendationMarkup(items, 3);
    byId("result-recommendations").innerHTML = recommendationMarkup(items, 3);
    byId("resume-exam").hidden = !progress.activeAttempt;
  }

  function renderCourseMap() {
    var units = getStudyUnits();
    byId("course-map").innerHTML = data.blueprint.domains.map(function (domain) {
      var topics = data.knowledge.topics.filter(function (topic) { return topic.domain === domain.id; });
      var unitCount = units.filter(function (unit) {
        return unit.topicIds.some(function (topicId) {
          return topics.some(function (topic) { return topic.id === topicId; });
        });
      }).length;
      var firstUnit = units.find(function (unit) {
        return unit.topicIds.some(function (topicId) {
          return topics.some(function (topic) { return topic.id === topicId; });
        });
      });
      return '<button class="course-map-item" type="button" data-action="jump-domain" data-domain-id="' +
        escapeHtml(domain.id) + '" aria-pressed="' + String(selectedDomainId === domain.id) +
        '"><strong>' + escapeHtml(domain.label) + "</strong><span> " +
        unitCount + (unitCount === 1 ? " capitolo · " : " capitoli · ") +
        topics.length + " nuclei" +
        (firstUnit ? " · inizia dal cap. " + (units.indexOf(firstUnit) + 1) : "") +
        "</span></button>";
    }).join("");
  }

  function renderTheorySchema(schema) {
    var diagram;
    if (schema.kind === "flow") {
        diagram = '<ol class="schematic-flow">' + schema.steps.map(function (step, index) {
          return '<li class="schematic-step"><span class="schematic-step-number">' +
            String(index + 1).padStart(2, "0") + '</span><h4>' + escapeHtml(step.title) +
            "</h4><p>" + escapeHtml(step.detail) + "</p></li>";
        }).join("") + "</ol>";
    } else {
        diagram = '<div class="schematic-comparison">' + schema.columns.map(function (column) {
          return '<section class="schematic-column"><h4>' + escapeHtml(column.title) +
            "</h4><ul>" + column.items.map(function (item) {
              return "<li>" + escapeHtml(item) + "</li>";
            }).join("") + "</ul></section>";
        }).join("") + "</div>";
    }

    return '<section class="study-schematic" aria-label="Schema di sintesi">' +
        '<header class="study-schematic-heading"><span>Schema visuale · rielaborazione originale</span><h3>' +
        escapeHtml(schema.title) + "</h3><p>" + escapeHtml(schema.intro) + "</p></header>" +
        diagram + '<p class="schematic-takeaway"><strong>Da ricordare.</strong> ' +
        escapeHtml(schema.takeaway) + "</p><p class=\"schematic-source\">" +
        escapeHtml(schema.sourceNote) + "</p></section>";
  }

  function renderSourceIllustrations(unit) {
    var illustrations = unit.illustrations || [];
    if (!illustrations.length) return "";

    var figures = illustrations.map(function (illustration) {
      var description = illustration.title + " · pagina " + illustration.page +
        " di Concorso docenti 2024-25 facile";
      return '<figure class="source-illustration"><a href="' +
        escapeHtml(illustration.image) + '" target="_blank" rel="noopener" aria-label="' +
        escapeHtml("Apri l'immagine: " + description) + '">' +
        '<img src="' + escapeHtml(illustration.image) + '" alt="' +
        escapeHtml(illustration.alt) + '" loading="lazy" decoding="async">' +
        "</a><figcaption><strong>" + escapeHtml(illustration.title) +
        "</strong><span>Concorso docenti 2024-25 facile, p. " +
        escapeHtml(String(illustration.page)) + ".</span></figcaption></figure>";
    }).join("");

    return '<section class="source-illustrations" aria-labelledby="source-illustrations-title">' +
      '<header><span>Schemi originali dal manuale</span><h3 id="source-illustrations-title">' +
      "Le pagine di Concorso docenti 2024-25 facile</h3><p>Immagini delle tavole di riferimento; selezionale per aprirle a dimensione intera.</p></header>" +
      '<div class="source-illustration-list">' + figures + "</div>" +
      '<p class="source-illustration-credit">Riproduzioni inserite con autorizzazione degli autori.</p></section>';
  }

  function renderTheoryUnit(unit, chapterIndex, chapterCount) {
    var chapterTitle = unit.title.replace(/^\d+\s*[·.-]\s*/, "");
    var schema = getTheorySchema(unit.id);
    var mapBranches = unit.map.branches.map(function (branch) {
      return '<section class="theory-map-branch"><h3>' + escapeHtml(branch.title) +
        '</h3><div class="theory-map-nodes">' + branch.nodes.map(function (node) {
          return '<span class="theory-map-node">' + escapeHtml(node) + "</span>";
        }).join("") + "</div><p>" + escapeHtml(branch.relation) + "</p></section>";
    }).join("");
    var lessons = unit.lessons.concat(unit.additionalLessons || []).map(function (lesson) {
      var paragraphs = lesson.body.split(/\n\s*\n/).map(function (paragraph) {
        return "<p>" + escapeHtml(paragraph.trim()) + "</p>";
      }).join("");
      return '<section class="theory-lesson"><h3>' + escapeHtml(lesson.heading) +
        "</h3>" + paragraphs + "</section>";
    }).join("");
    var contrasts = unit.contrasts.map(function (contrast) {
      return '<div class="contrast-row"><strong>' + escapeHtml(contrast.left) +
        "</strong><strong>" + escapeHtml(contrast.right) +
        "</strong><span>" + escapeHtml(contrast.difference) + "</span></div>";
    }).join("");
    var caseSteps = unit.case.analysis.map(function (step) {
      return "<li>" + escapeHtml(step) + "</li>";
    }).join("");
    var readings = (unit.reading || []).map(function (reading) {
      var source = getSource(reading.sourceId);
      if (!source) return "";
      return '<li><a href="' + escapeHtml(source.path) +
        '" target="_blank" rel="noopener">' + escapeHtml(source.label) +
        "</a><span> · " + escapeHtml(reading.locator) + "</span></li>";
    }).join("");
    var domainNames = Array.from(new Set(unit.topicIds.map(function (topicId) {
      return getDomain(getTopic(topicId).domain).label;
    })));
    var previous = chapterIndex > 0
      ? '<button class="button" type="button" data-action="previous-unit">← Capitolo precedente</button>'
      : '<span></span>';
    var next = chapterIndex < chapterCount - 1
      ? '<button class="button button-primary" type="button" data-action="next-unit">Capitolo successivo →</button>'
      : '<button class="button button-primary" type="button" data-action="restart-manual">Ricomincia dal capitolo 1 ↑</button>';
    var progressPercent = Math.round(((chapterIndex + 1) / chapterCount) * 100);

    return '<article class="theory-unit" id="' + escapeHtml(unit.id) + '">' +
      '<header class="chapter-heading"><span class="eyebrow">' +
      escapeHtml(domainNames.join(" · ")) + " · Capitolo " + (chapterIndex + 1) +
      " di " + chapterCount + '</span><h2>' + escapeHtml(chapterTitle) +
      "</h2><p>" + escapeHtml(unit.subtitle) + "</p>" +
      '<div class="chapter-progress" role="progressbar" aria-label="Avanzamento del manuale" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' +
      progressPercent + '"><span style="width:' + progressPercent + '%"></span></div>' +
      '<p class="chapter-progress-label">Percorso completato: ' + progressPercent + "%</p></header>" +
      '<div class="theory-unit-body">' + renderTheorySchema(schema) +
      renderSourceIllustrations(unit) +
      '<details class="theory-map"><summary>Mappa concettuale dei nuclei</summary>' +
      '<div class="theory-map-root">' + escapeHtml(unit.map.root) + "</div>" +
      '<div class="theory-map-branches">' + mapBranches + "</div></details>" +
      '<div class="theory-lessons">' + lessons + "</div>" +
      '<h3 class="theory-section-heading">Distinzioni da tenere ferme</h3>' +
      '<div class="contrast-list">' + contrasts + "</div>" +
      '<h3 class="theory-section-heading">Caso ragionato</h3>' +
      '<section class="case-panel"><p><strong>Situazione.</strong> ' + escapeHtml(unit.case.context) +
      "</p><ol>" + caseSteps + "</ol><p class=\"case-move\"><strong>Mossa didattica.</strong> " +
      escapeHtml(unit.case.teacherMove) + '</p><p class="case-avoid"><strong>Evita.</strong> ' +
      escapeHtml(unit.case.avoid) + "</p></section>" +
      '<section class="recall-panel"><h3>Richiamo attivo</h3><p><strong>' +
      escapeHtml(unit.retrieval.question) + '</strong></p><details class="answer-toggle"><summary>Mostra la risposta e controlla il ragionamento</summary><p>' +
      escapeHtml(unit.retrieval.answer) + "</p></details></section>" +
      (readings ? '<section class="theory-sources"><h3>Da dove proseguire nei materiali</h3><ul class="theory-reading-list">' +
        readings + "</ul></section>" : "") +
      '</div><nav class="chapter-pagination" aria-label="Navigazione capitoli">' +
      previous + next + "</nav></article>";
  }

  function renderStudyUnits(focusTopicId) {
    if (focusTopicId) {
      var topic = getTopic(focusTopicId);
      if (topic) selectedDomainId = topic.domain;
    }
    var units = getStudyUnits();
    if (!units.some(function (unit) { return unit.id === selectedUnitId; })) {
      selectedUnitId = null;
    }
    var focused = focusTopicId && units.find(function (unit) {
      return unit.topicIds.indexOf(focusTopicId) !== -1;
    });
    if (focused) selectedUnitId = focused.id;
    if (!selectedUnitId && units.length) selectedUnitId = units[0].id;

    var selected = units.find(function (unit) { return unit.id === selectedUnitId; });
    if (selected && !selected.topicIds.some(function (topicId) {
      return getTopic(topicId).domain === selectedDomainId;
    })) {
      selectedDomainId = getTopic(selected.topicIds[0]).domain;
    }
    var chapterList = units.map(function (unit, index) {
      return '<button class="chapter-link' + (unit.id === selectedUnitId ? " is-selected" : "") +
        '" type="button" data-action="select-unit" data-unit-id="' + escapeHtml(unit.id) +
        '" aria-current="' + (unit.id === selectedUnitId ? "page" : "false") + '">' +
        '<span>Capitolo ' + (index + 1) + "</span><strong>" + escapeHtml(unit.title.replace(/^\d+\s*[·.-]\s*/, "")) +
        "</strong></button>";
    }).join("");
    byId("study-unit-list").innerHTML = selected
      ? '<div class="chapter-layout"><nav class="chapter-index" aria-label="Indice dei capitoli">' +
        "<h2>Indice dei capitoli</h2>" + chapterList + "</nav>" +
        '<div class="chapter-content">' + renderTheoryUnit(selected, units.indexOf(selected), units.length) +
        "</div></div>"
      : '<div class="empty-recommendations">Nessun capitolo disponibile per questo ambito.</div>';
    renderCourseMap();
  }

  function renderStudyCards(focusCardId) {
    var cards = data.cards.filter(function (card) {
      var topic = getTopic(card.topicId);
      return topic.domain === selectedDomainId;
    });
    byId("study-card-list").innerHTML = cards.length ? cards.map(function (card) {
      var topic = getTopic(card.topicId);
      return '<article class="study-card" id="' + escapeHtml(card.id) + '">' +
        '<span class="domain-pill">' + escapeHtml(getDomain(topic.domain).label) + " · " +
        escapeHtml(topic.label) + "</span><h2>" + escapeHtml(card.title) + "</h2>" +
        '<p><span class="card-label">In breve</span>' + escapeHtml(card.takeaway) + "</p>" +
        '<p><span class="card-label">Attenzione a non confondere</span>' + escapeHtml(card.confusion) + "</p>" +
        '<p><span class="card-label">Scenario in classe</span>' + escapeHtml(card.scenario) + "</p>" +
        '<div class="source-links">' + createSourceLinks(card.sourceIds) + "</div></article>";
    }).join("") : '<div class="empty-recommendations">Nessuna scheda corrisponde ai filtri selezionati.</div>';
    if (focusCardId) {
      var focused = byId(focusCardId);
      if (focused) focused.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function openStudy(cardId) {
    showScreen("screen-study");
    var card = getCard(cardId);
    selectedUnitId = null;
    if (card) selectedDomainId = getTopic(card.topicId).domain;
    renderCourseMap();
    renderStudyUnits(card ? card.topicId : null);
    renderStudyCards(cardId);
  }

  function openTopicStudy(topicId) {
    showScreen("screen-study");
    selectedUnitId = null;
    renderStudyUnits(topicId);
    renderStudyCards();
  }

  function moveUnit(offset) {
    var units = getStudyUnits();
    var currentIndex = units.findIndex(function (unit) { return unit.id === selectedUnitId; });
    var next = units[currentIndex + offset];
    if (!next) return;
    selectedUnitId = next.id;
    renderStudyUnits();
    renderStudyCards();
    byId(selectedUnitId).scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function startExam(mode) {
    if (progress.activeAttempt && !window.confirm("È già presente una prova non conclusa. Vuoi terminarla e iniziarne una nuova?")) {
      return;
    }
    var questions;
    var selectedTopicIds = [];
    var timed = mode === "exam";
    if (timed) {
      questions = selectExamQuestions();
    } else {
      var weakTopics = buildRecommendations();
      selectedTopicIds = weakTopics.slice(0, 2).map(function (item) { return item.topic.id; });
      questions = selectedTopicIds.length
        ? data.questions.filter(function (question) { return selectedTopicIds.indexOf(question.topicId) !== -1; })
        : [];
      if (questions.length < 10 && selectedTopicIds.length) {
        var preferredDomain = getTopic(selectedTopicIds[0]).domain;
        questions = questions.concat(data.questions.filter(function (question) {
          return question.domain === preferredDomain && !questions.some(function (selected) {
            return selected.id === question.id;
          });
        }));
      }
      if (questions.length < 10) {
        questions = data.questions.filter(function (question) {
          return !questions.some(function (selected) { return selected.id === question.id; });
        });
      }
      questions = shuffle(questions).slice(0, Math.min(10, questions.length));
    }
    progress.activeAttempt = makeAttempt(questions, mode, timed, selectedTopicIds);
    saveProgress();
    renderExam();
    setStatus(mode === "exam" ? "Simulazione avviata. Il tempo continua a scorrere anche se ricarichi la pagina." : "Quiz di rinforzo avviato senza timer.");
  }

  function resumeExam() {
    if (!progress.activeAttempt || !progress.activeAttempt.questionIds.length) return;
    if (progress.activeAttempt.deadline && Date.now() >= progress.activeAttempt.deadline) {
      finishAttempt(false);
      return;
    }
    renderExam();
    setStatus("Prova ripristinata dal browser.");
  }

  function renderQuestionGrid(attempt) {
    byId("question-grid").innerHTML = attempt.questionIds.map(function (questionId, index) {
      var answered = Object.prototype.hasOwnProperty.call(attempt.answers, questionId);
      var flagged = attempt.flags.indexOf(questionId) !== -1;
      var classes = "question-number" + (answered ? " is-answered" : "") +
        (flagged ? " is-flagged" : "") + (index === attempt.currentIndex ? " is-current" : "");
      return '<button type="button" class="' + classes + '" data-action="go-question" data-index="' + index +
        '" aria-label="Domanda ' + (index + 1) + (answered ? ", risposta inserita" : ", senza risposta") +
        (flagged ? ", segnata per revisione" : "") + '"' +
        (index === attempt.currentIndex ? ' aria-current="step"' : "") + ">" + (index + 1) + "</button>";
    }).join("");
  }

  function renderCurrentQuestion(attempt) {
    var questionId = attempt.questionIds[attempt.currentIndex];
    var question = getQuestion(questionId);
    var topic = getTopic(question.topicId);
    var domain = getDomain(question.domain);
    var order = attempt.optionOrder[questionId];
    var selected = attempt.answers[questionId];

    byId("question-position").textContent = String(attempt.currentIndex + 1);
    byId("question-domain").textContent = domain.label;
    byId("question-topic").textContent = topic.label;
    byId("question-prompt").textContent = question.prompt;
    byId("question-options").innerHTML = order.map(function (optionIndex, displayIndex) {
      var optionId = question.id + "-option-" + optionIndex;
      var isSelected = selected === optionId;
      return '<button type="button" class="option-button' + (isSelected ? " is-selected" : "") +
        '" data-action="select-option" data-option-id="' + escapeHtml(optionId) + '" aria-pressed="' +
        String(isSelected) + '"><span class="option-letter">' + OPTION_LETTERS[displayIndex] +
        '</span><span>' + escapeHtml(question.options[optionIndex]) + "</span></button>";
    }).join("");
    var flagged = attempt.flags.indexOf(questionId) !== -1;
    var flagButton = document.querySelector('[data-action="toggle-flag"]');
    flagButton.setAttribute("aria-pressed", String(flagged));
    flagButton.textContent = flagged ? "⚑ Segnata per revisione" : "⚑ Segna per revisione";
    byId("exam-progress").style.width =
      (Object.keys(attempt.answers).length / attempt.questionIds.length * 100) + "%";
    document.querySelector('[data-action="previous-question"]').disabled = attempt.currentIndex === 0;
    document.querySelector('[data-action="next-question"]').disabled =
      attempt.currentIndex === attempt.questionIds.length - 1;
    renderQuestionGrid(attempt);
  }

  function renderExam() {
    var attempt = progress.activeAttempt;
    if (!attempt) return;
    showScreen("screen-exam");
    byId("question-total").textContent = String(attempt.questionIds.length);
    var focusLabels = (attempt.focusTopicIds || []).map(function (topicId) {
      var topic = getTopic(topicId);
      return topic ? topic.label : "";
    }).filter(Boolean);
    byId("exam-mode-label").textContent = attempt.mode === "exam"
      ? "Simulazione completa · estrazione bilanciata"
      : "Quiz di rinforzo · senza timer" + (focusLabels.length ? " · focus: " + focusLabels.join(", ") : "");
    byId("timer-box").hidden = attempt.mode !== "exam";
    byId("exam-progress").style.width = "0%";
    renderCurrentQuestion(attempt);
    if (attempt.mode === "exam") {
      updateTimer();
      timerId = window.setInterval(updateTimer, 1000);
    }
  }

  function updateTimer() {
    var attempt = progress.activeAttempt;
    if (!attempt || !attempt.deadline) return;
    var remaining = Math.max(0, Math.ceil((attempt.deadline - Date.now()) / 1000));
    var minutes = Math.floor(remaining / 60);
    var seconds = remaining % 60;
    byId("exam-timer").textContent = String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
    byId("timer-box").classList.toggle("is-urgent", remaining <= 5 * 60);
    if (remaining === 0) finishAttempt(false);
  }

  function moveQuestion(offset) {
    var attempt = progress.activeAttempt;
    if (!attempt) return;
    var nextIndex = attempt.currentIndex + offset;
    if (nextIndex < 0 || nextIndex >= attempt.questionIds.length) return;
    attempt.currentIndex = nextIndex;
    saveProgress();
    renderCurrentQuestion(attempt);
  }

  function selectOption(optionId) {
    var attempt = progress.activeAttempt;
    if (!attempt) return;
    var questionId = attempt.questionIds[attempt.currentIndex];
    attempt.answers[questionId] = optionId;
    saveProgress();
    renderCurrentQuestion(attempt);
  }

  function toggleFlag() {
    var attempt = progress.activeAttempt;
    if (!attempt) return;
    var questionId = attempt.questionIds[attempt.currentIndex];
    var index = attempt.flags.indexOf(questionId);
    if (index === -1) attempt.flags.push(questionId);
    else attempt.flags.splice(index, 1);
    saveProgress();
    renderCurrentQuestion(attempt);
  }

  function recordAttempt(attempt, result) {
    attempt.questionIds.forEach(function (questionId) {
      var question = getQuestion(questionId);
      var topicRecord = progress.telemetry[question.topicId] || {
        seen: 0, wrong: 0, omitted: 0, patterns: {}
      };
      topicRecord.seen += 1;
      var selectedId = attempt.answers[questionId];
      var correctId = question.id + "-option-" + question.correctOption;
      if (typeof selectedId !== "string") {
        topicRecord.omitted += 1;
      } else if (selectedId !== correctId) {
        topicRecord.wrong += 1;
        topicRecord.patterns[question.pattern] = (topicRecord.patterns[question.pattern] || 0) + 1;
      }
      progress.telemetry[question.topicId] = topicRecord;
    });
    result.questionIds = attempt.questionIds;
    result.answers = attempt.answers;
    result.flags = attempt.flags;
    result.optionOrder = attempt.optionOrder;
    progress.lastResult = result;
  }

  function finishAttempt(askConfirmation) {
    var attempt = progress.activeAttempt;
    if (!attempt) return;
    var omitted = attempt.questionIds.filter(function (questionId) {
      return !Object.prototype.hasOwnProperty.call(attempt.answers, questionId);
    }).length;
    if (askConfirmation && omitted > 0 &&
        !window.confirm("Hai lasciato " + omitted + " quesiti senza risposta. Consegni comunque la prova?")) return;
    if (askConfirmation && omitted === 0 && !window.confirm("Confermi la consegna della prova?")) return;

    var correct = attempt.questionIds.filter(function (questionId) {
      var question = getQuestion(questionId);
      return attempt.answers[questionId] === question.id + "-option-" + question.correctOption;
    }).length;
    var result = {
      mode: attempt.mode,
      completedAt: Date.now(),
      durationSeconds: Math.max(0, Math.round((Date.now() - attempt.startedAt) / 1000)),
      correct: correct,
      wrong: attempt.questionIds.length - correct - omitted,
      omitted: omitted,
      score: correct * data.blueprint.pointsPerCorrect,
      totalPoints: attempt.mode === "exam" ? data.blueprint.questionsPerAttempt * data.blueprint.pointsPerCorrect : attempt.questionIds.length * data.blueprint.pointsPerCorrect,
      pass: attempt.mode === "exam" ? correct * data.blueprint.pointsPerCorrect >= data.blueprint.passScore : null
    };
    recordAttempt(attempt, result);
    progress.activeAttempt = null;
    saveProgress();
    renderResults();
    setStatus("Prova consegnata. Il risultato e le priorità di ripasso sono stati aggiornati in questo browser.");
  }

  function renderResults() {
    var result = progress.lastResult;
    if (!result) {
      showScreen("screen-dashboard");
      return;
    }
    showScreen("screen-results");
    var timeLabel = result.mode === "exam"
      ? "Durata: " + Math.floor(result.durationSeconds / 60) + " min " + (result.durationSeconds % 60) + " s"
      : "Quiz di rinforzo senza timer";
    var resultLabel = result.mode !== "exam" ? "Rinforzo completato" :
      (result.pass ? "Soglia raggiunta" : "Soglia non raggiunta");
    byId("score-summary").innerHTML =
      '<div class="score-banner' + (result.mode === "exam" && !result.pass ? " is-fail" : "") + '"><h2>' +
      resultLabel + "</h2><span>" +
      result.score + "/" + result.totalPoints + " punti" +
      (result.mode === "exam" ? " · soglia " + data.blueprint.passScore + "/100" : "") +
      " · " + escapeHtml(timeLabel) + "</span></div>" +
      '<div class="score-tile"><strong>' + result.score + "</strong><span>Punti su " + result.totalPoints + "</span></div>" +
      '<div class="score-tile"><strong>' + result.correct + "</strong><span>Corrette · +2 punti</span></div>" +
      '<div class="score-tile"><strong>' + result.wrong + "</strong><span>Errate · 0 punti</span></div>" +
      '<div class="score-tile"><strong>' + result.omitted + "</strong><span>Omesse · 0 punti</span></div>";
    renderRecommendations();
    renderAnswerReview();
  }

  function renderAnswerReview() {
    var result = progress.lastResult;
    if (!result) return;
    var questions = result.questionIds.map(getQuestion);
    if (reviewFilter === "errors") {
      questions = questions.filter(function (question) {
        var selected = result.answers[question.id];
        return !selected || selected !== question.id + "-option-" + question.correctOption;
      });
    } else if (reviewFilter === "flagged") {
      questions = questions.filter(function (question) { return result.flags.indexOf(question.id) !== -1; });
    }
    byId("answer-review").innerHTML = questions.length ? questions.map(function (question) {
      var selectedId = result.answers[question.id];
      var selectedIndex = selectedId ? Number(selectedId.slice(question.id.length + 8)) : -1;
      var correct = selectedIndex === question.correctOption;
      var topic = getTopic(question.topicId);
      var domain = getDomain(question.domain);
      var selectedText = selectedIndex >= 0 && selectedIndex < question.options.length
        ? question.options[selectedIndex] : "Nessuna risposta";
      return '<article class="review-item ' + (correct ? "is-correct" : "is-wrong") + '">' +
        '<span class="domain-pill">' + escapeHtml(domain.label) + " · " + escapeHtml(topic.label) + "</span>" +
        '<h3>' + escapeHtml(question.prompt) + "</h3>" +
        '<p class="review-answer ' + (correct ? "correct" : "wrong") + '">La tua risposta: ' +
        escapeHtml(selectedText) + "</p><p class=\"review-answer correct\">Risposta corretta: " +
        escapeHtml(question.options[question.correctOption]) + "</p><p>" +
        escapeHtml(question.explanation) + "</p><button class=\"button\" type=\"button\" data-action=\"open-topic\" data-topic-id=\"" +
        escapeHtml(question.topicId) + '">Apri l’unità di teoria</button><div class="source-links">' +
        createSourceLinks(question.sourceIds) + "</div></article>";
    }).join("") : '<div class="empty-recommendations">Nessun quesito corrisponde a questo filtro.</div>';
  }

  function handleClick(event) {
    var actionElement = event.target.closest("[data-action]");
    if (actionElement) {
      var action = actionElement.getAttribute("data-action");
      if (action === "dashboard") {
        if (progress.activeAttempt && !window.confirm("La prova è in corso. Vuoi lasciarla salvata e tornare al percorso?")) return;
        showScreen("screen-dashboard");
        renderRecommendations();
      } else if (action === "study") {
        showScreen("screen-study");
        selectedUnitId = null;
        renderStudyUnits();
        renderStudyCards();
      } else if (action === "open-card") {
        openStudy(actionElement.getAttribute("data-card-id"));
      } else if (action === "open-topic") {
        openTopicStudy(actionElement.getAttribute("data-topic-id"));
      } else if (action === "jump-domain") {
        showScreen("screen-study");
        selectedDomainId = actionElement.getAttribute("data-domain-id");
        var domainTopics = data.knowledge.topics.filter(function (topic) {
          return topic.domain === selectedDomainId;
        });
        var domainUnit = getStudyUnits().find(function (unit) {
          return unit.topicIds.some(function (topicId) {
            return domainTopics.some(function (topic) { return topic.id === topicId; });
          });
        });
        selectedUnitId = domainUnit ? domainUnit.id : null;
        renderStudyUnits();
        renderStudyCards();
        if (selectedUnitId) byId(selectedUnitId).scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (action === "select-unit") {
        selectedUnitId = actionElement.getAttribute("data-unit-id");
        renderStudyUnits();
        renderStudyCards();
        byId(selectedUnitId).scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (action === "previous-unit") {
        moveUnit(-1);
      } else if (action === "next-unit") {
        moveUnit(1);
      } else if (action === "restart-manual") {
        var firstUnit = getStudyUnits()[0];
        selectedUnitId = firstUnit.id;
        selectedDomainId = getTopic(firstUnit.topicIds[0]).domain;
        renderStudyUnits();
        renderStudyCards();
        byId(selectedUnitId).scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (action === "start-exam") {
        startExam("exam");
      } else if (action === "start-practice") {
        startExam("practice");
      } else if (action === "resume-exam") {
        resumeExam();
      } else if (action === "previous-question") {
        moveQuestion(-1);
      } else if (action === "next-question") {
        moveQuestion(1);
      } else if (action === "toggle-flag") {
        toggleFlag();
      } else if (action === "select-option") {
        selectOption(actionElement.getAttribute("data-option-id"));
      } else if (action === "go-question") {
        progress.activeAttempt.currentIndex = Number(actionElement.getAttribute("data-index"));
        saveProgress();
        renderCurrentQuestion(progress.activeAttempt);
      } else if (action === "submit-exam") {
        finishAttempt(true);
      } else if (action === "reset-progress") {
        if (window.confirm("Vuoi eliminare la prova salvata, i risultati e tutte le statistiche locali?")) {
          progress = createEmptyProgress();
          saveProgress();
          renderRecommendations();
          setStatus("Progressi locali azzerati.");
        }
      }
      return;
    }
    var filterButton = event.target.closest("[data-review-filter]");
    if (filterButton) {
      reviewFilter = filterButton.getAttribute("data-review-filter");
      document.querySelectorAll("[data-review-filter]").forEach(function (button) {
        button.classList.toggle("is-selected", button === filterButton);
      });
      renderAnswerReview();
    }
  }

  function bindEvents() {
    document.addEventListener("click", handleClick);
    window.addEventListener("hashchange", function () {
      if (window.location.hash === "#study") {
        showScreen("screen-study");
        renderStudyUnits();
        renderStudyCards();
      } else if (window.location.hash === "#dashboard") {
        showScreen("screen-dashboard");
      }
    });
  }

  function initialize() {
    Promise.all([
      fetch("data/blueprint.json").then(function (response) {
        if (!response.ok) throw new Error("Impossibile caricare la configurazione della prova.");
        return response.json();
      }),
      fetch("data/knowledge-base.json").then(function (response) {
        if (!response.ok) throw new Error("Impossibile caricare la mappa del programma.");
        return response.json();
      }),
      fetch("data/question-bank.json").then(function (response) {
        if (!response.ok) throw new Error("Impossibile caricare la banca dei quesiti.");
        return response.json();
      }),
      fetch("data/study-cards.json").then(function (response) {
        if (!response.ok) throw new Error("Impossibile caricare le schede di teoria.");
        return response.json();
      }),
      fetch("data/theory-units.json").then(function (response) {
        if (!response.ok) throw new Error("Impossibile caricare il percorso di teoria.");
        return response.json();
      }),
      fetch("data/theory-schemas.json").then(function (response) {
        if (!response.ok) throw new Error("Impossibile caricare gli schemi visuali di teoria.");
        return response.json();
      })
    ]).then(function (files) {
      data = {
        blueprint: files[0],
        knowledge: files[1],
        questions: files[2],
        cards: files[3],
        units: files[4],
        schemas: files[5]
      };
      validateContent();
      progress = readProgress();
      bindEvents();
      renderBlueprint();
      renderCourseMap();
      renderRecommendations();
      if (window.location.hash === "#dashboard") {
        showScreen("screen-dashboard");
      } else {
        showScreen("screen-study");
        renderStudyUnits();
        renderStudyCards();
      }
    }).catch(function (error) {
      console.error("Impossibile inizializzare il modulo Concorso.", error);
      setError("Il modulo non è stato caricato: " + error.message + " Verifica di aprire il sito tramite HTTP/HTTPS.");
    });
  }

  initialize();
}());
