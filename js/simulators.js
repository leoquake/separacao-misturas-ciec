/**
 * Laboratório Virtual Interativo — 8 Simuladores de Separação de Misturas (CIEC)
 * Suporte completo a mouse e toque (Pointer Events) em Canvas 2D de alta resolução.
 */
(function () {
  const canvas = document.getElementById("sim-canvas");
  const ctx = canvas.getContext("2d");
  const tabsEl = document.getElementById("sim-tabs");
  const titleEl = document.getElementById("sim-title");
  const goalEl = document.getElementById("sim-goal");
  const controlsEl = document.getElementById("sim-controls");
  const feedbackBox = document.getElementById("sim-feedback");
  const statsEl = document.getElementById("sim-stats");
  const resetBtn = document.getElementById("sim-reset-btn");

  const LOGICAL_W = 720;
  const LOGICAL_H = 460;
  const sfx = () => window.CIEC_SFX;

  let lastFeedbackKey = "";

  function setFeedback(type, title, text, audioKey = "") {
    const key = `${type}|${title}|${text}|${audioKey}`;
    if (key === lastFeedbackKey) return;
    lastFeedbackKey = key;
    feedbackBox.dataset.audioKey = audioKey || "";
    feedbackBox.className = `sim-feedback sim-feedback--${type}`;
    feedbackBox.innerHTML = `<strong>${title}</strong><span>${text}</span>`;

    if (type === "success" && audioKey.endsWith("_sucesso")) {
      sfx()?.successChime();
    } else if ((type === "danger" || type === "warn") && !audioKey.startsWith("sim_centrifugacao_erro")) {
      sfx()?.warningBeep();
    }
  }

  function setStats(items) {
    statsEl.innerHTML = items
      .map(
        (s) => `
      <div class="stat-chip">
        <span>${s.label}</span>
        <strong>${s.value}</strong>
      </div>
    `
      )
      .join("");
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    return { w: rect.width, h: rect.height, dpr };
  }

  function getLogicalPoint(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * LOGICAL_W,
      y: ((e.clientY - rect.top) / rect.height) * LOGICAL_H
    };
  }

  function drawWorkbenchBg() {
    // Parede de laboratório iluminada com brilho central suave
    const wallGrad = ctx.createRadialGradient(LOGICAL_W * 0.5, 165, 30, LOGICAL_W * 0.5, 195, 480);
    wallGrad.addColorStop(0, "#ffffff");
    wallGrad.addColorStop(0.55, "#f1f5f9");
    wallGrad.addColorStop(1, "#dbe4f0");
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, LOGICAL_W, 394);

    // Grade sutil de azulejos científicos ao fundo
    ctx.save();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
    ctx.lineWidth = 1;
    for (let x = 36; x < LOGICAL_W; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 388);
      ctx.stroke();
    }
    for (let y = 44; y < 388; y += 52) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(LOGICAL_W, y);
      ctx.stroke();
    }
    ctx.restore();

    // Tampo superior da bancada de granito/epóxi escuro em perspectiva
    const topGrad = ctx.createLinearGradient(0, 386, 0, 404);
    topGrad.addColorStop(0, "#64748b");
    topGrad.addColorStop(0.45, "#475569");
    topGrad.addColorStop(1, "#334155");
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 386, LOGICAL_W, 16);

    // Filete de luz na quina frontal da bancada
    ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
    ctx.fillRect(0, 386, LOGICAL_W, 1.5);
    ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
    ctx.fillRect(0, 400, LOGICAL_W, 1.5);

    // Chanfro frontal 3D da bancada (espaço claro para legendas legíveis)
    const frontGrad = ctx.createLinearGradient(0, 402, 0, LOGICAL_H);
    frontGrad.addColorStop(0, "#cbd5e1");
    frontGrad.addColorStop(0.25, "#e2e8f0");
    frontGrad.addColorStop(1, "#cbd5e1");
    ctx.fillStyle = frontGrad;
    ctx.fillRect(0, 402, LOGICAL_W, LOGICAL_H - 402);

    ctx.fillStyle = "rgba(15, 23, 42, 0.12)";
    ctx.fillRect(0, 402, LOGICAL_W, 4);
  }

  function drawBenchShadow(cx, cy, rx, ry, alpha = 0.22) {
    ctx.save();
    const shGrad = ctx.createRadialGradient(cx, cy, 1, cx, cy, rx);
    shGrad.addColorStop(0, `rgba(15, 23, 42, ${alpha})`);
    shGrad.addColorStop(0.65, `rgba(15, 23, 42, ${alpha * 0.45})`);
    shGrad.addColorStop(1, "rgba(15, 23, 42, 0)");
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawMetallicStand(rodX, baseW, topY, arms = []) {
    ctx.save();
    const baseLeft = rodX - baseW * 0.45;
    drawBenchShadow(rodX + 6, 396, baseW * 0.56, 7, 0.24);

    // Base de ferro fundido chanfrada
    const baseGrad = ctx.createLinearGradient(baseLeft, 382, baseLeft, 396);
    baseGrad.addColorStop(0, "#475569");
    baseGrad.addColorStop(0.4, "#334155");
    baseGrad.addColorStop(1, "#1e293b");
    ctx.fillStyle = baseGrad;
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(baseLeft, 383, baseW, 13, 4);
    ctx.fill();
    ctx.stroke();

    // Brilho na borda superior da base
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.fillRect(baseLeft + 4, 384, baseW - 8, 2);

    // Haste vertical cromada
    const rodGrad = ctx.createLinearGradient(rodX - 4, 0, rodX + 4, 0);
    rodGrad.addColorStop(0, "#475569");
    rodGrad.addColorStop(0.32, "#f8fafc");
    rodGrad.addColorStop(0.6, "#94a3b8");
    rodGrad.addColorStop(1, "#334155");
    ctx.fillStyle = rodGrad;
    ctx.fillRect(rodX - 4, topY, 8, 384 - topY);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1;
    ctx.strokeRect(rodX - 4, topY, 8, 384 - topY);

    // Ponteira arredondada no topo da haste
    ctx.fillStyle = "#64748b";
    ctx.beginPath();
    ctx.arc(rodX, topY, 4, Math.PI, 0);
    ctx.fill();

    // Mufas (bossheads) e hastes de garra/argola
    arms.forEach((arm) => {
      const armGrad = ctx.createLinearGradient(0, arm.y - 3, 0, arm.y + 3);
      armGrad.addColorStop(0, "#e2e8f0");
      armGrad.addColorStop(0.5, "#94a3b8");
      armGrad.addColorStop(1, "#475569");
      ctx.fillStyle = armGrad;
      const xStart = Math.min(rodX, arm.toX);
      const xLen = Math.abs(arm.toX - rodX);
      ctx.fillRect(xStart, arm.y - 2.5, xLen, 5);
      ctx.strokeStyle = "#334155";
      ctx.strokeRect(xStart, arm.y - 2.5, xLen, 5);

      // Mufa de fixação na haste
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.roundRect(rodX - 8, arm.y - 7, 16, 14, 3);
      ctx.fill();
      // Parafuso recartilhado lateral
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(rodX - 13, arm.y - 2, 5, 4);
      ctx.fillStyle = "#475569";
      ctx.fillRect(rodX - 16, arm.y - 4, 3, 8);
    });
    ctx.restore();
  }

  function drawGlassHighlight(x, y, w, h, radius = 4) {
    ctx.save();
    const g = ctx.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, "rgba(255, 255, 255, 0.62)");
    g.addColorStop(0.55, "rgba(255, 255, 255, 0.22)");
    g.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fill();
    ctx.restore();
  }

  function drawLiquidMeniscus(cx, y, rx, color = "rgba(186, 230, 253, 0.72)") {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(cx, y, rx, Math.max(2.5, rx * 0.12), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(cx, y, rx * 0.92, Math.max(2, rx * 0.1), 0, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.restore();
  }

  function drawVolumeTicks(x, bottomY, height, count = 4, rightAlign = false) {
    ctx.save();
    ctx.strokeStyle = "rgba(30, 58, 138, 0.45)";
    ctx.fillStyle = "rgba(30, 58, 138, 0.65)";
    ctx.font = "600 9px Segoe UI";
    ctx.textAlign = rightAlign ? "right" : "left";
    for (let i = 1; i <= count; i++) {
      const ty = bottomY - (height * i) / (count + 1);
      const tickW = i % 2 === 0 ? 9 : 5;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, ty);
      ctx.lineTo(rightAlign ? x - tickW : x + tickW, ty);
      ctx.stroke();
      if (i % 2 === 0) {
        ctx.fillText(`${i * 50}`, rightAlign ? x - 11 : x + 11, ty + 3);
      }
    }
    ctx.restore();
  }

  function drawDropGlossy(x, y, r, color = "#0284c7") {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - r * 1.45);
    ctx.quadraticCurveTo(x + r * 1.15, y + r * 0.15, x, y + r);
    ctx.quadraticCurveTo(x - r * 1.15, y + r * 0.15, x, y - r * 1.45);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
    ctx.beginPath();
    ctx.arc(x - r * 0.28, y + r * 0.15, Math.max(1.2, r * 0.28), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFacetedRock(x, y, rx, ry, rot = 0, tone = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    const bodyGrad = ctx.createLinearGradient(-rx, -ry, rx, ry);
    if (tone % 2 === 0) {
      bodyGrad.addColorStop(0, "#94a3b8");
      bodyGrad.addColorStop(0.5, "#64748b");
      bodyGrad.addColorStop(1, "#334155");
    } else {
      bodyGrad.addColorStop(0, "#cbd5e1");
      bodyGrad.addColorStop(0.55, "#64748b");
      bodyGrad.addColorStop(1, "#475569");
    }
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.9, -ry * 0.25);
    ctx.lineTo(-rx * 0.35, -ry * 0.95);
    ctx.lineTo(rx * 0.55, -ry * 0.8);
    ctx.lineTo(rx * 0.98, -ry * 0.05);
    ctx.lineTo(rx * 0.6, ry * 0.85);
    ctx.lineTo(-rx * 0.45, ry * 0.9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Faceta iluminada superior
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.beginPath();
    ctx.moveTo(-rx * 0.65, -ry * 0.2);
    ctx.lineTo(-rx * 0.28, -ry * 0.78);
    ctx.lineTo(rx * 0.35, -ry * 0.62);
    ctx.lineTo(0, -ry * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // =========================================================================
  // 1. FILTRAÇÃO SIMPLES
  // =========================================================================
  function createFiltracaoSim() {
    const state = {
      beakerX: 165,
      beakerY: 318,
      dragging: false,
      dragOffX: 0,
      dragOffY: 0,
      beakerFill: 1,
      funnelWater: 0,
      filteredWater: 0,
      trappedStones: 0,
      autoPour: false,
      drops: [],
      done: false,
      stones: [
        [-22, 18], [-8, 22], [10, 16], [22, 21],
        [-16, 8], [2, 10], [16, 7], [-5, 2]
      ]
    };

    const funnelTarget = { x: 470, y: 120 };

    function renderControls() {
      controlsEl.innerHTML = `
        <div class="control-group">
          <p style="margin:0 0 8px;font-size:0.84rem;color:#475569;">
            Arraste o <strong>béquer com água e pedrinhas</strong> até a boca do funil para despejar a mistura no papel de filtro.
          </p>
          <button id="filt-auto-btn" class="sim-btn-primary" type="button">🫗 Posicionar e Despejar no Funil</button>
        </div>
      `;
      document.getElementById("filt-auto-btn").onclick = () => {
        sfx()?.glassClink();
        state.beakerX = funnelTarget.x - 58;
        state.beakerY = funnelTarget.y - 18;
        state.autoPour = true;
      };
    }

    function updateStats() {
      setStats([
        { label: "Água Filtrada", value: `${Math.round(state.filteredWater * 100)}%` },
        { label: "Pedras Retidas", value: `${state.trappedStones} / ${state.stones.length}` }
      ]);
    }

    function init() {
      renderControls();
      setFeedback(
        "info",
        "Passo 1: Despeje a mistura",
        "Segure e arraste o béquer até acima do funil com papel filtro (ou clique no botão ao lado).",
        "sim_filtracao_inicio"
      );
      updateStats();
    }

    function step(dt) {
      const overFunnel =
        Math.hypot(state.beakerX - (funnelTarget.x - 58), state.beakerY - (funnelTarget.y - 18)) < 85;
      const pouring = (overFunnel || state.autoPour) && state.beakerFill > 0;

      if (pouring) {
        if (state.autoPour) {
          state.beakerX += (funnelTarget.x - 58 - state.beakerX) * Math.min(1, dt * 6);
          state.beakerY += (funnelTarget.y - 18 - state.beakerY) * Math.min(1, dt * 6);
        }
        state.beakerFill = Math.max(0, state.beakerFill - dt * 0.34);
        state.funnelWater = Math.min(1, state.funnelWater + dt * 0.42);
        state.trappedStones = Math.min(
          state.stones.length,
          Math.ceil((1 - state.beakerFill) * state.stones.length)
        );
        if (state.beakerFill <= 0) state.autoPour = false;
      }

      sfx()?.setPouring(Boolean(pouring && !state.done), 0.9);

      if (state.funnelWater > 0.05 && state.filteredWater < 1) {
        const flow = dt * 0.25;
        state.funnelWater = Math.max(0, state.funnelWater - flow * 0.8);
        state.filteredWater = Math.min(1, state.filteredWater + flow);
        if (Math.random() < dt * 7) {
          state.drops.push({ y: 266, vy: 120 });
        }
      }

      state.drops.forEach((d) => {
        d.vy += 320 * dt;
        d.y += d.vy * dt;
      });
      const prevDrops = state.drops.length;
      state.drops = state.drops.filter((d) => d.y < 368);
      if (state.drops.length < prevDrops) {
        sfx()?.waterDrop();
      }

      if (state.filteredWater >= 0.99 && !state.done) {
        state.done = true;
        state.funnelWater = 0;
        setFeedback(
          "success",
          "Filtração Concluída!",
          "As pedras (fase sólida) ficaram retidas nos poros do papel filtro (resíduo) e a água pura passou para o erlenmeyer (filtrado).",
          "sim_filtracao_sucesso"
        );
      } else if (pouring) {
        setFeedback(
          "info",
          "Filtrando mistura...",
          "Observe os poros do papel filtro bloqueando as pedras enquanto a água escoa limpa."
        );
      }
      updateStats();
    }

    function draw() {
      drawWorkbenchBg();
      const fx = 470;

      // Suporte universal cromado + argola metálica
      drawMetallicStand(355, 96, 108, [{ y: 165, toX: 432 }]);

      // Argola envolvendo o funil
      ctx.save();
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.ellipse(fx, 165, 44, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Sombra na bancada para Erlenmeyer e Béquer
      drawBenchShadow(fx, 394, 70, 8, 0.25);
      if (state.beakerY > 265) {
        const proximity = Math.min(1, (state.beakerY - 265) / 60);
        drawBenchShadow(state.beakerX, 392, 48, 6, 0.22 * proximity);
      }

      // Erlenmeyer embaixo (vidro borossilicato com brilho e graduação)
      ctx.save();
      const erlenGlass = ctx.createLinearGradient(fx - 64, 0, fx + 64, 0);
      erlenGlass.addColorStop(0, "rgba(226, 240, 255, 0.85)");
      erlenGlass.addColorStop(0.3, "rgba(255, 255, 255, 0.92)");
      erlenGlass.addColorStop(0.75, "rgba(241, 245, 249, 0.72)");
      erlenGlass.addColorStop(1, "rgba(186, 210, 238, 0.85)");

      ctx.fillStyle = erlenGlass;
      ctx.strokeStyle = "#1e3a8a";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(fx - 20, 274);
      ctx.lineTo(fx - 64, 386);
      ctx.quadraticCurveTo(fx - 65, 393, fx - 54, 393);
      ctx.lineTo(fx + 54, 393);
      ctx.quadraticCurveTo(fx + 65, 393, fx + 64, 386);
      ctx.lineTo(fx + 20, 274);
      ctx.closePath();
      ctx.fill();

      // Água filtrada no erlenmeyer com gradiente e menisco
      if (state.filteredWater > 0.005) {
        ctx.save();
        ctx.clip();
        const fh = state.filteredWater * 88;
        const topY = 393 - fh;
        const liqGrad = ctx.createLinearGradient(0, topY, 0, 393);
        liqGrad.addColorStop(0, "rgba(56, 189, 248, 0.62)");
        liqGrad.addColorStop(1, "rgba(2, 132, 199, 0.84)");
        ctx.fillStyle = liqGrad;
        ctx.fillRect(fx - 70, topY, 140, fh + 4);
        const meniscusRx = 20 + (1 - fh / 118) * 40;
        drawLiquidMeniscus(fx, topY, Math.min(58, meniscusRx), "rgba(186, 230, 253, 0.82)");

        // Ondulação sutil quando gotas estão caindo
        if (state.funnelWater > 0.05 && state.filteredWater < 0.99) {
          ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
          ctx.lineWidth = 1.2;
          const rWave = 6 + ((performance.now() * 0.025) % 16);
          ctx.beginPath();
          ctx.ellipse(fx, topY, rWave, 2.2, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.stroke();

      // Lábio superior arredondado do Erlenmeyer e graduação mL
      ctx.fillStyle = "#e0f2fe";
      ctx.strokeStyle = "#1e3a8a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(fx - 23, 270, 46, 7, 3.5);
      ctx.fill();
      ctx.stroke();

      // Reflexo especular vertical + escala volumétrica
      drawGlassHighlight(fx - 52, 315, 11, 66, 5);
      drawVolumeTicks(fx + 26, 386, 82, 4, true);
      ctx.restore();

      // Gotas filtradas brilhantes
      state.drops.forEach((d) => {
        drawDropGlossy(fx, d.y, 4.6, "#0284c7");
      });

      // Funil de vidro borossilicato
      ctx.save();
      const funnelGlass = ctx.createLinearGradient(fx - 66, 0, fx + 66, 0);
      funnelGlass.addColorStop(0, "rgba(219, 234, 254, 0.88)");
      funnelGlass.addColorStop(0.35, "rgba(255, 255, 255, 0.92)");
      funnelGlass.addColorStop(1, "rgba(191, 219, 254, 0.82)");
      ctx.fillStyle = funnelGlass;
      ctx.strokeStyle = "#1e3a8a";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(fx - 66, 125);
      ctx.lineTo(fx + 66, 125);
      ctx.lineTo(fx + 10, 222);
      ctx.lineTo(fx + 9, 272);
      ctx.lineTo(fx - 9, 272);
      ctx.lineTo(fx - 10, 222);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Papel de filtro interno pregueado em cone
      const paperGrad = ctx.createLinearGradient(fx - 58, 127, fx + 58, 180);
      paperGrad.addColorStop(0, "#ffffff");
      paperGrad.addColorStop(0.55, "#f8fafc");
      paperGrad.addColorStop(1, "#e2e8f0");
      ctx.fillStyle = paperGrad;
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(fx - 58, 127);
      ctx.lineTo(fx + 58, 127);
      ctx.lineTo(fx, 212);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Pregas radiais do papel de filtro
      ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
      ctx.lineWidth = 1;
      [-32, -14, 14, 32].forEach((off) => {
        ctx.beginPath();
        ctx.moveTo(fx + off, 127);
        ctx.lineTo(fx, 210);
        ctx.stroke();
      });

      // Água dentro do funil
      if (state.funnelWater > 0.02) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(fx - 56, 127);
        ctx.lineTo(fx + 56, 127);
        ctx.lineTo(fx, 210);
        ctx.closePath();
        ctx.clip();
        const fwTop = 210 - state.funnelWater * 68;
        ctx.fillStyle = "rgba(56, 189, 248, 0.56)";
        ctx.fillRect(fx - 60, fwTop, 120, 75);
        drawLiquidMeniscus(fx, fwTop, Math.max(12, state.funnelWater * 48), "rgba(186, 230, 253, 0.78)");
        ctx.restore();
      }

      // Pedras multifacetadas retidas no papel filtro
      for (let i = 0; i < state.trappedStones; i++) {
        const [sx, sy] = state.stones[i];
        drawFacetedRock(fx + sx * 0.72, 186 - sy * 0.55, 8.5, 6, i * 0.6, i);
      }

      // Reflexo e aro superior do funil
      drawGlassHighlight(fx - 52, 134, 8, 52, 4);
      ctx.fillStyle = "rgba(224, 242, 254, 0.7)";
      ctx.strokeStyle = "#1e3a8a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(fx, 125, 66, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Zona guia acima do funil se ainda não despejou
      if (state.beakerFill > 0.95 && !state.dragging) {
        ctx.save();
        ctx.fillStyle = "rgba(211, 25, 32, 0.05)";
        ctx.strokeStyle = "rgba(211, 25, 32, 0.6)";
        ctx.setLineDash([7, 5]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(funnelTarget.x - 105, funnelTarget.y - 68, 130, 88, 10);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#b91c1c";
        ctx.font = "bold 12px Segoe UI";
        ctx.textAlign = "left";
        ctx.fillText("Arraste o béquer até aqui", funnelTarget.x - 108, funnelTarget.y - 76);
        ctx.restore();
      }

      // Béquer arrastável (Água + Pedras)
      const overFunnel =
        Math.hypot(state.beakerX - (funnelTarget.x - 58), state.beakerY - (funnelTarget.y - 18)) < 85;
      const tilt = overFunnel && state.beakerFill > 0 ? 0.55 : 0;

      // Jato despejando com brilho interno
      if (overFunnel && state.beakerFill > 0.02) {
        ctx.save();
        ctx.strokeStyle = "rgba(14, 165, 233, 0.85)";
        ctx.lineWidth = 7;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(state.beakerX + 34, state.beakerY - 22);
        ctx.quadraticCurveTo(fx - 12, 108, fx - 2, 148);
        ctx.stroke();
        ctx.strokeStyle = "rgba(224, 242, 254, 0.8)";
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(state.beakerX, state.beakerY);
      ctx.rotate(tilt);

      const bGlass = ctx.createLinearGradient(-42, 0, 42, 0);
      bGlass.addColorStop(0, "rgba(219, 234, 254, 0.82)");
      bGlass.addColorStop(0.35, "rgba(255, 255, 255, 0.92)");
      bGlass.addColorStop(1, "rgba(191, 219, 254, 0.78)");
      ctx.fillStyle = bGlass;
      ctx.strokeStyle = "#1e3a8a";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-42, -55);
      ctx.lineTo(42, -55);
      ctx.lineTo(48, -60); // Bico vertedor sutil
      ctx.lineTo(42, -48);
      ctx.lineTo(42, 46);
      ctx.quadraticCurveTo(42, 55, 32, 55);
      ctx.lineTo(-32, 55);
      ctx.quadraticCurveTo(-42, 55, -42, 46);
      ctx.closePath();
      ctx.fill();

      // Água dentro do béquer
      if (state.beakerFill > 0.01) {
        ctx.save();
        ctx.clip();
        const bh = state.beakerFill * 78;
        const bTop = 55 - bh;
        const bLiq = ctx.createLinearGradient(0, bTop, 0, 55);
        bLiq.addColorStop(0, "rgba(56, 189, 248, 0.65)");
        bLiq.addColorStop(1, "rgba(2, 132, 199, 0.82)");
        ctx.fillStyle = bLiq;
        ctx.fillRect(-44, bTop, 90, bh + 2);
        drawLiquidMeniscus(0, bTop, 40, "rgba(186, 230, 253, 0.8)");
        ctx.restore();
      }
      ctx.stroke();

      // Pedras multifacetadas restantes no béquer
      const remaining = state.stones.length - state.trappedStones;
      for (let i = 0; i < remaining; i++) {
        const [sx, sy] = state.stones[i];
        drawFacetedRock(sx, 26 + sy * 0.85, 8.2, 5.8, i * 0.5, i);
      }

      drawGlassHighlight(-34, -44, 10, 88, 4);
      drawVolumeTicks(-40, 48, 86, 4, false);

      ctx.fillStyle = "#1a3673";
      ctx.font = "bold 12px Segoe UI";
      ctx.textAlign = "center";
      ctx.fillText("Água + Pedras", 0, 74);
      ctx.restore();

      // Rótulos didáticos com badge limpo
      ctx.save();
      ctx.fillStyle = "#1e293b";
      ctx.font = "bold 13px Segoe UI";
      ctx.textAlign = "left";
      ctx.fillText("Funil + Papel Filtro (Resíduo)", 538, 172);
      ctx.fillText("Erlenmeyer (Filtrado)", 548, 345);
      ctx.restore();
    }

    return {
      init,
      step,
      draw,
      onDown(pt) {
        if (Math.abs(pt.x - state.beakerX) < 55 && Math.abs(pt.y - state.beakerY) < 65) {
          sfx()?.glassClink();
          state.dragging = true;
          state.autoPour = false;
          state.dragOffX = pt.x - state.beakerX;
          state.dragOffY = pt.y - state.beakerY;
        }
      },
      onMove(pt) {
        if (!state.dragging) return;
        state.beakerX = Math.max(60, Math.min(LOGICAL_W - 60, pt.x - state.dragOffX));
        state.beakerY = Math.max(75, Math.min(340, pt.y - state.dragOffY));
      },
      onUp() {
        state.dragging = false;
      }
    };
  }

  // =========================================================================
  // 2. DESTILAÇÃO SIMPLES (ESCOLHA DE SOLVENTES + TEMPERATURA)
  // =========================================================================
  function createDestilacaoSim() {
    const mixtures = {
      agua_acetona: {
        name: "Água + Acetona",
        targetName: "Acetona pura",
        pe1: 56,
        pe2: 100,
        color1: "#38bdf8",
        color2: "#38bdf8",
        isSolidSolute: false
      },
      agua_etanol: {
        name: "Água + Etanol",
        targetName: "Etanol puro",
        pe1: 78,
        pe2: 100,
        color1: "#60a5fa",
        color2: "#38bdf8",
        isSolidSolute: false
      },
      agua_sal: {
        name: "Água + Sal de Cozinha (NaCl)",
        targetName: "Água destilada pura",
        pe1: 100,
        pe2: 1465,
        color1: "#38bdf8",
        color2: "#94a3b8",
        isSolidSolute: true
      }
    };

    const state = {
      mixKey: "agua_acetona",
      targetTemp: 28,
      currentTemp: 28,
      coolingOn: true,
      collected: 0,
      purity: 100,
      bubbles: [],
      drops: [],
      steamPuffs: []
    };

    function renderControls() {
      controlsEl.innerHTML = `
        <div class="control-group">
          <label class="control-label" for="dest-mix"><span>Mistura no Balão</span></label>
          <select id="dest-mix" class="sim-select">
            <option value="agua_acetona">Água (100 °C) + Acetona (56 °C)</option>
            <option value="agua_etanol">Água (100 °C) + Etanol (78 °C)</option>
            <option value="agua_sal">Água (100 °C) + Sal NaCl (sólido)</option>
          </select>
        </div>
        <div class="control-group">
          <div class="control-label">
            <span>Temperatura de Aquecimento</span>
            <strong id="dest-temp-val">${state.targetTemp} °C</strong>
          </div>
          <input id="dest-temp" class="sim-range" type="range" min="25" max="115" value="${state.targetTemp}" />
        </div>
        <div class="control-group">
          <button id="dest-cool-btn" class="sim-btn-secondary" type="button">
            ❄️ Água Fria no Condensador: <strong>LIGADA</strong>
          </button>
        </div>
      `;

      const sel = document.getElementById("dest-mix");
      const rng = document.getElementById("dest-temp");
      const coolBtn = document.getElementById("dest-cool-btn");

      sel.value = state.mixKey;
      sel.onchange = () => {
        sfx()?.glassClink();
        state.mixKey = sel.value;
        state.collected = 0;
        state.purity = 100;
        state.currentTemp = 28;
        state.targetTemp = 28;
        rng.value = 28;
        document.getElementById("dest-temp-val").textContent = "28 °C";
      };

      rng.oninput = () => {
        state.targetTemp = Number(rng.value);
        document.getElementById("dest-temp-val").textContent = `${state.targetTemp} °C`;
      };

      coolBtn.onclick = () => {
        sfx()?.glassClink();
        state.coolingOn = !state.coolingOn;
        coolBtn.innerHTML = `❄️ Água Fria no Condensador: <strong>${
          state.coolingOn ? "LIGADA" : "DESLIGADA"
        }</strong>`;
      };
    }

    function init() {
      renderControls();
      setFeedback(
        "info",
        "Escolha os solventes e regule a temperatura",
        "Ajuste a temperatura logo acima do ponto de ebulição do componente mais volátil, sem atingir o da água!",
        "sim_destilacao_inicio"
      );
      setStats([
        { label: "Termômetro", value: "28 °C" },
        { label: "Destilado Coletado", value: "0%" }
      ]);
    }

    function step(dt) {
      const mix = mixtures[state.mixKey];
      state.currentTemp += (state.targetTemp - state.currentTemp) * Math.min(1, dt * 3.5);
      const T = state.currentTemp;

      const boiling1 = T >= mix.pe1;
      const boiling2 = !mix.isSolidSolute && T >= mix.pe2;
      const isBoilingNow = Boolean(boiling1 && state.collected < 1);
      sfx()?.setBoiling(isBoilingNow);

      if (isBoilingNow) {
        if (Math.random() < dt * 14) {
          state.bubbles.push({
            x: 165 + (Math.random() - 0.5) * 60,
            y: 265,
            r: 2.5 + Math.random() * 3
          });
        }

        if (state.coolingOn) {
          const rate = boiling2 ? 0.19 : 0.12;
          state.collected = Math.min(1, state.collected + dt * rate);
          if (boiling2) {
            state.purity = Math.max(48, state.purity - dt * 18);
          }
          if (Math.random() < dt * 5) {
            state.drops.push({ y: 274, vy: 110 });
          }
        } else if (Math.random() < dt * 6) {
          state.steamPuffs.push({ x: 560, y: 274, life: 1 });
          sfx()?.steamHiss(0.55);
        }
      }

      state.bubbles.forEach((b) => (b.y -= dt * 65));
      state.bubbles = state.bubbles.filter((b) => b.y > 205);

      state.drops.forEach((d) => {
        d.vy += 260 * dt;
        d.y += d.vy * dt;
      });
      const prevDestDrops = state.drops.length;
      state.drops = state.drops.filter((d) => d.y < 360);
      if (state.drops.length < prevDestDrops) {
        sfx()?.waterDrop();
      }

      state.steamPuffs.forEach((p) => {
        p.y -= dt * 48;
        p.x += dt * 12;
        p.life -= dt * 0.9;
      });
      state.steamPuffs = state.steamPuffs.filter((p) => p.life > 0);

      if (boiling2) {
        setFeedback(
          "danger",
          "⚠️ Superaquecimento! Ambos estão fervendo!",
          `A temperatura atingiu ${Math.round(T)} °C (>= 100 °C). A água também vaporizou e contaminou o destilado! Reduza a temperatura para entre ${mix.pe1} °C e 95 °C.`,
          "sim_destilacao_alerta_temp"
        );
      } else if (boiling1 && !state.coolingOn) {
        setFeedback(
          "warn",
          "Condensador Desligado!",
          "O vapor está escapando sem condensar. Ligue a água fria no condensador para liquefazer o destilado.",
          "sim_destilacao_alerta_cond"
        );
      } else if (boiling1 && state.collected >= 0.98) {
        setFeedback(
          state.purity >= 90 ? "success" : "warn",
          state.purity >= 90 ? "Destilação Ideal Concluída!" : "Destilação Concluída com Mistura",
          state.purity >= 90
            ? `${mix.targetName} foi separado(a) com pureza de ${Math.round(state.purity)}% controlando o ponto de ebulição.`
            : `O destilado foi coletado, mas houve contaminação por excesso de temperatura (pureza: ${Math.round(state.purity)}%).`,
          state.purity >= 90 ? "sim_destilacao_sucesso" : ""
        );
      } else if (boiling1) {
        setFeedback(
          "success",
          `Separando ${mix.targetName}...`,
          `Temperatura ideal (${Math.round(T)} °C): apenas o componente de menor PE (${mix.pe1} °C) entra em ebulição e condensa.`
        );
      } else {
        setFeedback(
          "info",
          "Aquecimento abaixo do Ponto de Ebulição",
          `Para ${mix.name}, aqueça acima de ${mix.pe1} °C${mix.isSolidSolute ? "." : ` e abaixo de ${mix.pe2} °C.`}`
        );
      }

      setStats([
        { label: "Termômetro", value: `${Math.round(T)} °C (PE₁: ${mix.pe1}°C)` },
        { label: "Destilado (Pureza)", value: `${Math.round(state.collected * 100)}% (${Math.round(state.purity)}%)` }
      ]);
    }

    function draw() {
      drawWorkbenchBg();
      const mix = mixtures[state.mixKey];
      const T = state.currentTemp;
      const heatAlpha = Math.max(0, Math.min(1, (T - 28) / 87));

      // Suportes universais cromados (Balão à esq. + Condensador ao centro-dir.)
      drawMetallicStand(82, 76, 84, [{ y: 150, toX: 152 }]);
      drawMetallicStand(415, 76, 130, [{ y: 218, toX: 378 }]);

      // Sombra sob a manta e o erlenmeyer
      drawBenchShadow(165, 394, 72, 8, 0.28);
      drawBenchShadow(560, 394, 58, 7, 0.25);

      // Manta aquecedora digital 3D sob o balão
      ctx.save();
      const mantleGrad = ctx.createLinearGradient(102, 306, 228, 393);
      mantleGrad.addColorStop(0, "#475569");
      mantleGrad.addColorStop(0.5, "#334155");
      mantleGrad.addColorStop(1, "#1e293b");
      ctx.fillStyle = mantleGrad;
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(102, 310, 126, 83, [12, 12, 6, 6]);
      ctx.fill();
      ctx.stroke();

      // Cavidade térmica superior incandescente
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.ellipse(165, 310, 56, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      if (heatAlpha > 0.02) {
        const glowGrad = ctx.createRadialGradient(165, 308, 6, 165, 308, 56);
        glowGrad.addColorStop(0, `rgba(251, 146, 60, ${0.35 + heatAlpha * 0.6})`);
        glowGrad.addColorStop(0.65, `rgba(239, 68, 68, ${0.2 + heatAlpha * 0.65})`);
        glowGrad.addColorStop(1, "rgba(239, 68, 68, 0)");
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.ellipse(165, 308, 55, 11, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Painel frontal digital da manta aquecedora
      ctx.fillStyle = "#0f172a";
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(118, 340, 62, 26, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = T >= mix.pe1 ? "#fb7185" : "#4ade80";
      ctx.font = "bold 13px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${Math.round(T)}°C`, 149, 358);

      // Botão seletor rotativo + LED indicador
      ctx.fillStyle = "#94a3b8";
      ctx.beginPath();
      ctx.arc(202, 353, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(202, 353, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = heatAlpha > 0.05 ? "#ef4444" : "#64748b";
      ctx.beginPath();
      ctx.arc(198, 330, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Balão de destilação (vidro borossilicato)
      ctx.save();
      const flaskGlass = ctx.createRadialGradient(145, 215, 10, 165, 240, 74);
      flaskGlass.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      flaskGlass.addColorStop(0.68, "rgba(226, 240, 255, 0.78)");
      flaskGlass.addColorStop(1, "rgba(148, 184, 232, 0.85)");
      ctx.fillStyle = flaskGlass;
      ctx.strokeStyle = "#1e3a8a";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(165, 240, 66, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Gargalo do balão
      ctx.fillStyle = "rgba(241, 248, 255, 0.88)";
      ctx.fillRect(151, 105, 28, 72);
      ctx.strokeRect(151, 105, 28, 72);

      // Rolha de borracha vedando o topo do gargalo
      ctx.fillStyle = "#334155";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(148, 96);
      ctx.lineTo(182, 96);
      ctx.lineTo(178, 114);
      ctx.lineTo(152, 114);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Líquido no balão com gradiente e menisco
      ctx.save();
      ctx.beginPath();
      ctx.arc(165, 240, 63, 0, Math.PI * 2);
      ctx.clip();
      const remainH = 74 - state.collected * 36;
      const liqTop = 304 - remainH;
      const fLiq = ctx.createLinearGradient(0, liqTop, 0, 306);
      fLiq.addColorStop(0, "rgba(56, 189, 248, 0.65)");
      fLiq.addColorStop(1, "rgba(2, 132, 199, 0.88)");
      ctx.fillStyle = fLiq;
      ctx.fillRect(95, liqTop, 140, remainH + 6);
      drawLiquidMeniscus(165, liqTop, 60, "rgba(186, 230, 253, 0.84)");

      if (mix.isSolidSolute && state.collected > 0.25) {
        for (let i = 0; i < 16; i++) {
          const sx = 128 + (i % 8) * 9;
          const sy = 290 - Math.floor(i / 8) * 6;
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(sx, sy, 5.5, 5.5);
          ctx.strokeStyle = "#94a3b8";
          ctx.lineWidth = 0.8;
          ctx.strokeRect(sx, sy, 5.5, 5.5);
        }
      }
      ctx.restore();

      // Reflexo curvo especular no balão
      ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(165, 240, 52, Math.PI * 1.12, Math.PI * 1.44);
      ctx.stroke();

      // Bolhas translúcidas de ebulição
      state.bubbles.forEach((b) => {
        ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
        ctx.strokeStyle = "rgba(186, 230, 253, 0.9)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();

      // Termômetro graduado no topo do balão com bulbo vermelho
      ctx.save();
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(160, 38, 10, 114, 5);
      ctx.fill();
      ctx.stroke();
      const mercH = Math.min(96, ((T - 20) / 100) * 96);
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(163, 148 - mercH, 4, mercH);
      ctx.beginPath();
      ctx.arc(165, 149, 5, 0, Math.PI * 2);
      ctx.fill();

      // Traços de escala no termômetro
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 1;
      for (let ty = 48; ty <= 138; ty += 12) {
        ctx.beginPath();
        ctx.moveTo(160, ty);
        ctx.lineTo(164, ty);
        ctx.stroke();
      }
      ctx.fillStyle = "#1a3673";
      ctx.font = "bold 14px Segoe UI";
      ctx.textAlign = "left";
      ctx.fillText(`${Math.round(T)} °C`, 178, 60);
      ctx.restore();

      // Mangueiras de entrada/saída de água fria no condensador
      ctx.save();
      ctx.strokeStyle = state.coolingOn ? "#0284c7" : "#94a3b8";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(462, 254);
      ctx.quadraticCurveTo(475, 325, 438, 392);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(276, 152);
      ctx.quadraticCurveTo(255, 115, 290, 82);
      ctx.stroke();
      ctx.restore();

      // Tubo condensador interno inclinado (179,136 -> 560,270)
      ctx.save();
      ctx.strokeStyle = "#1e3a8a";
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(179, 136);
      ctx.lineTo(560, 270);
      ctx.stroke();
      ctx.strokeStyle = T >= mix.pe1 ? "rgba(224, 242, 254, 0.92)" : "rgba(255, 255, 255, 0.72)";
      ctx.lineWidth = 3.2;
      ctx.stroke();
      ctx.restore();

      // Camisa de resfriamento cilíndrica do condensador de Liebig
      ctx.save();
      ctx.translate(370, 203);
      ctx.rotate(0.338);
      const jacketGrad = ctx.createLinearGradient(0, -20, 0, 20);
      if (state.coolingOn) {
        jacketGrad.addColorStop(0, "rgba(186, 230, 253, 0.85)");
        jacketGrad.addColorStop(0.5, "rgba(56, 189, 248, 0.42)");
        jacketGrad.addColorStop(1, "rgba(14, 165, 233, 0.72)");
      } else {
        jacketGrad.addColorStop(0, "rgba(241, 245, 249, 0.85)");
        jacketGrad.addColorStop(1, "rgba(203, 213, 225, 0.65)");
      }
      ctx.fillStyle = jacketGrad;
      ctx.strokeStyle = state.coolingOn ? "#0284c7" : "#64748b";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-125, -20, 250, 40, 10);
      ctx.fill();
      ctx.stroke();

      // Reflexo longitudinal de vidro na camisa
      drawGlassHighlight(-115, -14, 230, 7, 3);

      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 11px Segoe UI";
      ctx.textAlign = "center";
      ctx.fillText(state.coolingOn ? "❄️ Água Fria Circulando" : "⚠️ Condensador Sem Água", 0, -26);
      ctx.restore();

      // Frasco coletor (Erlenmeyer borossilicato graduado)
      ctx.save();
      const colGlass = ctx.createLinearGradient(510, 0, 610, 0);
      colGlass.addColorStop(0, "rgba(219, 234, 254, 0.85)");
      colGlass.addColorStop(0.35, "rgba(255, 255, 255, 0.92)");
      colGlass.addColorStop(1, "rgba(186, 210, 238, 0.85)");
      ctx.fillStyle = colGlass;
      ctx.strokeStyle = "#1e3a8a";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(542, 290);
      ctx.lineTo(510, 386);
      ctx.quadraticCurveTo(509, 393, 520, 393);
      ctx.lineTo(600, 393);
      ctx.quadraticCurveTo(611, 393, 610, 386);
      ctx.lineTo(578, 290);
      ctx.closePath();
      ctx.fill();

      if (state.collected > 0.01) {
        ctx.save();
        ctx.clip();
        const ch = state.collected * 76;
        const cTop = 393 - ch;
        ctx.fillStyle = state.purity < 85 ? "rgba(245, 158, 11, 0.72)" : "rgba(14, 165, 233, 0.8)";
        ctx.fillRect(505, cTop, 110, ch + 4);
        drawLiquidMeniscus(560, cTop, Math.min(46, 18 + (1 - state.collected) * 26), "rgba(224, 242, 254, 0.82)");
        ctx.restore();
      }
      ctx.stroke();

      // Lábio e reflexo do coletor
      ctx.fillStyle = "#e0f2fe";
      ctx.beginPath();
      ctx.roundRect(539, 286, 42, 6, 3);
      ctx.fill();
      ctx.stroke();
      drawGlassHighlight(521, 326, 9, 55, 4);
      drawVolumeTicks(584, 386, 68, 3, true);
      ctx.restore();

      // Gotas brilhantes e nuvens de vapor escapando
      state.drops.forEach((d) => {
        drawDropGlossy(560, d.y, 4.4, "#0284c7");
      });
      state.steamPuffs.forEach((p) => {
        ctx.fillStyle = `rgba(148, 163, 184, ${p.life * 0.55})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 11 * (1.2 - p.life * 0.3), 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = "#1e293b";
      ctx.font = "bold 13px Segoe UI";
      ctx.textAlign = "center";
      ctx.fillText("Balão de Destilação + Manta", 165, 422);
      ctx.fillText("Destilado Coletado", 560, 422);
    }

    return { init, step, draw };
  }

  // =========================================================================
  // 3. SEPARAÇÃO MAGNÉTICA (LIMALHA DE FERRO + ENXOFRE + ÍMÃ)
  // =========================================================================
  function createMagneticaSim() {
    const state = {
      magnetX: 360,
      magnetY: 115,
      dragging: false,
      dragOffX: 0,
      dragOffY: 0,
      particles: [],
      collectedCount: 0,
      totalIron: 34
    };

    const tray = { x: 560, y: 295, w: 135, h: 90 };

    function seedParticles() {
      state.particles = [];
      state.collectedCount = 0;
      for (let i = 0; i < 42; i++) {
        state.particles.push({
          type: "sulfur",
          x: 110 + Math.random() * 290,
          y: 295 + Math.random() * 82,
          vx: 0,
          vy: 0,
          attached: false,
          inTray: false
        });
      }
      for (let i = 0; i < state.totalIron; i++) {
        state.particles.push({
          type: "iron",
          x: 110 + Math.random() * 290,
          y: 295 + Math.random() * 82,
          vx: 0,
          vy: 0,
          attached: false,
          inTray: false,
          stickOffX: (Math.random() - 0.5) * 44,
          stickOffY: 22 + Math.random() * 14
        });
      }
    }

    function shakeMixture() {
      sfx()?.granuleShake(1.0);
      state.particles.forEach((p) => {
        if (!p.inTray) {
          p.attached = false;
          p.x = 110 + Math.random() * 290;
          p.y = 260 + Math.random() * 115;
        }
      });
      setFeedback(
        "info",
        "Mistura Agitada!",
        "Arraste o ímã bem próximo da mistura para atrair toda a limalha de ferro e depois leve até a bandeja à direita."
      );
    }

    function releaseIronToTray() {
      let moved = 0;
      state.particles.forEach((p) => {
        if (p.attached) {
          p.attached = false;
          p.inTray = true;
          p.x = tray.x + 18 + Math.random() * (tray.w - 36);
          p.y = tray.y + 42 + Math.random() * 34;
          moved++;
        }
      });
      state.magnetX = tray.x + tray.w / 2;
      state.magnetY = 165;
      if (moved > 0) {
        sfx()?.ironRelease();
        state.collectedCount = state.particles.filter((p) => p.type === "iron" && p.inTray).length;
        if (state.collectedCount < state.totalIron) {
          setFeedback(
            "info",
            `${moved} limalha(s) descarregada(s) na bandeja!`,
            `Restam ${state.totalIron - state.collectedCount} partículas de ferro na mistura. Passe o ímã novamente.`
          );
        }
      } else if (state.collectedCount < state.totalIron) {
        setFeedback(
          "warn",
          "Nenhuma limalha presa ao ímã!",
          "Passe o ímã sobre a mistura primeiro para atrair a limalha de ferro."
        );
      }
    }

    function passMagnetOverMixture() {
      const remaining = state.particles.filter((p) => p.type === "iron" && !p.inTray && !p.attached);
      if (remaining.length === 0) {
        const attachedNow = state.particles.filter((p) => p.type === "iron" && p.attached).length;
        if (attachedNow > 0) {
          setFeedback(
            "info",
            `Todas as ${attachedNow} limalhas restantes já estão no ímã!`,
            "Clique em 'Descarregar Ferro do Ímã na Bandeja' para finalizar a separação."
          );
        }
        return;
      }

      const anchor = remaining[0];
      state.magnetX = Math.max(105, Math.min(395, anchor.x));
      state.magnetY = 250;

      remaining
        .slice()
        .sort((a, b) => Math.hypot(a.x - state.magnetX, a.y - state.magnetY) - Math.hypot(b.x - state.magnetX, b.y - state.magnetY))
        .slice(0, 12)
        .forEach((p) => {
          p.attached = true;
        });
      sfx()?.magnetSnap();
    }

    function renderControls() {
      controlsEl.innerHTML = `
        <div class="control-group">
          <button id="mag-shake-btn" class="sim-btn-primary" type="button">🔄 Agitar Limalha de Ferro + Enxofre</button>
        </div>
        <div class="control-group">
          <button id="mag-sweep-btn" class="sim-btn-primary sim-btn-primary--green" type="button">🧲 Passar Ímã sobre a Mistura</button>
        </div>
        <div class="control-group">
          <button id="mag-drop-btn" class="sim-btn-secondary" type="button">📥 Descarregar Ferro do Ímã na Bandeja</button>
        </div>
        <p style="margin:6px 0 0;font-size:0.82rem;color:#475569;">
          Passe o ímã em U por cima da bandeja esquerda (ou use o botão de teclado acima) e depois descarregue na bandeja de Ferro à direita.
        </p>
      `;
      document.getElementById("mag-shake-btn").onclick = shakeMixture;
      document.getElementById("mag-sweep-btn").onclick = passMagnetOverMixture;
      document.getElementById("mag-drop-btn").onclick = releaseIronToTray;
    }

    function init() {
      seedParticles();
      renderControls();
      setFeedback(
        "info",
        "Separe a Limalha de Ferro do Enxofre",
        "Clique em 'Agitar' ou arraste o ímã sobre a mistura: apenas o ferro ferromagnético será atraído!",
        "sim_magnetica_inicio"
      );
      setStats([
        { label: "Ferro Separado", value: `0 / ${state.totalIron}` },
        { label: "Pureza do Enxofre", value: "55%" }
      ]);
    }

    function step(dt) {
      const overTray =
        state.magnetX > tray.x - 10 &&
        state.magnetX < tray.x + tray.w + 10 &&
        state.magnetY > tray.y - 95;

      if (overTray) {
        releaseIronToTray();
      }

      state.particles.forEach((p) => {
        if (p.inTray) return;

        if (p.type === "iron") {
          const poleY = state.magnetY + 26;
          const dist = Math.hypot(p.x - state.magnetX, p.y - poleY);
          if (!overTray && dist < 85) {
            if (!p.attached) {
              p.attached = true;
              sfx()?.magnetSnap();
            }
          }
          if (p.attached) {
            p.x += (state.magnetX + p.stickOffX - p.x) * Math.min(1, dt * 15);
            p.y += (state.magnetY + p.stickOffY - p.y) * Math.min(1, dt * 15);
            return;
          }
        }

        // Gravidade suave até o fundo da placa esquerda
        if (p.y < 368) {
          p.y = Math.min(368, p.y + dt * 120);
        }
      });

      const remainingIron = state.particles.filter((p) => p.type === "iron" && !p.inTray).length;
      const inTrayIron = state.particles.filter((p) => p.type === "iron" && p.inTray).length;
      const attachedIron = state.particles.filter((p) => p.type === "iron" && p.attached).length;
      const purity = Math.round(((42) / (42 + remainingIron)) * 100);

      setStats([
        { label: "Ferro na Bandeja", value: `${inTrayIron} / ${state.totalIron}` },
        { label: "Pureza do Enxofre", value: `${purity}%` }
      ]);

      if (inTrayIron === state.totalIron) {
        setFeedback(
          "success",
          "Separação Magnética 100% Concluída!",
          "Toda a limalha de ferro foi removida pelo campo magnético, deixando apenas o enxofre em pó amarelo puro.",
          "sim_magnetica_sucesso"
        );
      } else if (attachedIron > 0) {
        setFeedback(
          "info",
          `${attachedIron} partículas de ferro presas ao ímã!`,
          "Agora arraste o ímã até a Bandeja Coletora à direita (ou clique em Descarregar) para depositar o ferro."
        );
      }
    }

    function draw() {
      drawWorkbenchBg();

      // Sombras na bancada
      drawBenchShadow(255, 394, 185, 8, 0.24);
      drawBenchShadow(tray.x + tray.w / 2, 393, 74, 8, 0.24);

      // Placa de porcelana 3D esquerda (Enxofre + Ferro)
      ctx.save();
      const dishGrad = ctx.createLinearGradient(75, 275, 75, 390);
      dishGrad.addColorStop(0, "#ffffff");
      dishGrad.addColorStop(0.85, "#f1f5f9");
      dishGrad.addColorStop(1, "#cbd5e1");
      ctx.fillStyle = dishGrad;
      ctx.strokeStyle = "#1e3a8a";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(75, 275, 360, 115, 14);
      ctx.fill();
      ctx.stroke();

      // Cavidade interna da placa de porcelana
      const innerDish = ctx.createLinearGradient(85, 285, 85, 380);
      innerDish.addColorStop(0, "#e2e8f0");
      innerDish.addColorStop(0.25, "#f8fafc");
      innerDish.addColorStop(1, "#ffffff");
      ctx.fillStyle = innerDish;
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(85, 284, 340, 97, 10);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Bandeja coletora direita (Aço Inox Escovado)
      ctx.save();
      const trayGrad = ctx.createLinearGradient(tray.x, tray.y, tray.x + tray.w, tray.y + tray.h);
      trayGrad.addColorStop(0, "#e2e8f0");
      trayGrad.addColorStop(0.5, "#f8fafc");
      trayGrad.addColorStop(1, "#cbd5e1");
      ctx.fillStyle = trayGrad;
      ctx.strokeStyle = "#b91c1c";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(tray.x, tray.y, tray.w, tray.h, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f1f5f9";
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(tray.x + 8, tray.y + 8, tray.w - 16, tray.h - 16, 9);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = "#1a3673";
      ctx.font = "bold 13px Segoe UI";
      ctx.textAlign = "center";
      ctx.fillText("Mistura: Enxofre em Pó + Limalha de Ferro", 255, 422);
      ctx.fillStyle = "#b91c1c";
      ctx.fillText("Bandeja de Ferro", tray.x + tray.w / 2, 422);

      // Partículas de enxofre e limalhas metálicas
      state.particles.forEach((p) => {
        if (p.type === "sulfur") {
          const sg = ctx.createRadialGradient(p.x - 1.5, p.y - 1.5, 0.5, p.x, p.y, 5.2);
          sg.addColorStop(0, "#fef08a");
          sg.addColorStop(0.55, "#eab308");
          sg.addColorStop(1, "#a16207");
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.stickOffX);
          const ironG = ctx.createLinearGradient(-5, -2, 5, 2);
          ironG.addColorStop(0, "#475569");
          ironG.addColorStop(0.45, "#94a3b8");
          ironG.addColorStop(1, "#0f172a");
          ctx.fillStyle = ironG;
          ctx.beginPath();
          ctx.roundRect(-5.5, -2.2, 11, 4.4, 1.5);
          ctx.fill();
          ctx.restore();
        }
      });

      // Campo magnético animado + Ímã em ferradura 3D (N vermelho / S azul)
      ctx.save();
      ctx.translate(state.magnetX, state.magnetY);

      // Linhas curvas de fluxo magnético
      const pulse = (performance.now() * 0.018) % 24;
      ctx.strokeStyle = "rgba(220, 38, 38, 0.24)";
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = -pulse;
      ctx.lineWidth = 1.6;
      [58, 78].forEach((r) => {
        ctx.beginPath();
        ctx.arc(0, 26, r, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Sombra sutil atrás do ímã
      ctx.lineWidth = 22;
      ctx.strokeStyle = "rgba(15, 23, 42, 0.14)";
      ctx.beginPath();
      ctx.arc(2, -1, 30, Math.PI, 0, false);
      ctx.stroke();

      // Arco esquerdo vermelho (Polo Norte)
      ctx.lineWidth = 18;
      ctx.strokeStyle = "#dc2626";
      ctx.beginPath();
      ctx.arc(0, -4, 30, Math.PI, Math.PI * 1.5, false);
      ctx.stroke();

      // Arco direito azul (Polo Sul)
      ctx.strokeStyle = "#2563eb";
      ctx.beginPath();
      ctx.arc(0, -4, 30, Math.PI * 1.5, Math.PI * 2, false);
      ctx.stroke();

      // Brilho metálico na curva superior do ímã
      ctx.strokeStyle = "rgba(255, 255, 255, 0.36)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -4, 34, Math.PI * 1.15, Math.PI * 1.85, false);
      ctx.stroke();

      // Pontas polares em aço escovado
      const poleGrad = ctx.createLinearGradient(-39, 0, -21, 0);
      poleGrad.addColorStop(0, "#94a3b8");
      poleGrad.addColorStop(0.45, "#f8fafc");
      poleGrad.addColorStop(1, "#64748b");
      ctx.fillStyle = poleGrad;
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1.8;
      ctx.fillRect(-39, -4, 18, 28);
      ctx.strokeRect(-39, -4, 18, 28);

      const poleGradR = ctx.createLinearGradient(21, 0, 39, 0);
      poleGradR.addColorStop(0, "#94a3b8");
      poleGradR.addColorStop(0.45, "#f8fafc");
      poleGradR.addColorStop(1, "#64748b");
      ctx.fillStyle = poleGradR;
      ctx.fillRect(21, -4, 18, 28);
      ctx.strokeRect(21, -4, 18, 28);

      // Letras N e S sobre os braços coloridos
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 12px Segoe UI";
      ctx.textAlign = "center";
      ctx.fillText("N", -30, -8);
      ctx.fillText("S", 30, -8);
      ctx.restore();
    }

    return {
      init,
      step,
      draw,
      onDown(pt) {
        if (Math.hypot(pt.x - state.magnetX, pt.y - state.magnetY) < 60) {
          state.dragging = true;
          state.dragOffX = pt.x - state.magnetX;
          state.dragOffY = pt.y - state.magnetY;
        }
      },
      onMove(pt) {
        if (!state.dragging) return;
        state.magnetX = Math.max(55, Math.min(LOGICAL_W - 55, pt.x - state.dragOffX));
        state.magnetY = Math.max(55, Math.min(340, pt.y - state.dragOffY));
      },
      onUp() {
        state.dragging = false;
      }
    };
  }

  // =========================================================================
  // 4. CENTRIFUGAÇÃO (4 FRASCOS FALCON + BALANCEAMENTO EM LADOS OPOSTOS)
  // =========================================================================
  function createCentrifugacaoSim() {
    const rackSlots = [
      { x: 64, y: 185 },
      { x: 118, y: 185 },
      { x: 172, y: 185 },
      { x: 226, y: 185 }
    ];
    const rotorCenter = { x: 485, y: 225, r: 145 };

    const state = {
      tubes: [
        { id: "T1", volume: 9, mass: 20, rackIdx: 0, slotIdx: -1, x: 64, y: 185, separated: false },
        { id: "T2", volume: 4, mass: 10, rackIdx: 1, slotIdx: -1, x: 118, y: 185, separated: false },
        { id: "T3", volume: 9, mass: 20, rackIdx: 2, slotIdx: -1, x: 172, y: 185, separated: false },
        { id: "T4", volume: 4, mass: 10, rackIdx: 3, slotIdx: -1, x: 226, y: 185, separated: false }
      ],
      selectedTubeId: null,
      draggingTube: null,
      spinning: false,
      spinTimer: 0,
      rotorAngle: 0,
      shakeTimer: 0,
      imbalanceVec: { x: 0, y: 0 },
      rpm: 0
    };

    function getRotorSlotCoords(idx) {
      const ang = -Math.PI / 2 + (idx * Math.PI) / 3 + state.rotorAngle;
      return {
        x: rotorCenter.x + Math.cos(ang) * (rotorCenter.r * 0.64),
        y: rotorCenter.y + Math.sin(ang) * (rotorCenter.r * 0.64),
        ang
      };
    }

    function checkBalance() {
      const placed = state.tubes.filter((t) => t.slotIdx >= 0);
      if (placed.length === 0) {
        return {
          ok: false,
          errorKey: "sim_centrifugacao_erro_vazio",
          reason: "Insira pelo menos 2 tubos Falcon iguais em posições opostas do rotor."
        };
      }
      let sx = 0;
      let sy = 0;
      placed.forEach((t) => {
        const ang = -Math.PI / 2 + (t.slotIdx * Math.PI) / 3;
        sx += t.mass * Math.cos(ang);
        sy += t.mass * Math.sin(ang);
      });
      const netForce = Math.hypot(sx, sy);

      if (netForce < 0.05) {
        return { ok: true, placedCount: placed.length };
      }

      if (placed.length % 2 === 1) {
        return {
          ok: false,
          errorKey: "sim_centrifugacao_erro_vazio",
          vec: { x: sx, y: sy },
          reason: `Há ${placed.length} tubo(s) no rotor! Você precisa de pares com o mesmo peso em lados opostos.`
        };
      }
      if (placed.length === 2 && placed[0].volume !== placed[1].volume) {
        return {
          ok: false,
          errorKey: "sim_centrifugacao_erro_pesos",
          vec: { x: sx, y: sy },
          reason: `Pesos diferentes! Você colocou um tubo de ${placed[0].volume} mL e outro de ${placed[1].volume} mL. Selecione 2 tubos IGUAIS!`
        };
      }
      return {
        ok: false,
        errorKey: "sim_centrifugacao_erro_posicao",
        vec: { x: sx, y: sy },
        reason: "Posições não opostas! Os tubos de mesmo volume devem ficar diametralmente opostos (ex.: 1 e 4, 2 e 5, ou 3 e 6)."
      };
    }

    function syncAccessibleControls() {
      const sel = document.getElementById("cent-tube-select");
      if (sel) {
        const currentVal = sel.value || state.tubes[0].id;
        Array.from(sel.options).forEach((opt) => {
          const tube = state.tubes.find((t) => t.id === opt.value);
          if (!tube) return;
          const loc = tube.slotIdx >= 0 ? ` — no rotor (Posição ${tube.slotIdx + 1})` : " — na estante";
          opt.textContent = `Tubo ${tube.id} — ${tube.volume} mL (${tube.mass} g)${loc}`;
        });
        sel.value = state.selectedTubeId || currentVal;
      }

      document.querySelectorAll(".sim-slot-btn").forEach((btn) => {
        const idx = Number(btn.dataset.slot);
        const occupant = state.tubes.find((t) => t.slotIdx === idx);
        btn.classList.toggle("is-occupied", Boolean(occupant));
        btn.setAttribute("aria-pressed", occupant ? "true" : "false");
        if (occupant) {
          btn.textContent = `Pos. ${idx + 1} (${occupant.id})`;
          btn.setAttribute(
            "aria-label",
            `Posição ${idx + 1}: ocupada pelo Tubo ${occupant.id} de ${occupant.volume} mL (${occupant.mass} g). Pressione para remover.`
          );
        } else {
          btn.textContent = `Posição ${idx + 1}`;
          btn.setAttribute(
            "aria-label",
            `Posição ${idx + 1}: vazia. Pressione para encaixar o tubo selecionado.`
          );
        }
      });
    }

    function renderControls() {
      controlsEl.innerHTML = `
        <div class="control-group">
          <p style="margin:0 0 8px;font-size:0.83rem;color:#334155;">
            Escolha <strong>2 tubos de mesmo volume</strong> (par de 4 mL ou par de 9 mL) e coloque-os em <strong>posições opostas</strong> (1–4, 2–5 ou 3–6).
          </p>
          <button id="cent-start-btn" class="sim-btn-primary sim-btn-primary--green" type="button">
            ▶️ Ligar Centrífuga (3.500 RPM)
          </button>
        </div>
        <div class="control-group">
          <button id="cent-clear-btn" class="sim-btn-secondary" type="button">
            ↩️ Devolver Tubos à Estante
          </button>
        </div>
        <div class="sim-a11y-box">
          <p class="sim-a11y-title">⌨️ Controle por Teclado (Estante e Rotor)</p>
          <label class="control-label" for="cent-tube-select"><span>Tubo Falcon Selecionado</span></label>
          <select id="cent-tube-select" class="sim-select" aria-label="Escolher tubo Falcon">
            ${state.tubes
              .map(
                (t) =>
                  `<option value="${t.id}">Tubo ${t.id} — ${t.volume} mL (${t.mass} g) — na estante</option>`
              )
              .join("")}
          </select>
          <div class="sim-slot-grid" role="group" aria-label="Posições 1 a 6 do rotor da centrífuga">
            ${[0, 1, 2, 3, 4, 5]
              .map((i) => `<button class="sim-slot-btn" type="button" data-slot="${i}">Posição ${i + 1}</button>`)
              .join("")}
          </div>
        </div>
      `;

      const tubeSelect = document.getElementById("cent-tube-select");
      tubeSelect.onchange = () => {
        state.selectedTubeId = tubeSelect.value;
      };

      document.querySelectorAll(".sim-slot-btn").forEach((btn) => {
        btn.onclick = () => {
          if (state.spinning) return;
          const slotIdx = Number(btn.dataset.slot);
          const occupant = state.tubes.find((t) => t.slotIdx === slotIdx);
          if (occupant) {
            sfx()?.glassClink();
            occupant.slotIdx = -1;
            occupant.x = rackSlots[occupant.rackIdx].x;
            occupant.y = rackSlots[occupant.rackIdx].y;
            state.selectedTubeId = occupant.id;
            setFeedback(
              "info",
              `Tubo ${occupant.id} removido da Posição ${slotIdx + 1}`,
              `O Tubo ${occupant.id} (${occupant.volume} mL) voltou para a estante.`
            );
            syncAccessibleControls();
            return;
          }

          const chosenId = tubeSelect.value || state.tubes[0].id;
          const tube = state.tubes.find((t) => t.id === chosenId);
          if (!tube) return;
          sfx()?.glassClink();
          tube.slotIdx = slotIdx;
          state.selectedTubeId = null;

          // Seleciona automaticamente o próximo tubo livre na estante para agilizar o pareamento
          const nextFree = state.tubes.find((t) => t.slotIdx < 0);
          if (nextFree) {
            tubeSelect.value = nextFree.id;
            state.selectedTubeId = nextFree.id;
          }

          setFeedback(
            "info",
            `Tubo ${tube.id} (${tube.volume} mL) na Posição ${slotIdx + 1}`,
            "Coloque outro tubo de mesmo volume na posição oposta (1–4, 2–5 ou 3–6) e ligue a centrífuga."
          );
          syncAccessibleControls();
        };
      });

      document.getElementById("cent-start-btn").onclick = () => {
        if (state.spinning) return;
        const res = checkBalance();
        if (!res.ok) {
          state.shakeTimer = 1.4;
          state.imbalanceVec = res.vec || { x: 0, y: 0 };
          sfx()?.centrifugeRattle();
          setFeedback("danger", "⚠️ Rotor Desbalanceado! Centrífuga Travada!", res.reason, res.errorKey);
          return;
        }
        state.spinning = true;
        state.spinTimer = 0;
        state.imbalanceVec = { x: 0, y: 0 };
        setFeedback(
          "info",
          "Centrifugando em Alta Rotação...",
          "Rotor perfeitamente equilibrado! A força centrífuga está empurrando as hemácias densas para o fundo dos tubos."
        );
      };

      document.getElementById("cent-clear-btn").onclick = () => {
        if (state.spinning) return;
        sfx()?.glassClink();
        state.tubes.forEach((t) => {
          t.slotIdx = -1;
          t.x = rackSlots[t.rackIdx].x;
          t.y = rackSlots[t.rackIdx].y;
        });
        state.selectedTubeId = null;
        state.imbalanceVec = { x: 0, y: 0 };
        syncAccessibleControls();
        setFeedback(
          "info",
          "Tubos devolvidos à estante",
          "Selecione dois tubos de mesmo volume para posicionar em lados opostos do rotor."
        );
      };

      syncAccessibleControls();
    }

    function init() {
      renderControls();
      setFeedback(
        "info",
        "Regra de Ouro: Mesmo Peso em Lados Opostos",
        "Arraste (ou clique no tubo e depois no número do rotor) para posicionar 2 frascos de mesmo volume em lados opostos.",
        "sim_centrifugacao_inicio"
      );
      setStats([
        { label: "Rotação Atual", value: "0 RPM" },
        { label: "Balanceamento", value: "Aguardando tubos" }
      ]);
    }

    function step(dt) {
      if (state.shakeTimer > 0) {
        state.shakeTimer = Math.max(0, state.shakeTimer - dt);
      }

      if (state.spinning) {
        state.spinTimer += dt;
        const progress = Math.min(1, state.spinTimer / 3.2);
        state.rpm = Math.round(Math.sin(progress * Math.PI) * 3500 + (progress < 0.8 ? 1200 : 0));
        state.rotorAngle += dt * (4 + progress * 16);

        if (state.spinTimer >= 3.2) {
          state.spinning = false;
          state.rpm = 0;
          state.rotorAngle = 0;
          state.tubes.forEach((t) => {
            if (t.slotIdx >= 0) t.separated = true;
          });
          setFeedback(
            "success",
            "Centrifugação Concluída com Segurança!",
            "Veja os tubos na bancada/rotor: o plasma sanguíneo (amarelo, menos denso) ficou em cima e as hemácias (vermelhas, mais densas) foram para o fundo!",
            "sim_centrifugacao_sucesso"
          );
        }
      }
      sfx()?.setCentrifugeMotor(state.spinning, state.rpm);

      const bal = checkBalance();
      const placedCount = state.tubes.filter((t) => t.slotIdx >= 0).length;
      setStats([
        { label: "Rotação Atual", value: `${state.rpm} RPM` },
        {
          label: "Balanceamento",
          value: placedCount === 0 ? "Vazio" : bal.ok ? "✓ Equilíbrio OK" : "⚠️ Desbalanceado"
        }
      ]);
    }

    function drawTubeVisual(x, y, tube, isTopDown) {
      if (isTopDown) {
        ctx.save();
        // Sombra dentro da caçamba
        ctx.fillStyle = "rgba(15, 23, 42, 0.25)";
        ctx.beginPath();
        ctx.arc(x + 1.5, y + 2, 22, 0, Math.PI * 2);
        ctx.fill();

        // Tampa azul royal com anel externo em relevo
        const capGrad = ctx.createRadialGradient(x - 6, y - 6, 2, x, y, 22);
        capGrad.addColorStop(0, "#60a5fa");
        capGrad.addColorStop(0.55, "#2563eb");
        capGrad.addColorStop(1, "#1e3a8a");
        ctx.beginPath();
        ctx.arc(x, y, 22, 0, Math.PI * 2);
        ctx.fillStyle = capGrad;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#172554";
        ctx.stroke();

        // Janela central mostrando a amostra (vermelha ou plasma amarelo)
        ctx.beginPath();
        ctx.arc(x, y, 14, 0, Math.PI * 2);
        ctx.fillStyle = tube.separated ? "#facc15" : "#dc2626";
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = "rgba(255,255,255,0.65)";
        ctx.stroke();

        ctx.fillStyle = tube.separated ? "#0f172a" : "#ffffff";
        ctx.font = "bold 10.5px Segoe UI";
        ctx.textAlign = "center";
        ctx.fillText(`${tube.volume}mL`, x, y + 3.5);
        ctx.restore();
        return;
      }

      // Vista lateral detalhada do Tubo Falcon na estante
      ctx.save();
      ctx.translate(x, y);
      if (state.selectedTubeId === tube.id) {
        ctx.fillStyle = "rgba(22, 163, 74, 0.08)";
        ctx.strokeStyle = "#15803d";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(-22, -62, 44, 134, 8);
        ctx.fill();
        ctx.stroke();
      }

      // Corpo cônico de polipropileno translúcido
      const tubeGlass = ctx.createLinearGradient(-13, 0, 13, 0);
      tubeGlass.addColorStop(0, "rgba(226, 232, 240, 0.85)");
      tubeGlass.addColorStop(0.35, "rgba(255, 255, 255, 0.94)");
      tubeGlass.addColorStop(1, "rgba(203, 213, 225, 0.82)");
      ctx.fillStyle = tubeGlass;
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-13, -42);
      ctx.lineTo(13, -42);
      ctx.lineTo(13, 35);
      ctx.lineTo(2, 61);
      ctx.quadraticCurveTo(0, 64, -2, 61);
      ctx.lineTo(-13, 35);
      ctx.closePath();
      ctx.fill();

      // Sangue total ou 3 fases separadas (Plasma + Buffy Coat + Hemácias)
      ctx.save();
      ctx.clip();
      const fillTop = tube.volume === 9 ? -22 : 12;
      if (tube.separated) {
        const plasmaGrad = ctx.createLinearGradient(0, fillTop, 0, 31);
        plasmaGrad.addColorStop(0, "#fef08a");
        plasmaGrad.addColorStop(1, "#eab308");
        ctx.fillStyle = plasmaGrad;
        ctx.fillRect(-15, fillTop, 30, 31 - fillTop);

        // Camada leucocitária (buffy coat) branca/creme
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(-15, 31, 30, 2.8);

        // Hemácias sedimentadas no cone inferior
        const rbcGrad = ctx.createLinearGradient(0, 33.8, 0, 64);
        rbcGrad.addColorStop(0, "#b91c1c");
        rbcGrad.addColorStop(1, "#7f1d1d");
        ctx.fillStyle = rbcGrad;
        ctx.fillRect(-15, 33.8, 30, 32);
        drawLiquidMeniscus(0, fillTop, 12, "rgba(254, 249, 195, 0.85)");
      } else {
        const bloodGrad = ctx.createLinearGradient(0, fillTop, 0, 64);
        bloodGrad.addColorStop(0, "#ef4444");
        bloodGrad.addColorStop(1, "#991b1b");
        ctx.fillStyle = bloodGrad;
        ctx.fillRect(-15, fillTop, 30, 82);
        drawLiquidMeniscus(0, fillTop, 12, "rgba(252, 165, 165, 0.6)");
      }
      ctx.restore();
      ctx.stroke();

      // Brilho especular vertical + graduações (2, 4, 6, 8, 10 mL)
      drawGlassHighlight(-10, -38, 4.5, 68, 2);
      ctx.strokeStyle = "rgba(30, 41, 59, 0.45)";
      ctx.lineWidth = 1;
      for (let gy = -24; gy <= 28; gy += 13) {
        ctx.beginPath();
        ctx.moveTo(5, gy);
        ctx.lineTo(12, gy);
        ctx.stroke();
      }

      // Tampa azul royal com frisos de rosca
      const screwCap = ctx.createLinearGradient(-15, 0, 15, 0);
      screwCap.addColorStop(0, "#1d4ed8");
      screwCap.addColorStop(0.4, "#60a5fa");
      screwCap.addColorStop(1, "#1e3a8a");
      ctx.fillStyle = screwCap;
      ctx.strokeStyle = "#172554";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-15, -55, 30, 15, [4, 4, 1, 1]);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
      ctx.lineWidth = 1;
      for (let fx = -10; fx <= 10; fx += 5) {
        ctx.beginPath();
        ctx.moveTo(fx, -53);
        ctx.lineTo(fx, -42);
        ctx.stroke();
      }

      // Etiqueta de volume
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 12px Segoe UI";
      ctx.textAlign = "center";
      ctx.fillText(`${tube.volume} mL`, 0, 84);
      ctx.fillStyle = "#475569";
      ctx.font = "11px Segoe UI";
      ctx.fillText(`(${tube.mass} g)`, 0, 99);
      ctx.restore();
    }

    function draw() {
      drawWorkbenchBg();

      // Estante 3D de tubos à esquerda
      drawBenchShadow(146, 306, 114, 10, 0.16);
      ctx.save();
      // Colunas laterais metálicas da estante
      ctx.fillStyle = "#64748b";
      ctx.fillRect(42, 198, 8, 92);
      ctx.fillRect(242, 198, 8, 92);

      // Plataforma superior com furos elípticos
      const rackTop = ctx.createLinearGradient(34, 196, 34, 212);
      rackTop.addColorStop(0, "#f1f5f9");
      rackTop.addColorStop(1, "#cbd5e1");
      ctx.fillStyle = rackTop;
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(34, 196, 224, 15, 4);
      ctx.fill();
      ctx.stroke();
      rackSlots.forEach((sl) => {
        ctx.fillStyle = "#334155";
        ctx.beginPath();
        ctx.ellipse(sl.x, 202, 15, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      // Plataforma inferior
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath();
      ctx.roundRect(34, 256, 224, 14, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(34, 286, 224, 10);
      ctx.strokeRect(34, 286, 224, 10);

      ctx.fillStyle = "#1a3673";
      ctx.font = "bold 13px Segoe UI";
      ctx.textAlign = "center";
      ctx.fillText("Estante com 4 Frascos Falcon (Sangue)", 146, 110);
      ctx.restore();

      // Rotor e carcaça da Centrífuga de Bancada
      const shakeX = state.shakeTimer > 0 ? Math.sin(state.shakeTimer * 55) * 7 : 0;
      const shakeY = state.shakeTimer > 0 ? Math.cos(state.shakeTimer * 48) * 5 : 0;
      const bal = checkBalance();

      ctx.save();
      ctx.translate(shakeX, shakeY);
      drawBenchShadow(rotorCenter.x, 394, 155, 10, 0.25);

      // Carcaça externa arredondada da centrífuga
      const bodyGrad = ctx.createLinearGradient(rotorCenter.x - 165, 58, rotorCenter.x + 165, 392);
      bodyGrad.addColorStop(0, "#f8fafc");
      bodyGrad.addColorStop(0.55, "#e2e8f0");
      bodyGrad.addColorStop(1, "#94a3b8");
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = "#1e3a8a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(rotorCenter.x - 166, 60, 332, 330, 34);
      ctx.fill();
      ctx.stroke();

      // Visor LED frontal de RPM no topo esquerdo da carcaça
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.roundRect(rotorCenter.x - 150, 72, 86, 26, 6);
      ctx.fill();
      ctx.fillStyle = state.spinning ? "#4ade80" : bal.ok ? "#38bdf8" : "#fbbf24";
      ctx.font = "bold 11.5px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${state.rpm} RPM`, rotorCenter.x - 107, 89);

      // Cuba interna metálica escura escovada
      const bowlGrad = ctx.createRadialGradient(
        rotorCenter.x - 24,
        rotorCenter.y - 24,
        20,
        rotorCenter.x,
        rotorCenter.y,
        rotorCenter.r + 10
      );
      bowlGrad.addColorStop(0, "#f1f5f9");
      bowlGrad.addColorStop(0.75, "#cbd5e1");
      bowlGrad.addColorStop(1, "#64748b");
      ctx.fillStyle = bowlGrad;
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(rotorCenter.x, rotorCenter.y, rotorCenter.r + 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Disco do rotor interno
      const rotorGrad = ctx.createRadialGradient(
        rotorCenter.x,
        rotorCenter.y,
        12,
        rotorCenter.x,
        rotorCenter.y,
        rotorCenter.r - 4
      );
      rotorGrad.addColorStop(0, "#e2e8f0");
      rotorGrad.addColorStop(0.7, "#f8fafc");
      rotorGrad.addColorStop(1, "#94a3b8");
      ctx.fillStyle = rotorGrad;
      ctx.beginPath();
      ctx.arc(rotorCenter.x, rotorCenter.y, rotorCenter.r - 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Linhas guia diametrais (verdes quando equilibrado!)
      ctx.strokeStyle = bal.ok ? "rgba(22, 163, 74, 0.35)" : "rgba(26, 54, 115, 0.16)";
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = bal.ok ? 2 : 1.5;
      for (let i = 0; i < 3; i++) {
        const a = getRotorSlotCoords(i);
        const b = getRotorSlotCoords(i + 3);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Arcos de velocidade (motion blur) quando centrifugando
      if (state.spinning) {
        ctx.save();
        ctx.strokeStyle = "rgba(56, 189, 248, 0.32)";
        ctx.lineWidth = 10;
        ctx.lineCap = "round";
        for (let k = 0; k < 3; k++) {
          const sa = state.rotorAngle + (k * Math.PI * 2) / 3;
          ctx.beginPath();
          ctx.arc(rotorCenter.x, rotorCenter.y, rotorCenter.r * 0.64, sa, sa + 1.1);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 6 caçambas numeradas (1 a 6) com profundidade 3D
      for (let i = 0; i < 6; i++) {
        const pos = getRotorSlotCoords(i);
        const bGrad = ctx.createRadialGradient(pos.x + 3, pos.y + 3, 2, pos.x, pos.y, 24);
        bGrad.addColorStop(0, "#e2e8f0");
        bGrad.addColorStop(0.75, "#ffffff");
        bGrad.addColorStop(1, "#94a3b8");
        ctx.fillStyle = bGrad;
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#1a3673";
        ctx.font = "bold 14px Segoe UI";
        ctx.textAlign = "center";
        ctx.fillText(String(i + 1), pos.x, pos.y + 5);
      }

      // Eixo central cromado com porca sextavada
      const hubGrad = ctx.createRadialGradient(
        rotorCenter.x - 5,
        rotorCenter.y - 5,
        2,
        rotorCenter.x,
        rotorCenter.y,
        22
      );
      hubGrad.addColorStop(0, "#93c5fd");
      hubGrad.addColorStop(0.45, "#1e3a8a");
      hubGrad.addColorStop(1, "#0f172a");
      ctx.fillStyle = hubGrad;
      ctx.beginPath();
      ctx.arc(rotorCenter.x, rotorCenter.y, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath();
      ctx.arc(rotorCenter.x, rotorCenter.y, 7, 0, Math.PI * 2);
      ctx.fill();

      // Desenhar tubos no rotor
      state.tubes.forEach((t) => {
        if (t.slotIdx >= 0 && state.draggingTube !== t) {
          const pos = getRotorSlotCoords(t.slotIdx);
          drawTubeVisual(pos.x, pos.y, t, true);
        }
      });

      // Seta vermelha de força de desbalanceamento se houver erro
      if (state.shakeTimer > 0 && Math.hypot(state.imbalanceVec.x, state.imbalanceVec.y) > 0.1) {
        const len = Math.min(90, Math.hypot(state.imbalanceVec.x, state.imbalanceVec.y) * 3.5);
        const ang = Math.atan2(state.imbalanceVec.y, state.imbalanceVec.x);
        ctx.strokeStyle = "#dc2626";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(rotorCenter.x, rotorCenter.y);
        ctx.lineTo(rotorCenter.x + Math.cos(ang) * len, rotorCenter.y + Math.sin(ang) * len);
        ctx.stroke();
      }

      ctx.restore();

      // Desenhar tubos na estante (ou sendo arrastados)
      state.tubes.forEach((t) => {
        if (t.slotIdx < 0 || state.draggingTube === t) {
          drawTubeVisual(t.x, t.y, t, false);
        }
      });

      ctx.fillStyle = "#1a3673";
      ctx.font = "bold 13px Segoe UI";
      ctx.textAlign = "center";
      ctx.fillText("Centrífuga de Bancada (Vista Superior do Rotor)", rotorCenter.x, 422);
    }

    return {
      init,
      step,
      draw,
      onDown(pt) {
        if (state.spinning) return;
        // Verificar clique em tubo no rotor (para devolver ou selecionar)
        for (const t of state.tubes) {
          if (t.slotIdx >= 0) {
            const pos = getRotorSlotCoords(t.slotIdx);
            if (Math.hypot(pt.x - pos.x, pt.y - pos.y) < 26) {
              sfx()?.glassClink();
              t.slotIdx = -1;
              t.x = rackSlots[t.rackIdx].x;
              t.y = rackSlots[t.rackIdx].y;
              state.selectedTubeId = null;
              syncAccessibleControls();
              return;
            }
          }
        }

        // Verificar clique em tubo na estante
        for (const t of state.tubes) {
          if (t.slotIdx < 0 && Math.abs(pt.x - t.x) < 24 && Math.abs(pt.y - t.y) < 62) {
            state.draggingTube = t;
            state.selectedTubeId = t.id;
            syncAccessibleControls();
            return;
          }
        }

        // Se tinha tubo selecionado, clicar numa posição do rotor encaixa ele lá!
        if (state.selectedTubeId) {
          const sel = state.tubes.find((t) => t.id === state.selectedTubeId);
          for (let i = 0; i < 6; i++) {
            const pos = getRotorSlotCoords(i);
            const occupied = state.tubes.some((t) => t.slotIdx === i);
            if (!occupied && Math.hypot(pt.x - pos.x, pt.y - pos.y) < 30 && sel) {
              sfx()?.glassClink();
              sel.slotIdx = i;
              state.selectedTubeId = null;
              syncAccessibleControls();
              return;
            }
          }
        }
      },
      onMove(pt) {
        if (!state.draggingTube) return;
        state.draggingTube.x = Math.max(30, Math.min(LOGICAL_W - 30, pt.x));
        state.draggingTube.y = Math.max(40, Math.min(390, pt.y));
      },
      onUp(pt) {
        const t = state.draggingTube;
        if (!t) return;
        state.draggingTube = null;

        let placedSlot = -1;
        for (let i = 0; i < 6; i++) {
          const pos = getRotorSlotCoords(i);
          const occupied = state.tubes.some((other) => other !== t && other.slotIdx === i);
          if (!occupied && Math.hypot(pt.x - pos.x, pt.y - pos.y) < 40) {
            placedSlot = i;
            break;
          }
        }

        if (placedSlot >= 0) {
          sfx()?.glassClink();
          t.slotIdx = placedSlot;
          state.selectedTubeId = null;
        } else {
          t.x = rackSlots[t.rackIdx].x;
          t.y = rackSlots[t.rackIdx].y;
        }
        syncAccessibleControls();
      }
    };
  }

  // =========================================================================
  // 5. DECANTAÇÃO (FUNIL DE BROMO: ÁGUA + ÓLEO)
  // =========================================================================
  function createDecantacaoSim() {
    const state = {
      valveOpen: false,
      waterRemain: 1.0,
      oilRemain: 1.0,
      beakerWater: 0,
      beakerOil: 0,
      settled: 1.0,
      drops: []
    };

    function renderControls() {
      controlsEl.innerHTML = `
        <div class="control-group">
          <button id="dec-shake-btn" class="sim-btn-secondary" type="button">🔄 Agitar Água e Óleo</button>
        </div>
        <div class="control-group">
          <button id="dec-valve-btn" class="sim-btn-primary" type="button">🚰 Abrir Torneira do Funil</button>
        </div>
        <p style="margin:6px 0 0;font-size:0.82rem;color:#475569;">
          Abra a torneira para escoar a água (camada inferior) e <strong>feche exatamente</strong> antes do óleo descer!
        </p>
      `;

      document.getElementById("dec-shake-btn").onclick = () => {
        sfx()?.granuleShake(0.85);
        state.settled = 0;
        state.valveOpen = false;
        updateValveBtn();
      };

      document.getElementById("dec-valve-btn").onclick = () => {
        if (state.settled < 0.85) {
          setFeedback("warn", "Aguarde a decantação!", "As duas fases ainda estão se separando por diferença de densidade.");
          return;
        }
        sfx()?.glassClink();
        state.valveOpen = !state.valveOpen;
        updateValveBtn();
      };
    }

    function updateValveBtn() {
      const btn = document.getElementById("dec-valve-btn");
      if (!btn) return;
      btn.textContent = state.valveOpen ? "🛑 Fechar Torneira do Funil" : "🚰 Abrir Torneira do Funil";
      btn.style.background = state.valveOpen ? "#dc2626" : "";
    }

    function init() {
      renderControls();
      setFeedback(
        "info",
        "Separe Água e Óleo por Densidade",
        "A água é mais densa (1,0 g/cm³) e fica embaixo; o óleo é menos denso (0,9 g/cm³) e fica em cima. Abra a torneira!",
        "sim_decantacao_inicio"
      );
      setStats([
        { label: "Água Coletada", value: "0%" },
        { label: "Contaminação por Óleo", value: "0%" }
      ]);
    }

    function step(dt) {
      if (state.settled < 1) {
        state.settled = Math.min(1, state.settled + dt * 0.45);
      }

      if (state.valveOpen) {
        if (state.waterRemain > 0) {
          const flow = Math.min(state.waterRemain, dt * 0.28);
          state.waterRemain -= flow;
          state.beakerWater += flow;
          if (Math.random() < dt * 8) state.drops.push({ y: 266, color: "#0284c7" });
        } else if (state.oilRemain > 0) {
          const flow = Math.min(state.oilRemain, dt * 0.24);
          state.oilRemain -= flow;
          state.beakerOil += flow;
          if (Math.random() < dt * 7) state.drops.push({ y: 266, color: "#eab308" });
        }
      }

      sfx()?.setPouring(Boolean(state.valveOpen && (state.waterRemain > 0 || state.oilRemain > 0)), 0.75);

      state.drops.forEach((d) => (d.y += dt * 190));
      const prevDecDrops = state.drops.length;
      state.drops = state.drops.filter((d) => d.y < 370);
      if (state.drops.length < prevDecDrops) {
        sfx()?.waterDrop();
      }

      if (state.beakerOil > 0.04) {
        setFeedback(
          "danger",
          "⚠️ Óleo caiu no béquer!",
          "Você deixou a torneira aberta depois que toda a água escoou. Reinicie para tentar fechar no ponto exato!",
          "sim_decantacao_erro_oleo"
        );
      } else if (state.waterRemain <= 0.02 && !state.valveOpen) {
        setFeedback(
          "success",
          "Decantação Perfeita!",
          "Você escoou toda a água para o béquer e manteve 100% do óleo isolado dentro do funil de bromo!",
          "sim_decantacao_sucesso"
        );
      } else if (state.waterRemain <= 0.15 && state.valveOpen) {
        setFeedback(
          "warn",
          "Atenção! Feche a torneira agora!",
          "A interface água/óleo está quase no registro!"
        );
      }

      setStats([
        { label: "Água no Béquer", value: `${Math.round(state.beakerWater * 100)}%` },
        { label: "Óleo no Béquer", value: `${Math.round(state.beakerOil * 100)}%` }
      ]);
    }

    function draw() {
      drawWorkbenchBg();
      const cx = 360;

      // Suporte universal cromado com argola
      drawMetallicStand(230, 96, 72, [{ y: 145, toX: 318 }]);
      ctx.save();
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.ellipse(cx, 145, 58, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Sombra sob o béquer na bancada
      drawBenchShadow(cx, 394, 58, 7, 0.25);

      // Funil de Bromo piriforme (vidro borossilicato)
      ctx.save();
      const funnelGlass = ctx.createLinearGradient(cx - 64, 0, cx + 64, 0);
      funnelGlass.addColorStop(0, "rgba(219, 234, 254, 0.85)");
      funnelGlass.addColorStop(0.32, "rgba(255, 255, 255, 0.94)");
      funnelGlass.addColorStop(1, "rgba(186, 210, 238, 0.84)");
      ctx.fillStyle = funnelGlass;
      ctx.strokeStyle = "#1e3a8a";
      ctx.lineWidth = 2.6;

      ctx.beginPath();
      ctx.moveTo(cx - 18, 72);
      ctx.lineTo(cx + 18, 72);
      ctx.lineTo(cx + 22, 86);
      ctx.bezierCurveTo(cx + 68, 102, cx + 64, 162, cx + 12, 232);
      ctx.lineTo(cx + 11, 272);
      ctx.lineTo(cx - 11, 272);
      ctx.lineTo(cx - 12, 232);
      ctx.bezierCurveTo(cx - 64, 162, cx - 68, 102, cx - 22, 86);
      ctx.closePath();
      ctx.fill();

      // Conteúdo interno (água embaixo, óleo em cima ou emulsão turva)
      ctx.save();
      ctx.clip();
      const totalH = (state.waterRemain + state.oilRemain) * 68;
      const baseLine = 232;
      const waterH = state.waterRemain * 68;
      const oilH = state.oilRemain * 68;

      if (state.settled < 0.85) {
        const emulGrad = ctx.createLinearGradient(0, baseLine - totalH, 0, baseLine);
        emulGrad.addColorStop(0, "#bef264");
        emulGrad.addColorStop(1, "#65a30d");
        ctx.fillStyle = emulGrad;
        ctx.fillRect(cx - 66, baseLine - totalH, 132, totalH + 6);
        // Microgotículas agitadas
        ctx.fillStyle = "rgba(254, 240, 138, 0.7)";
        for (let k = 0; k < 14; k++) {
          const gx = cx - 34 + ((k * 19) % 68);
          const gy = baseLine - 20 - ((k * 23) % Math.max(20, totalH - 25));
          ctx.beginPath();
          ctx.arc(gx, gy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        if (waterH > 0.5) {
          const wGrad = ctx.createLinearGradient(0, baseLine - waterH, 0, baseLine);
          wGrad.addColorStop(0, "rgba(56, 189, 248, 0.72)");
          wGrad.addColorStop(1, "rgba(2, 132, 199, 0.9)");
          ctx.fillStyle = wGrad;
          ctx.fillRect(cx - 66, baseLine - waterH, 132, waterH + 6);
          drawLiquidMeniscus(cx, baseLine - waterH, 54, "rgba(224, 242, 254, 0.85)");
        }
        if (oilH > 0.5) {
          const oGrad = ctx.createLinearGradient(0, baseLine - waterH - oilH, 0, baseLine - waterH);
          oGrad.addColorStop(0, "rgba(253, 224, 71, 0.86)");
          oGrad.addColorStop(1, "rgba(234, 179, 8, 0.92)");
          ctx.fillStyle = oGrad;
          ctx.fillRect(cx - 66, baseLine - waterH - oilH, 132, oilH);
          drawLiquidMeniscus(cx, baseLine - waterH - oilH, 52, "rgba(254, 249, 195, 0.85)");
        }
      }
      ctx.restore();
      ctx.stroke();

      // Tampa esmerilhada no topo do funil de bromo
      ctx.fillStyle = "#e2e8f0";
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx - 16, 54);
      ctx.lineTo(cx + 16, 54);
      ctx.lineTo(cx + 13, 72);
      ctx.lineTo(cx - 13, 72);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Reflexo curvo especular no funil
      drawGlassHighlight(cx - 42, 102, 10, 82, 5);
      ctx.restore();

      // Torneira de PTFE + Borboleta rotativa (horizontal = fechada, vertical = aberta)
      ctx.save();
      ctx.translate(cx, 249);
      ctx.fillStyle = "#f8fafc";
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-16, -6, 32, 12, 3);
      ctx.fill();
      ctx.stroke();

      // Chave da torneira (rotaciona 90 graus)
      ctx.save();
      if (state.valveOpen) ctx.rotate(Math.PI / 2);
      ctx.fillStyle = state.valveOpen ? "#16a34a" : "#dc2626";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-24, -5, 48, 10, 4);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.restore();

      // Gotas brilhantes
      state.drops.forEach((d) => {
        drawDropGlossy(cx, d.y, 4.5, d.color);
      });

      // Béquer inferior graduado
      ctx.save();
      const colB = ctx.createLinearGradient(cx - 52, 0, cx + 52, 0);
      colB.addColorStop(0, "rgba(219, 234, 254, 0.82)");
      colB.addColorStop(0.35, "rgba(255, 255, 255, 0.92)");
      colB.addColorStop(1, "rgba(186, 210, 238, 0.8)");
      ctx.fillStyle = colB;
      ctx.strokeStyle = "#1e3a8a";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 52, 302, 104, 90, [4, 4, 10, 10]);
      ctx.fill();

      ctx.save();
      ctx.clip();
      const bw = state.beakerWater * 52;
      const bo = state.beakerOil * 36;
      if (bw > 0.5) {
        ctx.fillStyle = "rgba(56, 189, 248, 0.82)";
        ctx.fillRect(cx - 52, 392 - bw, 104, bw);
        drawLiquidMeniscus(cx, 392 - bw, 50, "rgba(224, 242, 254, 0.82)");
      }
      if (bo > 0.5) {
        ctx.fillStyle = "rgba(250, 204, 21, 0.88)";
        ctx.fillRect(cx - 52, 392 - bw - bo, 104, bo);
        drawLiquidMeniscus(cx, 392 - bw - bo, 50, "rgba(254, 249, 195, 0.82)");
      }
      ctx.restore();
      ctx.stroke();
      drawGlassHighlight(cx - 44, 312, 10, 70, 4);
      drawVolumeTicks(cx + 50, 386, 72, 3, true);
      ctx.restore();

      ctx.fillStyle = "#1e293b";
      ctx.font = "bold 13px Segoe UI";
      ctx.textAlign = "left";
      ctx.fillText("Óleo (menos denso)", cx + 78, 128);
      ctx.fillText("Água (mais densa)", cx + 78, 186);
      ctx.fillText("Registro / Torneira (Clique)", cx + 38, 253);
    }

    return {
      init,
      step,
      draw,
      onDown(pt) {
        if (Math.abs(pt.x - 360) < 35 && Math.abs(pt.y - 249) < 22) {
          if (state.settled >= 0.85) {
            sfx()?.glassClink();
            state.valveOpen = !state.valveOpen;
            updateValveBtn();
          }
        }
      }
    };
  }

  // =========================================================================
  // 6. EVAPORAÇÃO (SALMOURA -> CRISTAIS DE SAL)
  // =========================================================================
  function createEvaporacaoSim() {
    const state = {
      heat: 0,
      wind: 0,
      evaporated: 0,
      steam: [],
      lastCrystals: 0,
      windPhase: 0,
      done: false
    };

    function getEvapSpeed() {
      const hNorm = state.heat / 100;
      const wNorm = state.wind / 100;
      return 0.0045 + Math.pow(hNorm, 1.35) * 0.11 + wNorm * 0.055 + hNorm * wNorm * 0.045;
    }

    function renderControls() {
      controlsEl.innerHTML = `
        <div class="control-group">
          <div class="control-label">
            <span>Calor / Radiação Solar</span>
            <strong id="evap-heat-val">${state.heat}%</strong>
          </div>
          <input id="evap-heat" class="sim-range" type="range" min="0" max="100" value="${state.heat}" />
        </div>
        <div class="control-group">
          <div class="control-label">
            <span>Ventilação sobre a Superfície</span>
            <strong id="evap-wind-val">${state.wind}%</strong>
          </div>
          <input id="evap-wind" class="sim-range" type="range" min="0" max="100" value="${state.wind}" />
        </div>
      `;
      document.getElementById("evap-heat").oninput = (e) => {
        sfx()?.click();
        state.heat = Number(e.target.value);
        document.getElementById("evap-heat-val").textContent = `${state.heat}%`;
      };
      document.getElementById("evap-wind").oninput = (e) => {
        sfx()?.click();
        state.wind = Number(e.target.value);
        document.getElementById("evap-wind-val").textContent = `${state.wind}%`;
      };
    }

    function init() {
      renderControls();
      setFeedback(
        "info",
        "Acelere a Evaporação da Salmoura",
        "Aumente o calor e a ventilação para vaporizar toda a água e cristalizar o sal marinho no fundo da cápsula.",
        "sim_evaporacao_inicio"
      );
      setStats([
        { label: "Água Evaporada", value: "0%" },
        { label: "Sal Cristalizado", value: "0%" }
      ]);
    }

    function step(dt) {
      const hNorm = state.heat / 100;
      const wNorm = state.wind / 100;
      state.windPhase += dt * (1.2 + wNorm * 4.5);

      if (state.evaporated < 1) {
        const speed = getEvapSpeed();
        state.evaporated = Math.min(1, state.evaporated + dt * speed);
        const steamRate = 0.45 + hNorm * 11 + wNorm * 4.5;
        if (Math.random() < dt * steamRate) {
          state.steam.push({
            x: 240 + Math.random() * 240,
            y: 235,
            vx: wNorm * 85,
            vy: 26 + hNorm * 42,
            life: 1
          });
          if (state.heat >= 25 || state.wind >= 40) {
            sfx()?.steamHiss(0.25 + hNorm * 0.5 + wNorm * 0.25);
          }
        }
        const curCrystals = Math.floor(state.evaporated * 45);
        if (curCrystals > state.lastCrystals) {
          state.lastCrystals = curCrystals;
          sfx()?.crystalSparkle();
        }
      } else if (!state.done) {
        state.done = true;
        setFeedback(
          "success",
          "Cristais de Sal Obtidos!",
          "Toda a água passou para o estado gasoso (evaporação) e apenas o cloreto de sódio sólido restou na cápsula.",
          "sim_evaporacao_sucesso"
        );
      }

      state.steam.forEach((s) => {
        s.y -= (s.vy || 36) * dt;
        s.x += s.vx * dt;
        s.life -= dt * 0.7;
      });
      state.steam = state.steam.filter((s) => s.life > 0);

      setStats([
        { label: "Água Evaporada", value: `${Math.round(state.evaporated * 100)}%` },
        { label: "Sal Cristalizado", value: `${Math.round(state.evaporated * 100)}%` }
      ]);
    }

    function draw() {
      drawWorkbenchBg();
      const cx = 360;
      const hNorm = state.heat / 100;
      const wNorm = state.wind / 100;
      const speed = getEvapSpeed();

      // Sol radiante estilizado com halo e raios proporcionais ao calor
      ctx.save();
      const sunR = 28 + state.heat * 0.14;
      const halo = ctx.createRadialGradient(110, 82, 8, 110, 82, sunR * 2.1);
      halo.addColorStop(0, `rgba(253, 224, 71, ${0.4 + hNorm * 0.55})`);
      halo.addColorStop(0.55, `rgba(250, 204, 21, ${0.15 + hNorm * 0.35})`);
      halo.addColorStop(1, "rgba(250, 204, 21, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(110, 82, sunR * 2.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(250, 204, 21, ${0.42 + hNorm * 0.58})`;
      ctx.beginPath();
      ctx.arc(110, 82, sunR, 0, Math.PI * 2);
      ctx.fill();

      if (state.heat > 5) {
        ctx.strokeStyle = `rgba(245, 158, 11, ${0.25 + hNorm * 0.65})`;
        ctx.lineWidth = 2.5;
        ctx.lineCap = "round";
        for (let a = 0; a < 10; a++) {
          const ang = (a * Math.PI * 2) / 10 + performance.now() * 0.0004;
          ctx.beginPath();
          ctx.moveTo(110 + Math.cos(ang) * (sunR + 5), 82 + Math.sin(ang) * (sunR + 5));
          ctx.lineTo(110 + Math.cos(ang) * (sunR + 13 + hNorm * 8), 82 + Math.sin(ang) * (sunR + 13 + hNorm * 8));
          ctx.stroke();
        }
      }
      ctx.restore();

      // Sombra na bancada + Chapa aquecedora 3D de laboratório
      drawBenchShadow(cx, 394, 165, 9, 0.28);
      ctx.save();
      const plateGrad = ctx.createLinearGradient(205, 336, 205, 394);
      plateGrad.addColorStop(0, "#475569");
      plateGrad.addColorStop(0.65, "#334155");
      plateGrad.addColorStop(1, "#1e293b");
      ctx.fillStyle = plateGrad;
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(206, 340, 308, 53, [8, 8, 5, 5]);
      ctx.fill();
      ctx.stroke();

      // Superfície cerâmica aquecedora no topo
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.roundRect(226, 326, 268, 14, [6, 6, 0, 0]);
      ctx.fill();
      if (hNorm > 0.02) {
        const heatGlow = ctx.createLinearGradient(230, 326, 230, 340);
        heatGlow.addColorStop(0, `rgba(251, 146, 60, ${hNorm * 0.92})`);
        heatGlow.addColorStop(1, `rgba(220, 38, 38, ${hNorm * 0.95})`);
        ctx.fillStyle = heatGlow;
        ctx.fillRect(232, 328, 256, 11);
      }

      // Painel frontal da chapa (seletor + LED piloto)
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.roundRect(226, 352, 94, 28, 5);
      ctx.fill();
      ctx.fillStyle = hNorm > 0.05 ? "#fb923c" : "#94a3b8";
      ctx.font = "bold 12px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText(`CALOR ${state.heat}%`, 273, 370);

      ctx.fillStyle = "#94a3b8";
      ctx.beginPath();
      ctx.arc(468, 366, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(468, 366, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = hNorm > 0.03 ? "#ef4444" : "#475569";
      ctx.beginPath();
      ctx.arc(440, 366, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Cápsula de porcelana branca esmaltada em 2.5D
      ctx.save();
      const bowlGrad = ctx.createLinearGradient(cx - 145, 225, cx + 145, 365);
      bowlGrad.addColorStop(0, "#ffffff");
      bowlGrad.addColorStop(0.65, "#f1f5f9");
      bowlGrad.addColorStop(1, "#cbd5e1");
      ctx.fillStyle = bowlGrad;
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(cx, 225, 145, 0, Math.PI, false);
      ctx.closePath();
      ctx.fill();

      // Salmoura e cristais cúbicos facetados dentro da cápsula
      ctx.save();
      ctx.clip();
      const waterH = (1 - state.evaporated) * 95;
      if (waterH > 1) {
        const bTop = 370 - waterH;
        const brineGrad = ctx.createLinearGradient(0, bTop, 0, 370);
        brineGrad.addColorStop(0, "rgba(56, 189, 248, 0.58)");
        brineGrad.addColorStop(1, "rgba(2, 132, 199, 0.82)");
        ctx.fillStyle = brineGrad;
        ctx.fillRect(cx - 150, bTop, 300, waterH + 10);
        drawLiquidMeniscus(cx, bTop, 134, "rgba(224, 242, 254, 0.8)");
      }
      const crystalCount = Math.floor(state.evaporated * 45);
      for (let i = 0; i < crystalCount; i++) {
        const sx = cx - 95 + ((i * 29) % 190);
        const sy = 342 - Math.floor(i / 10) * 8;
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 1;
        ctx.fillRect(sx, sy, 9, 9);
        ctx.strokeRect(sx, sy, 9, 9);
        // Faceta brilhante no cristal cúbico
        ctx.fillStyle = "rgba(224, 242, 254, 0.85)";
        ctx.fillRect(sx + 1, sy + 1, 4, 4);
      }
      ctx.restore();
      ctx.stroke();

      // Borda elíptica superior da cápsula de porcelana
      ctx.fillStyle = "rgba(248, 250, 252, 0.86)";
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, 225, 145, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Linhas de vento sobre a superfície
      if (state.wind > 5) {
        ctx.save();
        ctx.strokeStyle = `rgba(14, 165, 233, ${0.28 + wNorm * 0.55})`;
        ctx.lineWidth = 2.4;
        ctx.lineCap = "round";
        ctx.setLineDash([20, 12]);
        ctx.lineDashOffset = -state.windPhase * 22;
        for (let i = 0; i < 3; i++) {
          const wy = 192 + i * 16;
          ctx.beginPath();
          ctx.moveTo(185, wy);
          ctx.quadraticCurveTo(cx, wy - 9, 535, wy);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Plumas orgânicas de vapor
      state.steam.forEach((s) => {
        ctx.fillStyle = `rgba(148, 163, 184, ${s.life * 0.45})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 13 * (1.2 - s.life * 0.25), 0, Math.PI * 2);
        ctx.fill();
      });

      // Indicador didático da taxa de vaporização no canto superior direito
      const rateLabel =
        speed < 0.015
          ? "Taxa de Vaporização: Muito Lenta (Ambiente)"
          : speed < 0.07
          ? "Taxa de Vaporização: Moderada"
          : "Taxa de Vaporização: Rápida";
      ctx.fillStyle = speed < 0.015 ? "#475569" : speed < 0.07 ? "#b45309" : "#b91c1c";
      ctx.font = "bold 12px Segoe UI";
      ctx.textAlign = "right";
      ctx.fillText(rateLabel, LOGICAL_W - 24, 34);

      ctx.fillStyle = "#1a3673";
      ctx.font = "bold 14px Segoe UI";
      ctx.textAlign = "center";
      ctx.fillText("Cápsula de Porcelana com Salmoura (Água + Sal)", cx, 424);
    }

    return { init, step, draw };
  }

  // =========================================================================
  // 7. PENEIRAÇÃO (AREIA + CASCALHO COM ESCOLHA DE MALHA)
  // =========================================================================
  function createPeneiracaoSim() {
    const state = {
      mesh: "ideal", // fina | ideal | grossa
      sieveX: 360,
      dragging: false,
      dragOffX: 0,
      sandPassed: 0,
      gravelPassed: 0,
      lastX: 360
    };

    function agitate(amount) {
      sfx()?.granuleShake(Math.min(1, amount * 3.5));
      if (state.mesh === "fina") {
        setFeedback(
          "warn",
          "Malha Muito Fina (0,2 mm)!",
          "Os poros são menores até que os grãos de areia! Nada passa pela tela. Troque para a Malha Média.",
          "sim_peneiracao_erro_malha"
        );
        return;
      }
      if (state.mesh === "grossa") {
        state.sandPassed = Math.min(1, state.sandPassed + amount);
        state.gravelPassed = Math.min(1, state.gravelPassed + amount);
        setFeedback(
          "danger",
          "⚠️ Malha Muito Grossa (15 mm)!",
          "Passaram tanto a areia quanto as pedras! Não houve separação. Selecione a Malha Média (2,5 mm).",
          "sim_peneiracao_erro_malha"
        );
        return;
      }
      state.sandPassed = Math.min(1, state.sandPassed + amount);
      if (state.sandPassed >= 0.99) {
        setFeedback(
          "success",
          "Peneiração Perfeita!",
          "A malha média deixou passar toda a areia fina e reteve 100% do cascalho na parte superior!",
          "sim_peneiracao_sucesso"
        );
      } else {
        setFeedback(
          "info",
          "Peneirando Areia...",
          "Continue arrastando a peneira para os lados até toda a areia fina atravessar a malha."
        );
      }
    }

    function renderControls() {
      controlsEl.innerHTML = `
        <div class="control-group">
          <label class="control-label" for="pen-mesh"><span>Abertura da Malha</span></label>
          <select id="pen-mesh" class="sim-select">
            <option value="fina">Malha Muito Fina (0,2 mm)</option>
            <option value="ideal" selected>Malha Média Ideal (2,5 mm)</option>
            <option value="grossa">Malha Muito Grossa (15 mm)</option>
          </select>
        </div>
        <div class="control-group">
          <button id="pen-shake-btn" class="sim-btn-primary" type="button">↔️ Agitar Peneira</button>
        </div>
      `;
      const sel = document.getElementById("pen-mesh");
      sel.value = state.mesh;
      sel.onchange = () => {
        sfx()?.click();
        state.mesh = sel.value;
        state.sandPassed = 0;
        state.gravelPassed = 0;
        setFeedback("info", "Malha trocada!", "Arraste a peneira na horizontal ou clique em Agitar Peneira.");
      };
      document.getElementById("pen-shake-btn").onclick = () => {
        state.sieveX = 360 + (Math.random() - 0.5) * 35;
        agitate(0.28);
      };
    }

    function init() {
      renderControls();
      setFeedback(
        "info",
        "Separe a Areia Fina do Cascalho",
        "Escolha a malha adequada e arraste a peneira de um lado para o outro na bancada.",
        "sim_peneiracao_inicio"
      );
      setStats([
        { label: "Areia Peneirada", value: "0%" },
        { label: "Cascalho Retido", value: "100%" }
      ]);
    }

    function step() {
      setStats([
        { label: "Areia Peneirada", value: `${Math.round(state.sandPassed * 100)}%` },
        { label: "Cascalho Retido", value: `${Math.round((1 - state.gravelPassed) * 100)}%` }
      ]);
    }

    function draw() {
      drawWorkbenchBg();

      // Bandeja coletora metálica inferior sobre a bancada
      drawBenchShadow(360, 394, 192, 8, 0.24);
      ctx.save();
      const colGrad = ctx.createLinearGradient(175, 368, 545, 394);
      colGrad.addColorStop(0, "#94a3b8");
      colGrad.addColorStop(0.5, "#f1f5f9");
      colGrad.addColorStop(1, "#64748b");
      ctx.fillStyle = colGrad;
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(175, 372, 370, 22, [4, 4, 10, 10]);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Monte de areia dourada texturizada peneirada abaixo
      if (state.sandPassed > 0.02) {
        const h = state.sandPassed * 75;
        ctx.save();
        const sandGrad = ctx.createLinearGradient(360, 388 - h, 360, 388);
        sandGrad.addColorStop(0, "#fbbf24");
        sandGrad.addColorStop(0.65, "#f59e0b");
        sandGrad.addColorStop(1, "#b45309");
        ctx.fillStyle = sandGrad;
        ctx.beginPath();
        ctx.moveTo(220, 388);
        ctx.quadraticCurveTo(360, 388 - h * 1.8, 500, 388);
        ctx.closePath();
        ctx.fill();

        // Grãos pontilhados no monte de areia
        ctx.fillStyle = "rgba(254, 243, 199, 0.72)";
        const grainCount = Math.round(state.sandPassed * 38);
        for (let g = 0; g < grainCount; g++) {
          const gx = 250 + ((g * 43) % 220);
          const gy = 384 - ((g * 17) % Math.max(8, Math.round(h * 0.7)));
          ctx.fillRect(gx, gy, 2.2, 2.2);
        }
        ctx.restore();
      }
      if (state.gravelPassed > 0.05) {
        for (let i = 0; i < 8; i++) {
          drawFacetedRock(285 + i * 22, 382, 8.5, 6, i * 0.5, i);
        }
      }

      // Grãos caindo entre a peneira e a bandeja enquanto há agitação/areia
      const sx = state.sieveX;
      if (state.dragging && state.mesh !== "fina" && state.sandPassed < 0.98) {
        ctx.fillStyle = "#f59e0b";
        for (let k = 0; k < 14; k++) {
          const gx = sx - 90 + ((k * 37 + Math.round(performance.now() * 0.2)) % 180);
          const gy = 216 + ((k * 29 + Math.round(performance.now() * 0.35)) % 148);
          ctx.fillRect(gx, gy, 2.8, 2.8);
        }
      }

      // Peneira (Tamis) cilíndrica de aço inox em 2.5D
      ctx.save();
      const rimGrad = ctx.createLinearGradient(sx - 135, 165, sx + 135, 165);
      rimGrad.addColorStop(0, "#64748b");
      rimGrad.addColorStop(0.28, "#f8fafc");
      rimGrad.addColorStop(0.55, "#cbd5e1");
      rimGrad.addColorStop(0.85, "#94a3b8");
      rimGrad.addColorStop(1, "#475569");
      ctx.fillStyle = rimGrad;
      ctx.strokeStyle = "#1e3a8a";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(sx - 135, 165, 270, 42, [6, 6, 12, 12]);
      ctx.fill();
      ctx.stroke();

      // Friso central no aro da peneira
      ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sx - 132, 180);
      ctx.lineTo(sx + 132, 180);
      ctx.stroke();

      // Tela inferior com abertura proporcional (malha trançada)
      const gap = state.mesh === "fina" ? 4 : state.mesh === "ideal" ? 10 : 20;
      ctx.fillStyle = "#334155";
      ctx.fillRect(sx - 126, 200, 252, 11);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1.4;
      for (let x = sx - 124; x <= sx + 124; x += gap) {
        ctx.beginPath();
        ctx.moveTo(x, 200);
        ctx.lineTo(x, 211);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(sx - 126, 205.5);
      ctx.lineTo(sx + 126, 205.5);
      ctx.stroke();

      // Areia restante sobre a peneira
      if (state.sandPassed < 0.98) {
        const sRemainH = (1 - state.sandPassed) * 16;
        const topSandGrad = ctx.createLinearGradient(0, 165 - sRemainH, 0, 165);
        topSandGrad.addColorStop(0, "#fbbf24");
        topSandGrad.addColorStop(1, "#d97706");
        ctx.fillStyle = topSandGrad;
        ctx.beginPath();
        ctx.roundRect(sx - 115, 165 - sRemainH, 230, sRemainH, [6, 6, 0, 0]);
        ctx.fill();
      }

      // Cascalho multifacetado retido sobre a peneira
      if (state.gravelPassed < 0.9) {
        for (let i = -4; i <= 4; i++) {
          drawFacetedRock(sx + i * 24, 157, 10.5, 7.2, i * 0.7, i + 4);
        }
      }

      ctx.fillStyle = "#1a3673";
      ctx.font = "bold 13px Segoe UI";
      ctx.textAlign = "center";
      ctx.fillText("Arraste a peneira horizontalmente ↔", sx, 130);
      ctx.fillText("Bandeja Coletora (Areia Fina)", 360, 422);
      ctx.restore();
    }

    return {
      init,
      step,
      draw,
      onDown(pt) {
        if (Math.abs(pt.x - state.sieveX) < 145 && Math.abs(pt.y - 180) < 48) {
          state.dragging = true;
          state.dragOffX = pt.x - state.sieveX;
          state.lastX = state.sieveX;
        }
      },
      onMove(pt) {
        if (!state.dragging) return;
        const nx = Math.max(165, Math.min(LOGICAL_W - 165, pt.x - state.dragOffX));
        const delta = Math.abs(nx - state.lastX);
        state.sieveX = nx;
        if (delta > 16) {
          state.lastX = nx;
          agitate(0.08);
        }
      },
      onUp() {
        state.dragging = false;
      }
    };
  }

  // =========================================================================
  // 8. CATAÇÃO (FEIJÃO + PEDRINHAS COM PINÇA)
  // =========================================================================
  function createCatacaoSim() {
    const state = {
      items: [],
      removedStones: 0,
      totalStones: 9,
      pointerX: 310,
      pointerY: 165,
      pointerInside: false,
      pinchTimer: 0
    };

    function seedTray() {
      state.items = [];
      state.removedStones = 0;
      for (let i = 0; i < 24; i++) {
        state.items.push({
          kind: "bean",
          x: 115 + (i % 6) * 58 + (Math.random() - 0.5) * 20,
          y: 120 + Math.floor(i / 6) * 62 + (Math.random() - 0.5) * 18,
          angle: Math.random() * Math.PI
        });
      }
      for (let i = 0; i < state.totalStones; i++) {
        state.items.push({
          kind: "stone",
          x: 125 + Math.random() * 310,
          y: 120 + Math.random() * 220,
          angle: Math.random() * Math.PI,
          removed: false
        });
      }
    }

    function removeStone(it) {
      sfx()?.tweezersPick();
      state.pointerX = it.x;
      state.pointerY = it.y;
      state.pointerInside = true;
      state.pinchTimer = 0.28;
      it.removed = true;
      state.removedStones++;
      if (state.removedStones === state.totalStones) {
        setFeedback(
          "success",
          "Catação 100% Concluída!",
          "Todas as impurezas visíveis foram removidas manualmente com sucesso!",
          "sim_catacao_sucesso"
        );
      } else {
        setFeedback(
          "info",
          "Pedrinha removida!",
          `Restam ${state.totalStones - state.removedStones} pedrinhas na bandeja.`
        );
      }
    }

    function renderControls() {
      controlsEl.innerHTML = `
        <div class="control-group">
          <p style="margin:0 0 8px;font-size:0.85rem;color:#475569;">
            Clique diretamente com o mouse (ou toque) sobre cada <strong>pedrinha cinza</strong> na bandeja — ou use o botão abaixo via teclado — para catá-la e jogá-la no pote de descarte!
          </p>
          <button id="cat-pick-btn" class="sim-btn-primary" type="button">
            🥢 Catar Próxima Pedrinha com a Pinça
          </button>
        </div>
      `;
      document.getElementById("cat-pick-btn").onclick = () => {
        const nextStone = state.items.find((it) => it.kind === "stone" && !it.removed);
        if (!nextStone) {
          setFeedback(
            "success",
            "Catação 100% Concluída!",
            "Não há mais pedrinhas na bandeja. Todos os grãos de feijão estão limpos!",
            "sim_catacao_sucesso"
          );
          return;
        }
        removeStone(nextStone);
      };
    }

    function init() {
      seedTray();
      renderControls();
      setFeedback(
        "info",
        "Limpe os Grãos de Feijão",
        "Identifique visualmente e clique em todas as pedrinhas cinzas misturadas aos grãos marrons.",
        "sim_catacao_inicio"
      );
      setStats([
        { label: "Pedras Removidas", value: `0 / ${state.totalStones}` },
        { label: "Pureza do Feijão", value: "73%" }
      ]);
    }

    function step(dt) {
      if (state.pinchTimer > 0) {
        state.pinchTimer = Math.max(0, state.pinchTimer - dt);
      }
      const rem = state.totalStones - state.removedStones;
      const purity = Math.round((24 / (24 + rem)) * 100);
      setStats([
        { label: "Pedras Removidas", value: `${state.removedStones} / ${state.totalStones}` },
        { label: "Pureza do Feijão", value: `${purity}%` }
      ]);
    }

    function drawTweezers(tx, ty, pinchAmt) {
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(-0.48);

      // Sombra da pinça sobre a bandeja
      ctx.strokeStyle = "rgba(15, 23, 42, 0.18)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(6, 6);
      ctx.lineTo(106, -34);
      ctx.stroke();

      const gap = 8 * (1 - pinchAmt * 0.78);
      const metalGrad = ctx.createLinearGradient(0, -14, 100, 14);
      metalGrad.addColorStop(0, "#cbd5e1");
      metalGrad.addColorStop(0.5, "#f8fafc");
      metalGrad.addColorStop(1, "#64748b");

      ctx.strokeStyle = "#334155";
      ctx.fillStyle = metalGrad;
      ctx.lineWidth = 1.6;

      // Haste superior da pinça
      ctx.beginPath();
      ctx.moveTo(0, -gap * 0.5);
      ctx.quadraticCurveTo(46, -12, 98, -6);
      ctx.lineTo(98, -2);
      ctx.quadraticCurveTo(46, -6, 0, -gap * 0.35 + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Haste inferior da pinça
      ctx.beginPath();
      ctx.moveTo(0, gap * 0.5);
      ctx.quadraticCurveTo(46, 12, 98, 2);
      ctx.lineTo(98, -2);
      ctx.quadraticCurveTo(46, 6, 0, gap * 0.35 - 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cabeça arredondada traseira da pinça
      ctx.fillStyle = "#64748b";
      ctx.beginPath();
      ctx.arc(99, -2, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function draw() {
      drawWorkbenchBg();

      // Sombra sob a bandeja branca e a placa de Petri
      drawBenchShadow(262, 376, 200, 10, 0.22);
      drawBenchShadow(585, 362, 74, 9, 0.22);

      // Bandeja branca chanfrada 3D esquerda
      ctx.save();
      const trayBody = ctx.createLinearGradient(65, 72, 65, 372);
      trayBody.addColorStop(0, "#ffffff");
      trayBody.addColorStop(0.88, "#f1f5f9");
      trayBody.addColorStop(1, "#cbd5e1");
      ctx.fillStyle = trayBody;
      ctx.strokeStyle = "#1e3a8a";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(65, 72, 395, 300, 16);
      ctx.fill();
      ctx.stroke();

      // Cavidade interna da bandeja de triagem
      const trayInner = ctx.createLinearGradient(78, 84, 78, 360);
      trayInner.addColorStop(0, "#e2e8f0");
      trayInner.addColorStop(0.2, "#f8fafc");
      trayInner.addColorStop(1, "#ffffff");
      ctx.fillStyle = trayInner;
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(78, 84, 369, 276, 11);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Placa de Petri / Pote de descarte vítreo à direita (mantendo região 510..660, 210..360)
      ctx.save();
      const petriGrad = ctx.createRadialGradient(570, 265, 12, 585, 285, 76);
      petriGrad.addColorStop(0, "rgba(255, 255, 255, 0.94)");
      petriGrad.addColorStop(0.75, "rgba(254, 242, 242, 0.85)");
      petriGrad.addColorStop(1, "rgba(254, 202, 202, 0.82)");
      ctx.fillStyle = petriGrad;
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(585, 285, 74, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(585, 285, 65, Math.PI * 1.1, Math.PI * 1.55);
      ctx.stroke();

      ctx.fillStyle = "#b91c1c";
      ctx.font = "bold 13px Segoe UI";
      ctx.textAlign = "center";
      ctx.fillText("Descarte (Pedras)", 585, 386);
      ctx.fillStyle = "#1a3673";
      ctx.fillText("Bandeja de Triagem (Clique nas pedras)", 262, 422);
      ctx.restore();

      // Desenhar grãos de feijão realistas e pedras multifacetadas
      state.items.forEach((it, idx) => {
        if (it.kind === "bean") {
          ctx.save();
          ctx.translate(it.x, it.y);
          ctx.rotate(it.angle);

          // Sombra sob o grão
          ctx.fillStyle = "rgba(15, 23, 42, 0.16)";
          ctx.beginPath();
          ctx.ellipse(1.5, 2.5, 14, 8.8, 0, 0, Math.PI * 2);
          ctx.fill();

          // Corpo do feijão carioca/mulatinho com gradiente
          const bGrad = ctx.createRadialGradient(-4, -3, 1.5, 0, 0, 15);
          bGrad.addColorStop(0, "#b45309");
          bGrad.addColorStop(0.6, "#7c2d12");
          bGrad.addColorStop(1, "#451a03");
          ctx.fillStyle = bGrad;
          ctx.beginPath();
          ctx.ellipse(0, 0, 14, 9, 0, 0, Math.PI * 2);
          ctx.fill();

          // Hilo branco característico do grão + brilho sutil
          ctx.fillStyle = "#fef3c7";
          ctx.beginPath();
          ctx.ellipse(0, 6.2, 4.2, 1.6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(255, 255, 255, 0.24)";
          ctx.beginPath();
          ctx.ellipse(-4, -3.2, 5, 2, -0.25, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          const dx = it.removed ? 545 + ((it.x * 13) % 80) : it.x;
          const dy = it.removed ? 258 + ((it.y * 7) % 58) : it.y;
          ctx.fillStyle = "rgba(15, 23, 42, 0.2)";
          ctx.beginPath();
          ctx.ellipse(dx + 1.5, dy + 2.5, 11.5, 8.5, it.angle, 0, Math.PI * 2);
          ctx.fill();
          drawFacetedRock(dx, dy, 11.5, 8.8, it.angle, idx);
        }
      });

      // Pinça cirúrgica de aço inox acompanhando o ponteiro
      if (state.pointerInside || state.pinchTimer > 0) {
        const pinchAmt = state.pinchTimer > 0 ? Math.sin((state.pinchTimer / 0.28) * Math.PI) : 0;
        drawTweezers(state.pointerX, state.pointerY, pinchAmt);
      }
    }

    return {
      init,
      step,
      draw,
      onDown(pt) {
        state.pointerX = pt.x;
        state.pointerY = pt.y;
        state.pointerInside = true;
        state.pinchTimer = 0.22;
        for (const it of state.items) {
          if (it.kind === "stone" && !it.removed && Math.hypot(pt.x - it.x, pt.y - it.y) < 18) {
            removeStone(it);
            return;
          }
        }
        for (const it of state.items) {
          if (it.kind === "bean" && Math.hypot(pt.x - it.x, pt.y - it.y) < 15) {
            setFeedback("warn", "Ops! Isso é um grão de feijão bom.", "Procure e clique apenas nas pedrinhas cinzas.");
            return;
          }
        }
      },
      onMove(pt) {
        state.pointerX = pt.x;
        state.pointerY = pt.y;
        state.pointerInside = true;
      },
      onLeave() {
        state.pointerInside = false;
      }
    };
  }

  // =========================================================================
  // ORQUESTRADOR DA PÁGINA DO SIMULADOR
  // =========================================================================
  const factories = {
    filtracao: createFiltracaoSim,
    destilacao: createDestilacaoSim,
    magnetica: createMagneticaSim,
    centrifugacao: createCentrifugacaoSim,
    decantacao: createDecantacaoSim,
    evaporacao: createEvaporacaoSim,
    peneiracao: createPeneiracaoSim,
    catacao: createCatacaoSim
  };

  let activeSim = null;
  let activeId = "filtracao";

  function loadMethod(id) {
    sfx()?.stopContinuous();
    if (!factories[id]) id = "filtracao";
    activeId = id;
    lastFeedbackKey = "";
    feedbackBox.dataset.simMethodId = id;

    const meta = (window.SEPARATION_METHODS || []).find((m) => m.id === id);
    titleEl.textContent = meta ? `Simulador: ${meta.title}` : "Simulador";
    goalEl.textContent = meta ? meta.subtitle : "";

    document.querySelectorAll(".sim-tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.id === id);
    });

    activeSim = factories[id]();
    activeSim.init();

    // Atualizar query string sem recarregar
    const url = new URL(window.location.href);
    url.searchParams.set("metodo", id);
    window.history.replaceState({}, "", url.toString());
  }

  // Construir abas rápidas dos 8 simuladores
  (window.SEPARATION_METHODS || []).forEach((m) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sim-tab";
    btn.dataset.id = m.id;
    btn.textContent = m.title.replace(" Simples", "").replace(" (Funil de Bromo)", "").replace(" (Tamisação)", "");
    btn.onclick = () => {
      sfx()?.click();
      loadMethod(m.id);
    };
    tabsEl.appendChild(btn);
  });

  resetBtn.onclick = () => {
    sfx()?.click();
    loadMethod(activeId);
  };

  canvas.addEventListener("pointerdown", (e) => {
    canvas.setPointerCapture(e.pointerId);
    if (activeSim && activeSim.onDown) activeSim.onDown(getLogicalPoint(e));
  });
  canvas.addEventListener("pointermove", (e) => {
    if (activeSim && activeSim.onMove) activeSim.onMove(getLogicalPoint(e));
  });
  canvas.addEventListener("pointerup", (e) => {
    if (activeSim && activeSim.onUp) activeSim.onUp(getLogicalPoint(e));
  });
  canvas.addEventListener("pointerleave", () => {
    if (activeSim && activeSim.onLeave) activeSim.onLeave();
  });

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) * 0.001);
    lastTime = now;

    const { w, h, dpr } = resizeCanvas();
    ctx.setTransform((w / LOGICAL_W) * dpr, 0, 0, (h / LOGICAL_H) * dpr, 0, 0);

    if (activeSim) {
      activeSim.step(dt);
      activeSim.draw();
    }
    requestAnimationFrame(loop);
  }

  const params = new URLSearchParams(window.location.search);
  loadMethod(params.get("metodo") || "filtracao");
  requestAnimationFrame(loop);
})();
