/**
 * Motor Interativo dos 5 Modos de Desafios & Jogos — Laboratório Virtual CIEC
 * Modos: tradicional | visual (4 Imagens HD) | cacapalavras | forca | mixado
 * 100% Offline, integrado ao window.CIEC_SFX e acessível por teclado.
 */
(function () {
  const root = document.getElementById("quiz-app");
  if (!root || !window.CIEC_QUIZ_DATA) return;

  const DATA = window.CIEC_QUIZ_DATA;
  const CARDS = window.CIEC_CARD_IMAGES || {};
  const METHODS = window.SEPARATION_METHODS || [];
  const sfx = () => window.CIEC_SFX;

  const MODE_META = {
    tradicional: {
      id: "tradicional",
      icon: "📝",
      badge: "8 Questões",
      title: "Questionário Tradicional",
      desc: "Perguntas contextualizadas de múltipla escolha (A–D) com explicação científica imediata a cada resposta."
    },
    visual: {
      id: "visual",
      icon: "🖼️",
      badge: "4 Imagens HD",
      title: "Qual é a Imagem?",
      desc: "Observe 4 ilustrações científicas em alta definição e identifique qual montagem corresponde ao método pedido."
    },
    cacapalavras: {
      id: "cacapalavras",
      icon: "🔎",
      badge: "Tabuleiro 12×12",
      title: "Caça-Palavras Químico",
      desc: "Encontre 8 termos essenciais de separação de misturas e vidrarias usando as dicas científicas ao lado."
    },
    forca: {
      id: "forca",
      icon: "🧪",
      badge: "5 Palavras",
      title: "Jogo da Forca de Laboratório",
      desc: "Descubra o termo científico pelas pistas antes que os 6 tubos de estabilidade se esgotem!"
    },
    mixado: {
      id: "mixado",
      icon: "⚡",
      badge: "Maratona CIEC (8 Etapas)",
      title: "Desafio Mixado — Todos os Estilos",
      desc: "Misture Múltipla Escolha, Qual é a Imagem (4 fotos HD), Forca de Laboratório e Caça-Palavras Relâmpago em uma única partida!"
    }
  };

  let session = null;
  let hangmanKeyHandler = null;

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function getMethodTitle(methodId) {
    const found = METHODS.find((m) => m.id === methodId);
    return found ? found.title : methodId;
  }

  function stopSpeech() {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }

  function speakText(text) {
    if (!window.speechSynthesis || !text) return;
    stopSpeech();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "pt-BR";
    utter.rate = 1.0;
    const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    const ptVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("pt"));
    if (ptVoice) utter.voice = ptVoice;
    window.speechSynthesis.speak(utter);
  }

  function clearKeyboardListeners() {
    if (hangmanKeyHandler) {
      document.removeEventListener("keydown", hangmanKeyHandler);
      hangmanKeyHandler = null;
    }
  }

  function updateQueryParam(modeId) {
    try {
      const url = new URL(window.location.href);
      if (modeId) url.searchParams.set("modo", modeId);
      else url.searchParams.delete("modo");
      window.history.replaceState({}, "", url.toString());
    } catch (_) {
      // Ignora em contextos restritos
    }
  }

  // =========================================================================
  // TELA INICIAL — SELETOR DOS 5 MODOS
  // =========================================================================
  function renderModeSelector() {
    stopSpeech();
    clearKeyboardListeners();
    session = null;
    updateQueryParam("");

    const order = ["mixado", "tradicional", "visual", "cacapalavras", "forca"];
    root.innerHTML = `
      <section class="quiz-hero-banner">
        <div>
          <h2>🎯 Central de Desafios &amp; Jogos — Separação de Misturas</h2>
          <p>
            Escolha um estilo de desafio ou encare o <strong>Desafio Mixado</strong> reunindo questões tradicionais, identificação visual com 4 imagens HD, caça-palavras e forca de laboratório!
          </p>
        </div>
      </section>

      <section class="quiz-mode-grid" aria-label="Escolher modo de jogo">
        ${order
          .map((id) => {
            const m = MODE_META[id];
            const mixedCls = id === "mixado" ? "quiz-mode-card--mixed" : "";
            return `
              <button type="button" class="quiz-mode-card ${mixedCls}" data-mode="${m.id}">
                <div class="quiz-mode-top">
                  <span class="quiz-mode-icon" aria-hidden="true">${m.icon}</span>
                  <span class="quiz-mode-badge">${m.badge}</span>
                </div>
                <h3>${m.title}</h3>
                <p>${m.desc}</p>
                <span class="quiz-mode-cta">Iniciar Desafio &rarr;</span>
              </button>
            `;
          })
          .join("")}
      </section>
    `;

    root.querySelectorAll(".quiz-mode-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        sfx()?.click();
        startMode(btn.dataset.mode);
      });
    });
  }

  // =========================================================================
  // CONSTRUTORES DE SESSÃO
  // =========================================================================
  function buildMcqStep(q) {
    const indexed = q.options.map((text, idx) => ({
      text,
      isCorrect: idx === q.answerIndex
    }));
    const mixedOpts = shuffle(indexed);
    return {
      type: "mcq",
      badge: "📝 Múltipla Escolha",
      category: q.category,
      question: q.question,
      options: mixedOpts,
      explanation: q.explanation,
      speakPrompt: `${q.question} Alternativas: ${mixedOpts
        .map((o, i) => `${["A", "B", "C", "D"][i]}: ${o.text}`)
        .join(". ")}`
    };
  }

  function buildVisualStep(vq) {
    const mixedOptions = shuffle(vq.options);
    return {
      type: "visual",
      badge: "🖼️ Qual é a Imagem?",
      prompt: vq.prompt,
      correctMethodId: vq.correctMethodId,
      options: mixedOptions,
      explanation: vq.explanation,
      speakPrompt: vq.prompt
    };
  }

  function buildHangmanStep(h) {
    return {
      type: "hangman",
      badge: "🧪 Forca de Laboratório",
      word: h.word.toUpperCase(),
      display: h.display,
      categoryHint: h.categoryHint,
      clue: h.clue,
      explanation: h.explanation,
      speakPrompt: `Forca de laboratório. Dica da categoria ${h.categoryHint}: ${h.clue}`
    };
  }

  function buildWordSearchStep(gridSize, wordCount) {
    return {
      type: "wordsearch",
      badge: wordCount <= 5 ? "🔎 Caça-Palavras Relâmpago" : "🔎 Caça-Palavras Químico",
      gridSize,
      wordCount,
      speakPrompt: `Caça-Palavras Químico. Encontre ${wordCount} palavras relacionadas à separação de misturas usando as dicas ao lado.`
    };
  }

  function startMode(modeId) {
    stopSpeech();
    clearKeyboardListeners();
    if (!MODE_META[modeId]) modeId = "tradicional";
    updateQueryParam(modeId);

    const mcqs = shuffle(DATA.traditionalQuestions);
    const visuals = shuffle(DATA.visualQuestions);
    const hangmen = shuffle(DATA.hangmanBank);
    let steps = [];

    if (modeId === "tradicional") {
      steps = mcqs.slice(0, 8).map(buildMcqStep);
    } else if (modeId === "visual") {
      steps = visuals.slice(0, 8).map(buildVisualStep);
    } else if (modeId === "forca") {
      steps = hangmen.slice(0, 5).map(buildHangmanStep);
    } else if (modeId === "cacapalavras") {
      steps = [buildWordSearchStep(12, 8)];
    } else if (modeId === "mixado") {
      steps = [
        buildMcqStep(mcqs[0]),
        buildVisualStep(visuals[0]),
        buildHangmanStep(hangmen[0]),
        buildMcqStep(mcqs[1]),
        buildVisualStep(visuals[1]),
        buildWordSearchStep(10, 4),
        buildHangmanStep(hangmen[1]),
        buildVisualStep(visuals[2])
      ];
    }

    session = {
      modeId,
      modeMeta: MODE_META[modeId],
      steps,
      stepIdx: 0,
      score: 0,
      correctUnits: 0,
      totalUnits: 0
    };

    renderCurrentStep();
  }

  // =========================================================================
  // HUD COMPARTILHADO E ORQUESTRADOR DE ETAPAS
  // =========================================================================
  function renderHud(step) {
    const total = session.steps.length;
    const pct = total > 0 ? Math.round(((session.stepIdx + 1) / total) * 100) : 100;
    const stepLabel =
      total === 1
        ? session.modeMeta.title
        : `Etapa ${session.stepIdx + 1} de ${total}`;

    return `
      <div class="quiz-hud">
        <div class="quiz-hud-top">
          <div class="quiz-hud-title-wrap">
            <span class="quiz-stage-pill">${step.badge}</span>
            <span class="quiz-stage-sub">${session.modeMeta.title} &bull; ${stepLabel}</span>
          </div>
          <div class="quiz-hud-actions">
            <span id="hud-score" class="quiz-score-pill" aria-live="polite">🏆 ${session.score} pts</span>
            <button id="hud-speak-btn" class="quiz-hud-btn" type="button">🔊 Ouvir Enunciado</button>
            <button id="hud-exit-btn" class="quiz-hud-btn" type="button">🔄 Trocar Modo</button>
          </div>
        </div>
        <div class="quiz-progress-track" aria-hidden="true">
          <div class="quiz-progress-fill" style="width:${pct}%"></div>
        </div>
      </div>
    `;
  }

  function bindHudActions(step) {
    const speakBtn = document.getElementById("hud-speak-btn");
    const exitBtn = document.getElementById("hud-exit-btn");
    if (speakBtn) {
      speakBtn.onclick = () => {
        sfx()?.click();
        speakText(step.speakPrompt || "");
      };
    }
    if (exitBtn) {
      exitBtn.onclick = () => {
        sfx()?.click();
        renderModeSelector();
      };
    }
  }

  function advanceStep() {
    stopSpeech();
    clearKeyboardListeners();
    session.stepIdx++;
    if (session.stepIdx >= session.steps.length) {
      renderSummary();
    } else {
      renderCurrentStep();
    }
  }

  function renderCurrentStep() {
    stopSpeech();
    clearKeyboardListeners();
    const step = session.steps[session.stepIdx];
    if (!step) {
      renderSummary();
      return;
    }

    if (step.type === "mcq") renderMcqStep(step);
    else if (step.type === "visual") renderVisualStep(step);
    else if (step.type === "hangman") renderHangmanStep(step);
    else if (step.type === "wordsearch") renderWordSearchStep(step);
  }

  function appendFeedbackAndNext(container, ok, title, explanation) {
    const isLast = session.stepIdx >= session.steps.length - 1;
    const box = document.createElement("div");
    box.className = `quiz-feedback-box ${ok ? "is-success" : "is-error"}`;
    box.setAttribute("role", "status");
    box.setAttribute("aria-live", "polite");
    box.innerHTML = `
      <strong>${ok ? "✅ " : "❌ "}${title}</strong>
      <p>${explanation}</p>
      <div class="quiz-next-row">
        <button id="quiz-next-btn" class="sim-btn-primary" type="button" style="width:auto;min-width:210px;">
          ${isLast ? "🏁 Ver Resultado Final" : "Próxima Etapa &rarr;"}
        </button>
      </div>
    `;
    container.appendChild(box);
    const nextBtn = document.getElementById("quiz-next-btn");
    nextBtn.onclick = () => {
      sfx()?.click();
      advanceStep();
    };
    nextBtn.focus();
  }

  // =========================================================================
  // MODO 1: TRADICIONAL (MÚLTIPLA ESCOLHA A-D)
  // =========================================================================
  function renderMcqStep(step) {
    const letters = ["A", "B", "C", "D"];
    root.innerHTML = `
      ${renderHud(step)}
      <section class="quiz-stage-card">
        <span class="quiz-question-meta">${step.category}</span>
        <h3 class="quiz-question-text">${step.question}</h3>
        <div id="mcq-options" class="mcq-options">
          ${step.options
            .map(
              (opt, idx) => `
            <button type="button" class="mcq-btn" data-idx="${idx}">
              <span class="mcq-letter">${letters[idx]}</span>
              <span>${opt.text}</span>
            </button>
          `
            )
            .join("")}
        </div>
        <div id="step-feedback-slot"></div>
      </section>
    `;
    bindHudActions(step);

    let answered = false;
    const buttons = Array.from(root.querySelectorAll(".mcq-btn"));
    buttons.forEach((btn) => {
      btn.onclick = () => {
        if (answered) return;
        answered = true;
        const chosenIdx = Number(btn.dataset.idx);
        const chosen = step.options[chosenIdx];
        session.totalUnits++;

        buttons.forEach((b, i) => {
          b.disabled = true;
          if (step.options[i].isCorrect) b.classList.add("is-correct");
        });

        if (chosen.isCorrect) {
          session.score += 100;
          session.correctUnits++;
          sfx()?.successChime();
          document.getElementById("hud-score").textContent = `🏆 ${session.score} pts`;
          appendFeedbackAndNext(
            document.getElementById("step-feedback-slot"),
            true,
            "Resposta Correta! (+100 pts)",
            step.explanation
          );
        } else {
          btn.classList.add("is-wrong");
          sfx()?.warningBeep();
          appendFeedbackAndNext(
            document.getElementById("step-feedback-slot"),
            false,
            "Ops! Veja a explicação científica:",
            step.explanation
          );
        }
      };
    });
  }

  // =========================================================================
  // MODO 2: QUAL É A IMAGEM? (4 IMAGENS HD)
  // =========================================================================
  function renderVisualStep(step) {
    const letters = ["A", "B", "C", "D"];
    root.innerHTML = `
      ${renderHud(step)}
      <section class="quiz-stage-card">
        <span class="quiz-question-meta">Identificação Visual HD (4 Imagens)</span>
        <h3 class="quiz-question-text">${step.prompt}</h3>
        <div id="visual-options" class="visual-options-grid">
          ${step.options
            .map((methodId, idx) => {
              const src = CARDS[methodId] || "";
              return `
                <button type="button" class="visual-option-card" data-method="${methodId}" aria-label="Alternativa ${letters[idx]}">
                  <span class="visual-option-badge">${letters[idx]}</span>
                  <div class="visual-option-img-wrap">
                    <img class="visual-option-img" src="${src}" alt="Ilustração de método de separação — opção ${letters[idx]}" />
                  </div>
                  <span class="visual-option-label">Clique para selecionar (${letters[idx]})</span>
                </button>
              `;
            })
            .join("")}
        </div>
        <div id="step-feedback-slot"></div>
      </section>
    `;
    bindHudActions(step);

    let answered = false;
    const cards = Array.from(root.querySelectorAll(".visual-option-card"));
    cards.forEach((card) => {
      card.onclick = () => {
        if (answered) return;
        answered = true;
        const chosenId = card.dataset.method;
        const ok = chosenId === step.correctMethodId;
        session.totalUnits++;

        cards.forEach((c) => {
          c.disabled = true;
          const mId = c.dataset.method;
          c.querySelector(".visual-option-label").textContent = getMethodTitle(mId);
          if (mId === step.correctMethodId) c.classList.add("is-correct");
        });

        if (ok) {
          session.score += 100;
          session.correctUnits++;
          sfx()?.successChime();
          document.getElementById("hud-score").textContent = `🏆 ${session.score} pts`;
          appendFeedbackAndNext(
            document.getElementById("step-feedback-slot"),
            true,
            `Exato! É ${getMethodTitle(step.correctMethodId)} (+100 pts)`,
            step.explanation
          );
        } else {
          card.classList.add("is-wrong");
          sfx()?.warningBeep();
          appendFeedbackAndNext(
            document.getElementById("step-feedback-slot"),
            false,
            `A imagem correta era ${getMethodTitle(step.correctMethodId)}`,
            step.explanation
          );
        }
      };
    });
  }

  // =========================================================================
  // MODO 3: JOGO DA FORCA DE LABORATÓRIO
  // =========================================================================
  function renderHangmanStep(step) {
    const maxMisses = 6;
    const guessed = new Set();
    let misses = 0;
    let finished = false;
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

    function drawHangmanUI() {
      const won = step.word.split("").every((ch) => guessed.has(ch));
      const lost = misses >= maxMisses && !won;
      finished = won || lost;

      const tubesHtml = Array.from({ length: maxMisses }, (_, i) => {
        const isLost = i < misses;
        return `<div class="lab-tube ${isLost ? "is-lost" : ""}" aria-hidden="true"></div>`;
      }).join("");

      const slotsHtml = step.word
        .split("")
        .map((ch) => {
          const hit = guessed.has(ch);
          const show = hit || lost;
          const cls = hit ? "is-revealed" : lost ? "is-missed-reveal" : "";
          return `<div class="hangman-slot ${cls}">${show ? ch : ""}</div>`;
        })
        .join("");

      const keysHtml = alphabet
        .map((letter) => {
          const used = guessed.has(letter);
          const isHit = used && step.word.includes(letter);
          const isMiss = used && !step.word.includes(letter);
          const cls = isHit ? "is-hit" : isMiss ? "is-miss" : "";
          return `<button type="button" class="hk-key ${cls}" data-letter="${letter}" ${
            used || finished ? "disabled" : ""
          }>${letter}</button>`;
        })
        .join("");

      root.innerHTML = `
        ${renderHud(step)}
        <section class="quiz-stage-card">
          <div class="hangman-layout">
            <div class="hangman-meter-card">
              <h4>🧪 Estabilidade da Bancada</h4>
              <div class="lab-gauge-tubes">${tubesHtml}</div>
              <span class="hangman-chances">Chances restantes: ${Math.max(0, maxMisses - misses)} de ${maxMisses}</span>
              <span class="quiz-question-meta" style="margin:0;">${step.categoryHint}</span>
            </div>

            <div>
              <div class="hangman-clue-box">
                <strong>💡 Pista Científica:</strong>
                <p>${step.clue}</p>
              </div>

              <div class="hangman-slots" aria-label="Palavra secreta com ${step.word.length} letras">
                ${slotsHtml}
              </div>

              <div class="hangman-keyboard" role="group" aria-label="Teclado de letras A até Z">
                ${keysHtml}
              </div>

              <div id="step-feedback-slot"></div>
            </div>
          </div>
        </section>
      `;

      bindHudActions(step);

      if (!finished) {
        root.querySelectorAll(".hk-key").forEach((btn) => {
          btn.onclick = () => tryLetter(btn.dataset.letter);
        });
      } else {
        const feedbackSlot = document.getElementById("step-feedback-slot");
        if (won) {
          appendFeedbackAndNext(
            feedbackSlot,
            true,
            `Palavra Descoberta: ${step.display}! (+${misses === 0 ? 170 : 150} pts)`,
            step.explanation
          );
        } else {
          appendFeedbackAndNext(
            feedbackSlot,
            false,
            `Fim das tentativas! A resposta era: ${step.display}`,
            step.explanation
          );
        }
      }
    }

    function tryLetter(letter) {
      if (finished || guessed.has(letter)) return;
      guessed.add(letter);

      if (step.word.includes(letter)) {
        sfx()?.glassClink();
      } else {
        misses++;
        sfx()?.warningBeep();
      }

      const won = step.word.split("").every((ch) => guessed.has(ch));
      const lost = misses >= maxMisses && !won;
      if (won) {
        session.totalUnits++;
        session.correctUnits++;
        session.score += misses === 0 ? 170 : 150;
        sfx()?.successChime();
      } else if (lost) {
        session.totalUnits++;
      }

      drawHangmanUI();
    }

    clearKeyboardListeners();
    hangmanKeyHandler = (e) => {
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
      const key = e.key ? e.key.toUpperCase() : "";
      if (/^[A-Z]$/.test(key) && !finished) {
        tryLetter(key);
      }
    };
    document.addEventListener("keydown", hangmanKeyHandler);

    drawHangmanUI();
  }

  // =========================================================================
  // MODO 4: CAÇA-PALAVRAS QUÍMICO (12x12 ou 10x10 RELÂMPAGO)
  // =========================================================================
  function generateWordSearch(size, count) {
    const grid = Array.from({ length: size }, () => Array(size).fill(""));
    const candidates = shuffle(DATA.wordSearchBank)
      .filter((w) => w.word.length <= size)
      .sort((a, b) => b.word.length - a.word.length);

    const placed = [];

    function canPlace(word, r, c, dr, dc) {
      for (let i = 0; i < word.length; i++) {
        const nr = r + dr * i;
        const nc = c + dc * i;
        if (nr < 0 || nr >= size || nc < 0 || nc >= size) return false;
        const existing = grid[nr][nc];
        if (existing !== "" && existing !== word[i]) return false;
      }
      return true;
    }

    function placeWord(entry) {
      const dirs = shuffle([
        [0, 1],
        [1, 0]
      ]);
      // Tentativas aleatórias rápidas
      for (let attempt = 0; attempt < 220; attempt++) {
        const [dr, dc] = dirs[attempt % dirs.length];
        const maxR = dr === 0 ? size - 1 : size - entry.word.length;
        const maxC = dc === 0 ? size - 1 : size - entry.word.length;
        if (maxR < 0 || maxC < 0) continue;
        const r = Math.floor(Math.random() * (maxR + 1));
        const c = Math.floor(Math.random() * (maxC + 1));
        if (canPlace(entry.word, r, c, dr, dc)) {
          const cells = [];
          for (let i = 0; i < entry.word.length; i++) {
            const nr = r + dr * i;
            const nc = c + dc * i;
            grid[nr][nc] = entry.word[i];
            cells.push(`${nr},${nc}`);
          }
          placed.push({ ...entry, cells, found: false });
          return true;
        }
      }
      // Varredura determinística de garantia
      for (const [dr, dc] of dirs) {
        const maxR = dr === 0 ? size - 1 : size - entry.word.length;
        const maxC = dc === 0 ? size - 1 : size - entry.word.length;
        for (let r = 0; r <= maxR; r++) {
          for (let c = 0; c <= maxC; c++) {
            if (canPlace(entry.word, r, c, dr, dc)) {
              const cells = [];
              for (let i = 0; i < entry.word.length; i++) {
                const nr = r + dr * i;
                const nc = c + dc * i;
                grid[nr][nc] = entry.word[i];
                cells.push(`${nr},${nc}`);
              }
              placed.push({ ...entry, cells, found: false });
              return true;
            }
          }
        }
      }
      return false;
    }

    for (const item of candidates) {
      if (placed.length >= count) break;
      placeWord(item);
    }

    const letters = "ABCDEFGHILMNOPQRSTUVXZ";
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!grid[r][c]) {
          grid[r][c] = letters[Math.floor(Math.random() * letters.length)];
        }
      }
    }

    return { size, grid, placed };
  }

  function renderWordSearchStep(step) {
    const board = generateWordSearch(step.gridSize, step.wordCount);
    session.totalUnits += board.placed.length;

    let anchorCell = null; // { r, c } para seleção por 2 cliques
    let draggingStart = null;
    let dragPath = [];
    let hintedKey = "";
    let lastNotice = "Clique na 1ª letra e na última letra de uma palavra (ou arraste sobre ela).";
    let completed = false;

    function getLinePath(r1, c1, r2, c2) {
      if (r1 !== r2 && c1 !== c2) return [];
      const dr = Math.sign(r2 - r1);
      const dc = Math.sign(c2 - c1);
      const len = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1)) + 1;
      const res = [];
      for (let i = 0; i < len; i++) {
        res.push(`${r1 + dr * i},${c1 + dc * i}`);
      }
      return res;
    }

    function tryCommitPath(pathKeys) {
      if (pathKeys.length < 3 || completed) return false;
      const forwardWord = pathKeys
        .map((k) => {
          const [r, c] = k.split(",").map(Number);
          return board.grid[r][c];
        })
        .join("");
      const reverseWord = forwardWord.split("").reverse().join("");
      const pathSig = pathKeys.join("|");
      const revSig = pathKeys.slice().reverse().join("|");

      const match = board.placed.find((w) => {
        if (w.found) return false;
        const wSig = w.cells.join("|");
        if (pathSig === wSig || revSig === wSig) return true;
        return forwardWord === w.word || reverseWord === w.word;
      });

      if (!match) return false;

      match.found = true;
      // Garantir que as células da palavra fiquem marcadas mesmo se o aluno achou outra ocorrência
      if (forwardWord === match.word || reverseWord === match.word) {
        match.matchedKeys = pathKeys.slice();
      } else {
        match.matchedKeys = match.cells.slice();
      }
      hintedKey = "";
      session.score += 100;
      session.correctUnits++;
      sfx()?.successChime();
      lastNotice = `✅ Encontrou ${match.display}! ${match.clue}`;

      if (board.placed.every((w) => w.found)) {
        completed = true;
        lastNotice = "🎉 Parabéns! Todas as palavras foram encontradas no tabuleiro!";
      }
      return true;
    }

    function drawWordSearch() {
      const foundCells = new Set();
      board.placed.forEach((w) => {
        if (w.found) {
          (w.matchedKeys || w.cells).forEach((k) => foundCells.add(k));
        }
      });
      const selectSet = new Set(dragPath);
      const foundCount = board.placed.filter((w) => w.found).length;

      let cellsHtml = "";
      for (let r = 0; r < board.size; r++) {
        for (let c = 0; c < board.size; c++) {
          const key = `${r},${c}`;
          const cls = [
            "ws-cell",
            foundCells.has(key) ? "is-found" : "",
            anchorCell && anchorCell.r === r && anchorCell.c === c ? "is-anchor" : "",
            selectSet.has(key) ? "is-selecting" : "",
            hintedKey === key ? "is-hint" : ""
          ]
            .filter(Boolean)
            .join(" ");
          cellsHtml += `<button type="button" class="${cls}" data-r="${r}" data-c="${c}" aria-label="Linha ${r + 1} Coluna ${c + 1}: letra ${board.grid[r][c]}">${board.grid[r][c]}</button>`;
        }
      }

      root.innerHTML = `
        ${renderHud(step)}
        <section class="quiz-stage-card">
          <div class="ws-layout">
            <div class="ws-board-wrap">
              <div id="ws-grid" class="ws-grid" style="grid-template-columns: repeat(${board.size}, minmax(0, 1fr));">
                ${cellsHtml}
              </div>
              <p class="ws-hint-text" aria-live="polite">${lastNotice}</p>
            </div>

            <div class="ws-clues-panel">
              <h3>🔎 Dicas (${foundCount} / ${board.placed.length} encontradas)</h3>
              <ul class="ws-clues-list">
                ${board.placed
                  .map(
                    (w) => `
                  <li class="ws-clue-item ${w.found ? "is-found" : ""}">
                    <span class="ws-clue-word">${w.found ? `✅ ${w.display}` : `❔ ${w.word.length} letras`}</span>
                    <span>${w.clue}</span>
                  </li>
                `
                  )
                  .join("")}
              </ul>
              ${
                !completed
                  ? `<button id="ws-hint-btn" class="sim-btn-secondary" type="button">💡 Revelar 1ª Letra de uma Palavra (-25 pts)</button>`
                  : ""
              }
              <div id="step-feedback-slot"></div>
            </div>
          </div>
        </section>
      `;

      bindHudActions(step);

      const gridEl = document.getElementById("ws-grid");
      const hintBtn = document.getElementById("ws-hint-btn");
      if (hintBtn) {
        hintBtn.onclick = () => {
          const pending = board.placed.find((w) => !w.found);
          if (!pending) return;
          sfx()?.click();
          hintedKey = pending.cells[0];
          session.score = Math.max(0, session.score - 25);
          lastNotice = `💡 Dica destacada em laranja: primeira letra de uma palavra de ${pending.word.length} letras!`;
          drawWordSearch();
        };
      }

      if (completed) {
        appendFeedbackAndNext(
          document.getElementById("step-feedback-slot"),
          true,
          "Caça-Palavras Concluído!",
          "Você localizou todos os conceitos científicos de separação de misturas no quadro."
        );
        return;
      }

      function paintSelectionVisual() {
        const s = new Set(dragPath);
        gridEl.querySelectorAll(".ws-cell").forEach((cell) => {
          const key = `${cell.dataset.r},${cell.dataset.c}`;
          cell.classList.toggle("is-selecting", s.has(key));
        });
      }

      function cellFromPointer(e) {
        const target = document.elementFromPoint(e.clientX, e.clientY);
        if (!target || !target.classList || !target.classList.contains("ws-cell")) return null;
        return { r: Number(target.dataset.r), c: Number(target.dataset.c) };
      }

      gridEl.addEventListener("pointerdown", (e) => {
        const cellEl = e.target.closest(".ws-cell");
        if (!cellEl) return;
        const r = Number(cellEl.dataset.r);
        const c = Number(cellEl.dataset.c);
        draggingStart = { r, c };
        dragPath = [`${r},${c}`];
        paintSelectionVisual();
      });

      gridEl.addEventListener("pointermove", (e) => {
        if (!draggingStart) return;
        const cur = cellFromPointer(e);
        if (!cur) return;
        const line = getLinePath(draggingStart.r, draggingStart.c, cur.r, cur.c);
        if (line.length > 0) {
          dragPath = line;
          paintSelectionVisual();
        }
      });

      const finishPointer = (e) => {
        if (!draggingStart) return;
        const start = draggingStart;
        draggingStart = null;
        const cur = cellFromPointer(e) || start;
        const line = getLinePath(start.r, start.c, cur.r, cur.c);

        // Se arrastou por >= 3 células, valida direto
        if (line.length >= 3) {
          anchorCell = null;
          dragPath = [];
          if (!tryCommitPath(line)) {
            sfx()?.warningBeep();
            lastNotice = "Essa sequência não corresponde a uma palavra pendente. Tente novamente!";
          }
          drawWordSearch();
          return;
        }

        // Caso contrário, trata como clique único (modo 2 cliques acessível)
        dragPath = [];
        if (!anchorCell) {
          sfx()?.click();
          anchorCell = { r: start.r, c: start.c };
          lastNotice = `1ª letra marcada (${board.grid[start.r][start.c]}). Agora clique na última letra na mesma linha ou coluna.`;
          drawWordSearch();
        } else if (anchorCell.r === start.r && anchorCell.c === start.c) {
          anchorCell = null;
          lastNotice = "Marcação cancelada. Selecione o início de uma palavra.";
          drawWordSearch();
        } else {
          const twoClickLine = getLinePath(anchorCell.r, anchorCell.c, start.r, start.c);
          anchorCell = null;
          if (twoClickLine.length >= 3 && tryCommitPath(twoClickLine)) {
            drawWordSearch();
          } else {
            sfx()?.warningBeep();
            lastNotice = "As duas letras precisam estar alinhadas na horizontal ou vertical formando uma palavra da lista.";
            drawWordSearch();
          }
        }
      };

      gridEl.addEventListener("pointerup", finishPointer);
      gridEl.addEventListener("pointercancel", () => {
        draggingStart = null;
        dragPath = [];
        paintSelectionVisual();
      });
    }

    drawWordSearch();
  }

  // =========================================================================
  // COMPROVANTE FINAL DE DESEMPENHO CIEC
  // =========================================================================
  function renderSummary() {
    stopSpeech();
    clearKeyboardListeners();
    const total = Math.max(1, session.totalUnits);
    const pct = Math.min(100, Math.round((session.correctUnits / total) * 100));
    const stars = pct >= 85 ? "⭐⭐⭐" : pct >= 55 ? "⭐⭐" : "⭐";
    const msg =
      pct >= 85
        ? "Excelente domínio científico! Você demonstrou segurança nos conceitos e métodos de separação."
        : pct >= 55
        ? "Bom desempenho! Revise os pontos de erro nos simuladores interativos para alcançar 3 estrelas."
        : "Continue praticando! Explore o mosaico e os 8 simuladores para consolidar cada método.";

    const todayStr = new Date().toLocaleDateString("pt-BR");

    root.innerHTML = `
      <section class="quiz-summary-card">
        <div class="summary-header">
          <div>
            <span class="quiz-question-meta">${session.modeMeta.title}</span>
            <h2 style="margin:4px 0 0;color:var(--ciec-navy);font-size:1.5rem;">🏅 Comprovante de Desempenho — CIEC</h2>
          </div>
          <div class="summary-stars" aria-label="${stars.length} de 3 estrelas">${stars}</div>
        </div>

        <p style="margin:0;font-size:0.96rem;color:#334155;">${msg}</p>

        <div class="summary-stats-grid">
          <div class="summary-stat-box">
            <span>Pontuação Total</span>
            <strong>${session.score} pts</strong>
          </div>
          <div class="summary-stat-box">
            <span>Acertos</span>
            <strong>${session.correctUnits} / ${session.totalUnits}</strong>
          </div>
          <div class="summary-stat-box">
            <span>Aproveitamento</span>
            <strong>${pct}%</strong>
          </div>
        </div>

        <div class="student-form-row">
          <div class="student-field">
            <label for="student-name-input">Nome do(a) Aluno(a) (opcional para comprovante):</label>
            <input id="student-name-input" type="text" placeholder="Ex.: Maria Clara Silva" maxlength="80" />
          </div>
          <div class="student-field">
            <label for="student-class-input">Série / Turma:</label>
            <input id="student-class-input" type="text" placeholder="Ex.: 9º Ano B / 1º Ano A" maxlength="40" />
          </div>
        </div>

        <div id="cert-preview" class="summary-certificate-preview">
          <strong>Registro Institucional:</strong> Centro Integrado de Educação do Conde (CIEC) &bull;
          <strong>Aluno(a):</strong> <span id="cert-student-name">Estudante CIEC</span> &bull;
          <strong>Turma:</strong> <span id="cert-student-class">Ciências / Química</span> &bull;
          <strong>Modalidade:</strong> ${session.modeMeta.title} &bull;
          <strong>Data:</strong> ${todayStr}
        </div>

        <div class="summary-actions">
          <button id="summary-print-btn" class="sim-btn-primary" type="button">🖨️ Imprimir / Salvar Comprovante</button>
          <button id="summary-replay-btn" class="sim-btn-primary sim-btn-primary--green" type="button">🔄 Jogar Novamente</button>
          <button id="summary-modes-btn" class="sim-btn-secondary" type="button">🎮 Escolher Outro Desafio</button>
        </div>
      </section>
    `;

    const nameIn = document.getElementById("student-name-input");
    const classIn = document.getElementById("student-class-input");
    nameIn.oninput = () => {
      document.getElementById("cert-student-name").textContent = nameIn.value.trim() || "Estudante CIEC";
    };
    classIn.oninput = () => {
      document.getElementById("cert-student-class").textContent = classIn.value.trim() || "Ciências / Química";
    };

    document.getElementById("summary-print-btn").onclick = () => {
      sfx()?.click();
      window.print();
    };
    document.getElementById("summary-replay-btn").onclick = () => {
      sfx()?.click();
      startMode(session.modeId);
    };
    document.getElementById("summary-modes-btn").onclick = () => {
      sfx()?.click();
      renderModeSelector();
    };
  }

  // Inicialização via URL (?modo=...) ou Seletor dos 5 modos
  const params = new URLSearchParams(window.location.search);
  const initialMode = params.get("modo");
  if (initialMode && MODE_META[initialMode]) {
    startMode(initialMode);
  } else {
    renderModeSelector();
  }
})();
