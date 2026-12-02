/**
 * Módulo de Acessibilidade Web 100% Offline — Laboratório Virtual CIEC
 * Barra Superior Institucional, Central de Acessibilidade, Atalhos (Alt+A/C/L/1/2),
 * Persistência (ciec_a11y_v1 + ?acessivel=1), Focus Trap no Modal e TTS Offline (pt-BR).
 */
(function () {
  const STORAGE_KEY = "ciec_a11y_v1";
  const FONT_SCALES = [90, 100, 115, 130];

  const DEFAULT_STATE = {
    enabled: false,
    highContrast: false,
    fontScale: 100,
    dyslexia: false,
    readingGuide: false,
    colorFilter: "none",
    reduceMotion: false,
    autoSpeak: false,
    panelOpen: false
  };

  let state = loadState();
  let lastFocusedTrigger = null;
  let feedbackSpeakTimer = null;
  let lastObservedFeedback = "";
  let lastSpokenAudioKey = "";
  let lastObservedSimMethod = "";
  let ptVoice = null;

  // =========================================================================
  // REPRODUTOR OFFLINE DE ESTÚDIO (VOZ: PROF. LEONARDO NUNES) + FALLBACK TTS
  // =========================================================================
  const ciecAudio = new Audio();
  ciecAudio.preload = "auto";
  window.__ciecAudioEl = ciecAudio;

  let activeAudioKey = "";
  let audioRate = 1.0;

  function formatAudioTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const total = Math.floor(sec);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }

  function updateAudioProgressUI() {
    const dur = Number.isFinite(ciecAudio.duration) && ciecAudio.duration > 0 ? ciecAudio.duration : 0;
    const cur = Number.isFinite(ciecAudio.currentTime) ? ciecAudio.currentTime : 0;
    const pct = dur > 0 ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;

    document.querySelectorAll(".a11y-audio-progress-fill").forEach((bar) => {
      bar.style.width = `${pct.toFixed(1)}%`;
    });
    document.querySelectorAll(".a11y-audio-time").forEach((el) => {
      el.textContent = dur > 0 ? `${formatAudioTime(cur)} / ${formatAudioTime(dur)}` : "0:00 / 0:00";
    });
  }

  function updatePlayButtonLabels() {
    const isPlaying = Boolean(activeAudioKey && !ciecAudio.paused && !ciecAudio.ended);
    const isPaused = Boolean(activeAudioKey && ciecAudio.paused && ciecAudio.currentTime > 0 && !ciecAudio.ended);

    const modalBtn = document.getElementById("a11y-modal-speak-btn");
    if (modalBtn) {
      if (activeAudioKey.startsWith("modal_") && isPlaying) {
        modalBtn.textContent = "⏸️ Pausar Áudio";
      } else if (activeAudioKey.startsWith("modal_") && isPaused) {
        modalBtn.textContent = "▶️ Retomar Áudio";
      } else {
        modalBtn.textContent = "🔊 Ouvir Explicação em Áudio";
      }
    }

    const simBtn = document.getElementById("a11y-sim-speak-btn");
    if (simBtn) {
      if (activeAudioKey.startsWith("sim_") && isPlaying) {
        simBtn.textContent = "⏸️ Pausar";
      } else if (activeAudioKey.startsWith("sim_") && isPaused) {
        simBtn.textContent = "▶️ Retomar";
      } else {
        simBtn.textContent = "🔊 Ouvir Orientação";
      }
    }

    const welcomeBtn = document.getElementById("intro-audio-btn");
    if (welcomeBtn) {
      if (activeAudioKey === "intro_mosaico" && isPlaying) {
        welcomeBtn.textContent = "⏸️ Pausar Boas-vindas (Prof. Leonardo Nunes)";
      } else if (activeAudioKey === "intro_mosaico" && isPaused) {
        welcomeBtn.textContent = "▶️ Retomar Boas-vindas (Prof. Leonardo Nunes)";
      } else {
        welcomeBtn.textContent = "🎙️ Ouvir Boas-vindas (Prof. Leonardo Nunes)";
      }
    }
  }

  function updateSpeedButtons() {
    document.querySelectorAll(".a11y-speed-btn").forEach((btn) => {
      btn.textContent = `${audioRate === 1 ? "1x" : "1.25x"}`;
      btn.setAttribute("aria-pressed", audioRate === 1.25 ? "true" : "false");
    });
  }

  function toggleAudioSpeed() {
    audioRate = audioRate === 1.0 ? 1.25 : 1.0;
    ciecAudio.playbackRate = audioRate;
    updateSpeedButtons();
    announce(`Velocidade do áudio ajustada para ${audioRate}x.`);
  }

  ciecAudio.addEventListener("timeupdate", updateAudioProgressUI);
  ciecAudio.addEventListener("loadedmetadata", updateAudioProgressUI);
  ciecAudio.addEventListener("play", () => {
    ciecAudio.playbackRate = audioRate;
    setAudioStatus("🎙️ Prof. Leonardo Nunes falando...");
    updatePlayButtonLabels();
  });
  ciecAudio.addEventListener("pause", () => {
    if (activeAudioKey && !ciecAudio.ended) {
      setAudioStatus("⏸️ Áudio pausado");
    }
    updatePlayButtonLabels();
  });
  ciecAudio.addEventListener("ended", () => {
    activeAudioKey = "";
    setAudioStatus("");
    updateAudioProgressUI();
    updatePlayButtonLabels();
  });

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_STATE };
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_STATE,
        ...parsed,
        fontScale: FONT_SCALES.includes(Number(parsed.fontScale)) ? Number(parsed.fontScale) : 100,
        colorFilter: ["none", "protan_deuteran", "tritanopia", "grayscale"].includes(parsed.colorFilter)
          ? parsed.colorFilter
          : "none"
      };
    } catch (_) {
      return { ...DEFAULT_STATE };
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignora erro caso localStorage esteja bloqueado no navegador
    }
  }

  function hasAnyActiveFeature() {
    return (
      state.enabled ||
      state.highContrast ||
      state.fontScale !== 100 ||
      state.dyslexia ||
      state.readingGuide ||
      state.colorFilter !== "none" ||
      state.reduceMotion ||
      state.autoSpeak
    );
  }

  function announce(message) {
    const el = document.getElementById("a11y-announcer");
    if (!el || !message) return;
    el.textContent = "";
    window.setTimeout(() => {
      el.textContent = message;
    }, 30);
  }

  // =========================================================================
  // ÁUDIO OFFLINE (Web Speech API - pt-BR)
  // =========================================================================
  function resolvePtVoice() {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    ptVoice =
      voices.find((v) => v.lang && v.lang.toLowerCase() === "pt-br") ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("pt")) ||
      null;
    return ptVoice;
  }

  function setAudioStatus(msg) {
    document.querySelectorAll(".a11y-audio-status").forEach((el) => {
      el.textContent = msg;
    });
  }

  function stopSpeech() {
    activeAudioKey = "";
    try {
      ciecAudio.pause();
      ciecAudio.currentTime = 0;
    } catch (_) {
      // Ignora caso não tenha mídia carregada
    }
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setAudioStatus("");
    updateAudioProgressUI();
    updatePlayButtonLabels();
  }

  function speakText(text) {
    const clean = (text || "").replace(/\s+/g, " ").trim();
    if (!clean) return;

    if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      announce("Leitura em voz alta não suportada neste navegador.");
      setAudioStatus("Voz não disponível neste navegador.");
      return;
    }

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = "pt-BR";
    utter.rate = audioRate;
    utter.pitch = 1.0;
    const voice = ptVoice || resolvePtVoice();
    if (voice) utter.voice = voice;

    utter.onstart = () => setAudioStatus("🔊 Reproduzindo áudio...");
    utter.onend = () => setAudioStatus("");
    utter.onerror = () => setAudioStatus("");

    window.speechSynthesis.speak(utter);
  }

  function playCiecAudio(key, fallbackText, allowToggle) {
    if (!key) {
      if (fallbackText) speakText(fallbackText);
      return;
    }

    if (allowToggle && activeAudioKey === key) {
      if (!ciecAudio.paused && !ciecAudio.ended) {
        ciecAudio.pause();
        return;
      }
      if (ciecAudio.paused && ciecAudio.currentTime > 0 && !ciecAudio.ended) {
        ciecAudio.play().catch(() => {
          if (fallbackText) speakText(fallbackText);
        });
        return;
      }
    }

    const src =
      (window.CIEC_AUDIO_B64 && window.CIEC_AUDIO_B64[key]) ||
      `assets/audio/${encodeURIComponent(key)}.mp3`;

    stopSpeech();
    activeAudioKey = key;
    ciecAudio.src = src;
    ciecAudio.playbackRate = audioRate;
    ciecAudio.onerror = () => {
      activeAudioKey = "";
      updatePlayButtonLabels();
      if (fallbackText) {
        speakText(fallbackText);
      } else {
        setAudioStatus("Não foi possível reproduzir o áudio.");
      }
    };

    const p = ciecAudio.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        if (fallbackText && activeAudioKey === key) {
          activeAudioKey = "";
          speakText(fallbackText);
        }
      });
    }
    updatePlayButtonLabels();
  }

  window.playCiecAudio = playCiecAudio;
  window.stopCiecAudio = stopSpeech;

  function buildModalExplanationText() {
    const title = document.getElementById("modal-title")?.textContent?.trim() || "";
    const badge = document.getElementById("modal-category-badge")?.textContent?.trim() || "";
    const summary = document.getElementById("modal-summary")?.textContent?.trim() || "";
    const principle = document.getElementById("modal-principle")?.textContent?.trim() || "";
    const materials = Array.from(document.querySelectorAll("#modal-materials li"))
      .map((li) => li.textContent.trim())
      .join(". ");
    const steps = Array.from(document.querySelectorAll("#modal-steps li"))
      .map((li, idx) => `Passo ${idx + 1}: ${li.textContent.trim()}`)
      .join(". ");
    const examples = Array.from(document.querySelectorAll("#modal-examples li"))
      .map((li) => li.textContent.trim())
      .join(". ");
    const safety = document.getElementById("modal-safety")?.textContent?.trim() || "";

    return [
      title ? `${title}. ${badge}.` : "",
      summary ? `O que é: ${summary}` : "",
      principle ? `Princípio físico: ${principle}` : "",
      materials ? `Materiais utilizados: ${materials}.` : "",
      steps ? `Como funciona na prática: ${steps}.` : "",
      examples ? `Onde encontramos no dia a dia: ${examples}.` : "",
      safety ? `Atenção e cuidados no laboratório: ${safety}` : ""
    ]
      .filter(Boolean)
      .join(" ");
  }

  function readModalExplanation(allowToggle = true) {
    const modal = document.getElementById("method-modal");
    const methodId = modal?.dataset?.methodId || "";
    const fallbackText = buildModalExplanationText();
    if (methodId) {
      playCiecAudio(`modal_${methodId}`, fallbackText, allowToggle);
    } else {
      speakText(fallbackText);
    }
  }

  function readCurrentContext() {
    const modal = document.getElementById("method-modal");
    if (modal && modal.classList.contains("open")) {
      readModalExplanation(true);
      return;
    }

    const simFeedback = document.getElementById("sim-feedback");
    if (simFeedback) {
      const audioKey = simFeedback.dataset.audioKey || "";
      const simTitle = document.getElementById("sim-title")?.textContent?.trim() || "";
      const simGoal = document.getElementById("sim-goal")?.textContent?.trim() || "";
      const fbText = simFeedback.textContent.replace(/\s+/g, " ").trim();
      const fallbackText = `${simTitle}. ${simGoal}. ${fbText}`;
      if (audioKey) {
        playCiecAudio(audioKey, fallbackText, true);
      } else {
        const methodId = simFeedback.dataset.simMethodId || "";
        playCiecAudio(methodId ? `sim_${methodId}_inicio` : "", fallbackText, true);
      }
      return;
    }

    const intro = document.querySelector(".intro-text");
    const cards = Array.from(document.querySelectorAll(".mosaic-card .mosaic-title"))
      .map((el) => el.textContent.trim())
      .join(", ");
    const introText = intro ? intro.textContent.replace(/\s+/g, " ").trim() : "";
    playCiecAudio("intro_mosaico", `${introText}. Métodos disponíveis no mosaico: ${cards}.`, true);
  }

  // =========================================================================
  // INJEÇÃO DE ELEMENTOS (SVG DALTONISMO, RÉGUA, BARRA E CENTRAL)
  // =========================================================================
  function injectSvgFilters() {
    if (document.getElementById("a11y-svg-filters")) return;
    const svgWrap = document.createElement("div");
    svgWrap.id = "a11y-svg-filters";
    svgWrap.className = "sr-only";
    svgWrap.setAttribute("aria-hidden", "true");
    svgWrap.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" focusable="false">
        <defs>
          <!-- Realce para Protanopia / Deuteranopia: diferencia vermelho e verde no eixo azul/luminância -->
          <filter id="a11y-filter-protan-deuteran" color-interpolation-filters="sRGB">
            <feColorMatrix type="matrix" values="
              0.567 0.433 0.000 0 0
              0.558 0.442 0.000 0 0
              0.000 0.242 0.758 0 0
              0     0     0     1 0" />
          </filter>
          <!-- Realce para Tritanopia: diferencia azul e amarelo -->
          <filter id="a11y-filter-tritanopia" color-interpolation-filters="sRGB">
            <feColorMatrix type="matrix" values="
              0.950 0.050 0.000 0 0
              0.000 0.433 0.567 0 0
              0.000 0.475 0.525 0 0
              0     0     0     1 0" />
          </filter>
        </defs>
      </svg>
    `;
    document.body.appendChild(svgWrap);
  }

  function injectReadingGuide() {
    if (!document.getElementById("a11y-reading-guide")) {
      const guide = document.createElement("div");
      guide.id = "a11y-reading-guide";
      guide.className = "a11y-reading-guide";
      guide.setAttribute("aria-hidden", "true");
      document.body.appendChild(guide);

      const moveGuide = (clientY) => {
        if (!state.readingGuide || typeof clientY !== "number") return;
        guide.style.top = `${Math.max(24, Math.min(window.innerHeight - 24, clientY))}px`;
      };

      window.addEventListener("pointermove", (e) => moveGuide(e.clientY), { passive: true });
      window.addEventListener(
        "touchmove",
        (e) => {
          if (e.touches && e.touches[0]) moveGuide(e.touches[0].clientY);
        },
        { passive: true }
      );
    }

    if (!document.getElementById("a11y-announcer")) {
      const announcer = document.createElement("div");
      announcer.id = "a11y-announcer";
      announcer.className = "sr-only";
      announcer.setAttribute("aria-live", "polite");
      announcer.setAttribute("aria-atomic", "true");
      document.body.appendChild(announcer);
    }
  }

  function injectTopBarAndPanel() {
    const shell = document.querySelector(".page-shell");
    if (!shell || document.getElementById("a11y-topbar")) return;

    const isSimPage = Boolean(document.getElementById("sim-canvas"));
    const target2Label = isSimPage
      ? "Ir para controles da bancada [Alt+2]"
      : "Ir para filtros [Alt+2]";

    const container = document.createElement("div");
    container.id = "a11y-chrome";
    container.innerHTML = `
      <div id="a11y-topbar" class="a11y-topbar" role="navigation" aria-label="Barra de acessibilidade">
        <div class="a11y-topbar-left">
          <div class="a11y-skip-links">
            <a class="a11y-skip-link" href="#main-content" data-skip="main">Ir para o conteúdo [Alt+1]</a>
            <a class="a11y-skip-link" href="#alt2-target" data-skip="controls">${target2Label}</a>
            <a class="a11y-skip-link" href="#a11y-panel" data-skip="a11y">Acessibilidade [Alt+A]</a>
          </div>
          <button
            id="a11y-toggle-panel"
            class="a11y-hero-btn"
            type="button"
            aria-expanded="false"
            aria-controls="a11y-panel"
          >
            <span aria-hidden="true">♿</span>
            <span>Acessar com Acessibilidade</span>
            <span class="a11y-active-badge">Ativo</span>
          </button>
        </div>

        <div class="a11y-topbar-right" role="group" aria-label="Atalhos rápidos de acessibilidade">
          <button id="a11y-quick-dec" class="a11y-quick-btn" type="button" aria-label="Diminuir tamanho da fonte">A-</button>
          <button id="a11y-quick-reset-font" class="a11y-quick-btn" type="button" aria-label="Restaurar fonte padrão 100%">A</button>
          <button id="a11y-quick-inc" class="a11y-quick-btn" type="button" aria-label="Aumentar tamanho da fonte">A+</button>
          <button id="a11y-quick-hc" class="a11y-quick-btn" type="button" aria-pressed="false">Alto Contraste</button>
        </div>
      </div>

      <section
        id="a11y-panel"
        class="a11y-panel"
        role="region"
        aria-label="Central de Acessibilidade"
        tabindex="-1"
        hidden
      >
        <div class="a11y-panel-header">
          <h2 class="a11y-panel-title">♿ Central de Acessibilidade (100% Offline)</h2>
          <button id="a11y-close-panel" class="a11y-panel-close" type="button" aria-label="Fechar Central de Acessibilidade">
            Fechar Painel &times;
          </button>
        </div>

        <div class="a11y-panel-grid">
          <div class="a11y-group">
            <h3>Visão e Contraste</h3>
            <button id="a11y-btn-hc" class="a11y-toggle-btn" type="button" aria-pressed="false">
              <span>Alto Contraste (WCAG AAA)</span>
              <span class="a11y-state-pill">Não</span>
            </button>
            <label class="a11y-select-label" for="a11y-cb-select">Filtro para Daltonismo</label>
            <select id="a11y-cb-select" class="a11y-select">
              <option value="none">Padrão (Cores Originais)</option>
              <option value="protan_deuteran">Protanopia / Deuteranopia</option>
              <option value="tritanopia">Tritanopia</option>
              <option value="grayscale">Escala de Cinza</option>
            </select>
          </div>

          <div class="a11y-group">
            <h3>Tamanho da Fonte</h3>
            <div class="a11y-font-options" role="group" aria-label="Selecionar tamanho da fonte">
              <button class="a11y-font-btn" type="button" data-font="90" aria-pressed="false">90%</button>
              <button class="a11y-font-btn" type="button" data-font="100" aria-pressed="true">100%</button>
              <button class="a11y-font-btn" type="button" data-font="115" aria-pressed="false">115%</button>
              <button class="a11y-font-btn" type="button" data-font="130" aria-pressed="false">130%</button>
            </div>
            <button id="a11y-btn-dyslexia" class="a11y-toggle-btn" type="button" aria-pressed="false">
              <span>Modo Leitura Fácil / Dislexia</span>
              <span class="a11y-state-pill">Não</span>
            </button>
          </div>

          <div class="a11y-group">
            <h3>Foco e Movimento</h3>
            <button id="a11y-btn-guide" class="a11y-toggle-btn" type="button" aria-pressed="false">
              <span>Régua / Guia de Leitura</span>
              <span class="a11y-state-pill">Não</span>
            </button>
            <button id="a11y-btn-motion" class="a11y-toggle-btn" type="button" aria-pressed="false">
              <span>Pausar Animações (GIFs)</span>
              <span class="a11y-state-pill">Não</span>
            </button>
          </div>

          <div class="a11y-group">
            <h3>Narração: Prof. Leonardo Nunes</h3>
            <button id="a11y-btn-autospeak" class="a11y-toggle-btn" type="button" aria-pressed="false">
              <span>🔊 Narração Automática</span>
              <span class="a11y-state-pill">Não</span>
            </button>
            <button id="a11y-btn-sfx" class="a11y-toggle-btn" type="button" aria-pressed="true">
              <span>🎵 Efeitos Sonoros do Simulador</span>
              <span class="a11y-state-pill">Sim</span>
            </button>
            <div class="a11y-audio-row">
              <button id="a11y-btn-read-now" class="a11y-action-btn" type="button">🔊 Ler Conteúdo</button>
              <button id="a11y-btn-stop-now" class="a11y-action-btn a11y-action-btn--stop" type="button" aria-label="Parar áudio">⏹️ Parar</button>
            </div>
          </div>
        </div>

        <div class="a11y-panel-footer">
          <div class="a11y-shortcuts-list">
            <span><kbd>Alt</kbd>+<kbd>1</kbd> Conteúdo</span>
            <span><kbd>Alt</kbd>+<kbd>2</kbd> Filtros/Controles</span>
            <span><kbd>Alt</kbd>+<kbd>A</kbd> Central</span>
            <span><kbd>Alt</kbd>+<kbd>C</kbd> Alto Contraste</span>
            <span><kbd>Alt</kbd>+<kbd>L</kbd> Ler em Voz Alta</span>
          </div>
          <button id="a11y-reset-all" class="a11y-reset-btn" type="button">↺ Restaurar Padrão</button>
        </div>
      </section>
    `;

    shell.insertBefore(container, shell.firstChild);
    bindTopBarAndPanelEvents();
  }

  function bindTopBarAndPanelEvents() {
    document.querySelectorAll(".a11y-skip-link").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const kind = link.dataset.skip;
        if (kind === "main") focusMainContent();
        else if (kind === "controls") focusSecondaryTarget();
        else if (kind === "a11y") togglePanel(true);
      });
    });

    document.getElementById("a11y-toggle-panel").addEventListener("click", () => {
      togglePanel(!state.panelOpen);
    });

    document.getElementById("a11y-close-panel").addEventListener("click", () => {
      togglePanel(false);
      document.getElementById("a11y-toggle-panel").focus();
    });

    document.getElementById("a11y-quick-dec").addEventListener("click", () => stepFont(-1));
    document.getElementById("a11y-quick-reset-font").addEventListener("click", () => setFontScale(100));
    document.getElementById("a11y-quick-inc").addEventListener("click", () => stepFont(1));
    document.getElementById("a11y-quick-hc").addEventListener("click", toggleHighContrast);
    document.getElementById("a11y-btn-hc").addEventListener("click", toggleHighContrast);

    document.getElementById("a11y-cb-select").addEventListener("change", (e) => {
      state.colorFilter = e.target.value;
      saveState();
      applyState();
      announce(`Filtro de daltonismo alterado para ${e.target.options[e.target.selectedIndex].text}.`);
    });

    document.querySelectorAll(".a11y-font-btn").forEach((btn) => {
      btn.addEventListener("click", () => setFontScale(Number(btn.dataset.font)));
    });

    document.getElementById("a11y-btn-dyslexia").addEventListener("click", () => {
      state.dyslexia = !state.dyslexia;
      saveState();
      applyState();
      announce(state.dyslexia ? "Modo leitura fácil ativado." : "Modo leitura fácil desativado.");
    });

    document.getElementById("a11y-btn-guide").addEventListener("click", () => {
      state.readingGuide = !state.readingGuide;
      saveState();
      applyState();
      announce(state.readingGuide ? "Régua de leitura ativada." : "Régua de leitura desativada.");
    });

    document.getElementById("a11y-btn-motion").addEventListener("click", () => {
      state.reduceMotion = !state.reduceMotion;
      saveState();
      applyState();
      announce(state.reduceMotion ? "Animações pausadas." : "Animações retomadas.");
    });

    document.getElementById("a11y-btn-autospeak").addEventListener("click", () => {
      toggleAutoSpeak();
    });

    document.getElementById("a11y-btn-sfx").addEventListener("click", () => {
      toggleSfxEnabled();
    });

    document.getElementById("a11y-btn-read-now").addEventListener("click", readCurrentContext);
    document.getElementById("a11y-btn-stop-now").addEventListener("click", stopSpeech);

    const welcomeBtn = document.getElementById("intro-audio-btn");
    if (welcomeBtn) {
      welcomeBtn.addEventListener("click", () => {
        const intro = document.querySelector(".intro-text");
        const fallback = intro ? intro.textContent.replace(/\s+/g, " ").trim() : "";
        playCiecAudio("intro_mosaico", fallback, true);
      });
    }

    document.getElementById("a11y-reset-all").addEventListener("click", () => {
      stopSpeech();
      setSfxEnabled(true);
      state = { ...DEFAULT_STATE, panelOpen: state.panelOpen };
      saveState();
      applyState();
      announce("Preferências de acessibilidade restauradas para o padrão.");
    });
  }

  // =========================================================================
  // APLICAÇÃO DE ESTADO E ATUALIZAÇÃO DE CONTROLES
  // =========================================================================
  function setToggleButtonUI(id, active) {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.setAttribute("aria-pressed", active ? "true" : "false");
    const pill = btn.querySelector(".a11y-state-pill");
    if (pill) pill.textContent = active ? "Sim" : "Não";
  }

  function applyState() {
    const root = document.documentElement;
    const body = document.body;

    root.classList.toggle("a11y-high-contrast", state.highContrast);
    body.classList.toggle("a11y-high-contrast", state.highContrast);

    FONT_SCALES.forEach((s) => root.classList.remove(`a11y-font-${s}`));
    root.classList.add(`a11y-font-${state.fontScale}`);

    root.classList.toggle("a11y-dyslexia", state.dyslexia);
    root.classList.toggle("a11y-reading-guide-on", state.readingGuide);

    root.classList.remove("a11y-cb-protan_deuteran", "a11y-cb-tritanopia", "a11y-cb-grayscale");
    if (state.colorFilter !== "none") {
      root.classList.add(`a11y-cb-${state.colorFilter}`);
    }

    const osReduce =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const effectiveReduceMotion = Boolean(state.reduceMotion || osReduce);
    window.__A11Y_REDUCE_MOTION = effectiveReduceMotion;
    root.classList.toggle("a11y-reduce-motion", effectiveReduceMotion);

    if (typeof window.refreshMosaicMotion === "function") {
      window.refreshMosaicMotion();
    }

    // Atualizar controles da Barra e Central
    const heroBtn = document.getElementById("a11y-toggle-panel");
    const panel = document.getElementById("a11y-panel");
    if (heroBtn && panel) {
      heroBtn.setAttribute("aria-expanded", state.panelOpen ? "true" : "false");
      heroBtn.classList.toggle("has-active", hasAnyActiveFeature());
      if (state.panelOpen) {
        panel.removeAttribute("hidden");
      } else {
        panel.setAttribute("hidden", "");
      }
    }

    const quickHc = document.getElementById("a11y-quick-hc");
    if (quickHc) quickHc.setAttribute("aria-pressed", state.highContrast ? "true" : "false");

    setToggleButtonUI("a11y-btn-hc", state.highContrast);
    setToggleButtonUI("a11y-btn-dyslexia", state.dyslexia);
    setToggleButtonUI("a11y-btn-guide", state.readingGuide);
    setToggleButtonUI("a11y-btn-motion", state.reduceMotion);
    setToggleButtonUI("a11y-btn-autospeak", state.autoSpeak);
    syncSfxUI();

    const simAutoBtn = document.getElementById("a11y-sim-autospeak-btn");
    if (simAutoBtn) {
      simAutoBtn.setAttribute("aria-pressed", state.autoSpeak ? "true" : "false");
      simAutoBtn.textContent = state.autoSpeak ? "🔔 Narração Auto: ON" : "🔕 Narração Auto: OFF";
    }

    const cbSelect = document.getElementById("a11y-cb-select");
    if (cbSelect) cbSelect.value = state.colorFilter;

    document.querySelectorAll(".a11y-font-btn").forEach((btn) => {
      btn.setAttribute("aria-pressed", Number(btn.dataset.font) === state.fontScale ? "true" : "false");
    });
  }

  function togglePanel(open) {
    state.panelOpen = typeof open === "boolean" ? open : !state.panelOpen;
    saveState();
    applyState();
    if (state.panelOpen) {
      const panel = document.getElementById("a11y-panel");
      if (panel) panel.focus({ preventScroll: false });
      announce("Central de Acessibilidade aberta.");
    } else {
      announce("Central de Acessibilidade fechada.");
    }
  }

  function getSfxEnabled() {
    if (window.CIEC_SFX && typeof window.CIEC_SFX.isEnabled === "function") {
      return window.CIEC_SFX.isEnabled();
    }
    try {
      const raw = localStorage.getItem("ciec_sfx_v1");
      if (!raw) return true;
      const parsed = JSON.parse(raw);
      return typeof parsed.enabled === "boolean" ? parsed.enabled : true;
    } catch (_) {
      return true;
    }
  }

  function setSfxEnabled(val) {
    if (window.CIEC_SFX && typeof window.CIEC_SFX.setEnabled === "function") {
      window.CIEC_SFX.setEnabled(val);
    } else {
      try {
        localStorage.setItem("ciec_sfx_v1", JSON.stringify({ enabled: Boolean(val) }));
      } catch (_) {}
    }
    syncSfxUI();
  }

  function syncSfxUI() {
    const sfxOn = getSfxEnabled();
    setToggleButtonUI("a11y-btn-sfx", sfxOn);
    const simSfxBtn = document.getElementById("a11y-sim-sfx-btn");
    if (simSfxBtn) {
      simSfxBtn.setAttribute("aria-pressed", sfxOn ? "true" : "false");
      simSfxBtn.textContent = sfxOn ? "🔊 Efeitos: ON" : "🔇 Efeitos: OFF";
    }
  }

  function toggleSfxEnabled() {
    const next = window.CIEC_SFX && typeof window.CIEC_SFX.toggle === "function"
      ? window.CIEC_SFX.toggle()
      : !getSfxEnabled();
    if (!(window.CIEC_SFX && typeof window.CIEC_SFX.toggle === "function")) {
      setSfxEnabled(next);
    } else {
      syncSfxUI();
    }
    announce(next ? "Efeitos sonoros do simulador ativados." : "Efeitos sonoros do simulador desativados.");
  }

  function toggleAutoSpeak() {
    state.autoSpeak = !state.autoSpeak;
    saveState();
    applyState();
    announce(state.autoSpeak ? "Narração automática ativada." : "Narração automática desativada.");
    if (state.autoSpeak) {
      const fb = document.getElementById("sim-feedback");
      if (fb) {
        const audioKey = fb.dataset.audioKey || "";
        const methodId = fb.dataset.simMethodId || "";
        const targetKey = audioKey || (methodId ? `sim_${methodId}_inicio` : "");
        lastSpokenAudioKey = targetKey;
        playCiecAudio(targetKey, fb.textContent, false);
      }
    } else {
      stopSpeech();
    }
  }

  function toggleHighContrast() {
    state.highContrast = !state.highContrast;
    saveState();
    applyState();
    announce(state.highContrast ? "Alto contraste ativado." : "Alto contraste desativado.");
  }

  function setFontScale(scale) {
    if (!FONT_SCALES.includes(scale)) return;
    state.fontScale = scale;
    saveState();
    applyState();
    announce(`Tamanho da fonte ajustado para ${scale} por cento.`);
  }

  function stepFont(delta) {
    const idx = FONT_SCALES.indexOf(state.fontScale);
    const nextIdx = Math.max(0, Math.min(FONT_SCALES.length - 1, idx + delta));
    setFontScale(FONT_SCALES[nextIdx]);
  }

  // =========================================================================
  // NAVEGAÇÃO POR TECLADO & ATALHOS GLOBAIS
  // =========================================================================
  function focusMainContent() {
    const main = document.getElementById("main-content") || document.querySelector("main");
    if (!main) return;
    if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
    main.focus();
    main.scrollIntoView({ behavior: window.__A11Y_REDUCE_MOTION ? "auto" : "smooth", block: "start" });
  }

  function focusSecondaryTarget() {
    const firstFilter = document.querySelector(".filter-pill");
    if (firstFilter) {
      firstFilter.focus();
      firstFilter.scrollIntoView({ behavior: window.__A11Y_REDUCE_MOTION ? "auto" : "smooth", block: "center" });
      return;
    }
    const simControls = document.getElementById("sim-controls");
    if (simControls) {
      const focusable = simControls.querySelector("button, select, input, a, [tabindex]");
      if (focusable) {
        focusable.focus();
      } else {
        simControls.setAttribute("tabindex", "-1");
        simControls.focus();
      }
      simControls.scrollIntoView({ behavior: window.__A11Y_REDUCE_MOTION ? "auto" : "smooth", block: "center" });
    }
  }

  function setupGlobalShortcuts() {
    document.addEventListener("keydown", (e) => {
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      const key = (e.key || "").toLowerCase();
      const code = e.code || "";

      if (key === "a" || code === "KeyA") {
        e.preventDefault();
        togglePanel(!state.panelOpen);
      } else if (key === "c" || code === "KeyC") {
        e.preventDefault();
        toggleHighContrast();
      } else if (key === "l" || code === "KeyL") {
        e.preventDefault();
        readCurrentContext();
      } else if (key === "1" || code === "Digit1") {
        e.preventDefault();
        focusMainContent();
      } else if (key === "2" || code === "Digit2") {
        e.preventDefault();
        focusSecondaryTarget();
      }
    });
  }

  // =========================================================================
  // MELHORIAS NO MODAL DE INDEX.HTML (ÁUDIO + GERENCIAMENTO DE FOCO)
  // =========================================================================
  function enhanceIndexModal() {
    const modal = document.getElementById("method-modal");
    if (!modal) return;

    const ctaBar = modal.querySelector(".simulator-cta-bar");
    if (ctaBar && !document.getElementById("a11y-modal-audio-bar")) {
      const audioBar = document.createElement("div");
      audioBar.id = "a11y-modal-audio-bar";
      audioBar.className = "a11y-modal-audio-bar";
      audioBar.innerHTML = `
        <span class="a11y-voice-badge">🎙️ Narração: Prof. Leonardo Nunes</span>
        <div class="a11y-audio-controls">
          <button id="a11y-modal-speak-btn" class="a11y-audio-btn" type="button">
            🔊 Ouvir Explicação em Áudio
          </button>
          <button id="a11y-modal-stop-btn" class="a11y-audio-btn a11y-audio-btn--stop" type="button">
            ⏹️ Parar
          </button>
          <button class="a11y-speed-btn" type="button" aria-pressed="false" title="Alternar velocidade de reprodução">1x</button>
        </div>
        <div class="a11y-audio-progress-wrap">
          <div class="a11y-audio-progress" aria-hidden="true">
            <div class="a11y-audio-progress-fill"></div>
          </div>
          <span class="a11y-audio-time">0:00 / 0:00</span>
          <span class="a11y-audio-status" aria-live="polite"></span>
        </div>
      `;
      ctaBar.insertAdjacentElement("afterend", audioBar);

      document.getElementById("a11y-modal-speak-btn").addEventListener("click", () => readModalExplanation(true));
      document.getElementById("a11y-modal-stop-btn").addEventListener("click", stopSpeech);
      audioBar.querySelector(".a11y-speed-btn").addEventListener("click", toggleAudioSpeed);
    }

    // Capturar card clicado/ativado antes da abertura do modal
    const grid = document.getElementById("mosaic-grid");
    if (grid) {
      grid.addEventListener(
        "click",
        (e) => {
          const card = e.target.closest(".mosaic-card");
          if (card) lastFocusedTrigger = card;
        },
        true
      );
    }

    // Observar abertura e fechamento do modal para foco e focus-trap
    const observer = new MutationObserver(() => {
      const isOpen = modal.classList.contains("open");
      if (isOpen) {
        if (!lastFocusedTrigger && document.activeElement && !modal.contains(document.activeElement)) {
          lastFocusedTrigger = document.activeElement;
        }
        const closeBtn = document.getElementById("modal-close");
        if (closeBtn) {
          window.requestAnimationFrame(() => closeBtn.focus({ preventScroll: true }));
        }
      } else {
        stopSpeech();
        if (lastFocusedTrigger && document.contains(lastFocusedTrigger)) {
          lastFocusedTrigger.focus({ preventScroll: true });
        }
        lastFocusedTrigger = null;
      }
    });
    observer.observe(modal, { attributes: true, attributeFilter: ["class"] });

    // Focus trap (Tab / Shift+Tab) dentro do modal aberto
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Tab" || !modal.classList.contains("open")) return;
      const focusables = Array.from(
        modal.querySelectorAll(
          'a[href], button:not([disabled]), select:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);

      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey && (document.activeElement === first || !modal.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  // =========================================================================
  // MELHORIAS NO SIMULADOR DE SIMULADOR.HTML (ARIA-LIVE + NARRAÇÃO + BOTÃO)
  // =========================================================================
  function enhanceSimulatorPage() {
    const feedbackEl = document.getElementById("sim-feedback");
    const headerCard = document.querySelector(".sim-header-card");
    const resetBtn = document.getElementById("sim-reset-btn");

    if (headerCard && resetBtn && !document.getElementById("a11y-sim-speak-btn")) {
      const actionsWrap = document.createElement("div");
      actionsWrap.className = "sim-header-actions";

      const voiceBadge = document.createElement("span");
      voiceBadge.className = "a11y-voice-badge";
      voiceBadge.textContent = "🎙️ Narração: Prof. Leonardo Nunes";

      const speakBtn = document.createElement("button");
      speakBtn.id = "a11y-sim-speak-btn";
      speakBtn.type = "button";
      speakBtn.className = "a11y-audio-btn";
      speakBtn.textContent = "🔊 Ouvir Orientação";
      speakBtn.addEventListener("click", () => {
        const fb = document.getElementById("sim-feedback");
        if (!fb) return;
        const audioKey = fb.dataset.audioKey || "";
        const methodId = fb.dataset.simMethodId || "";
        const targetKey = audioKey || (methodId ? `sim_${methodId}_inicio` : "");
        playCiecAudio(targetKey, fb.textContent, true);
      });

      const stopBtn = document.createElement("button");
      stopBtn.id = "a11y-sim-stop-btn";
      stopBtn.type = "button";
      stopBtn.className = "a11y-audio-btn a11y-audio-btn--stop";
      stopBtn.textContent = "⏹️ Parar";
      stopBtn.addEventListener("click", stopSpeech);

      const speedBtn = document.createElement("button");
      speedBtn.type = "button";
      speedBtn.className = "a11y-speed-btn";
      speedBtn.textContent = "1x";
      speedBtn.title = "Alternar velocidade de reprodução";
      speedBtn.setAttribute("aria-pressed", "false");
      speedBtn.addEventListener("click", toggleAudioSpeed);

      const autoBtn = document.createElement("button");
      autoBtn.id = "a11y-sim-autospeak-btn";
      autoBtn.type = "button";
      autoBtn.className = "a11y-sim-autospeak-btn";
      autoBtn.setAttribute("aria-pressed", state.autoSpeak ? "true" : "false");
      autoBtn.textContent = state.autoSpeak ? "🔔 Narração Auto: ON" : "🔕 Narração Auto: OFF";
      autoBtn.addEventListener("click", toggleAutoSpeak);

      const sfxOn = getSfxEnabled();
      const sfxBtn = document.createElement("button");
      sfxBtn.id = "a11y-sim-sfx-btn";
      sfxBtn.type = "button";
      sfxBtn.className = "a11y-sim-autospeak-btn";
      sfxBtn.setAttribute("aria-pressed", sfxOn ? "true" : "false");
      sfxBtn.textContent = sfxOn ? "🔊 Efeitos: ON" : "🔇 Efeitos: OFF";
      sfxBtn.addEventListener("click", toggleSfxEnabled);

      resetBtn.parentNode.insertBefore(actionsWrap, resetBtn);
      actionsWrap.appendChild(voiceBadge);
      actionsWrap.appendChild(speakBtn);
      actionsWrap.appendChild(stopBtn);
      actionsWrap.appendChild(speedBtn);
      actionsWrap.appendChild(autoBtn);
      actionsWrap.appendChild(sfxBtn);
      actionsWrap.appendChild(resetBtn);
    }

    if (feedbackEl) {
      feedbackEl.setAttribute("aria-live", "polite");
      feedbackEl.setAttribute("aria-atomic", "true");
      lastObservedFeedback = feedbackEl.textContent.replace(/\s+/g, " ").trim();
      lastObservedSimMethod = feedbackEl.dataset.simMethodId || "";

      const fbObserver = new MutationObserver(() => {
        const currentMethod = feedbackEl.dataset.simMethodId || "";
        if (currentMethod && currentMethod !== lastObservedSimMethod) {
          lastObservedSimMethod = currentMethod;
          lastSpokenAudioKey = "";
          stopSpeech();
        }

        const currentText = feedbackEl.textContent.replace(/\s+/g, " ").trim();
        const audioKey = feedbackEl.dataset.audioKey || "";
        if (!currentText || (currentText === lastObservedFeedback && audioKey === lastSpokenAudioKey)) return;
        lastObservedFeedback = currentText;

        if (!state.autoSpeak || !audioKey || audioKey === lastSpokenAudioKey) return;

        window.clearTimeout(feedbackSpeakTimer);
        feedbackSpeakTimer = window.setTimeout(() => {
          const latestKey = feedbackEl.dataset.audioKey || "";
          if (state.autoSpeak && latestKey && latestKey !== lastSpokenAudioKey) {
            lastSpokenAudioKey = latestKey;
            playCiecAudio(latestKey, feedbackEl.textContent, false);
          }
        }, 280);
      });

      fbObserver.observe(feedbackEl, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["data-audio-key", "data-sim-method-id"]
      });
    }
  }

  // =========================================================================
  // INICIALIZAÇÃO
  // =========================================================================
  function init() {
    const params = new URLSearchParams(window.location.search);
    const urlAccessible = params.get("acessivel") === "1";

    if ("speechSynthesis" in window) {
      resolvePtVoice();
      if (typeof window.speechSynthesis.addEventListener === "function") {
        window.speechSynthesis.addEventListener("voiceschanged", resolvePtVoice);
      }
    }

    injectSvgFilters();
    injectReadingGuide();
    injectTopBarAndPanel();
    enhanceIndexModal();
    enhanceSimulatorPage();
    setupGlobalShortcuts();

    if (urlAccessible) {
      state.enabled = true;
      state.panelOpen = true;
      saveState();
    }

    applyState();

    if (urlAccessible) {
      const panel = document.getElementById("a11y-panel");
      if (panel) panel.focus({ preventScroll: true });
      announce("Modo acessível ativado. Central de Acessibilidade aberta.");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
