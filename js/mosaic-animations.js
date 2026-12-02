/**
 * Animações contínuas em loop (estilo GIF) para os 8 cards do mosaico.
 * Renderiza em HTML5 Canvas 2D com alta nitidez (devicePixelRatio).
 */
(function () {
  // Pré-carregamento das ilustrações HD offline + amostragem automática da cor de fundo
  const hdCards = {};

  function initHdCardImages() {
    const map = window.CIEC_CARD_IMAGES;
    if (!map) return;
    Object.keys(map).forEach((key) => {
      if (hdCards[key]) return;
      const img = new Image();
      const entry = { img, ready: false, bgColor: null };
      img.onload = () => {
        entry.ready = img.naturalWidth > 0;
        try {
          const sampleCanvas = document.createElement("canvas");
          sampleCanvas.width = 1;
          sampleCanvas.height = 1;
          const sctx = sampleCanvas.getContext("2d");
          sctx.drawImage(img, 4, 4, 1, 1, 0, 0, 1, 1);
          const [r, g, b] = sctx.getImageData(0, 0, 1, 1).data;
          entry.bgColor = `rgb(${r}, ${g}, ${b})`;
        } catch (_) {
          entry.bgColor = null;
        }
      };
      img.src = map[key];
      hdCards[key] = entry;
    });
  }

  function drawHdBase(ctx, w, h, key) {
    initHdCardImages();
    const entry = hdCards[key];
    if (!entry || !entry.ready) return null;

    if (entry.bgColor) {
      ctx.fillStyle = entry.bgColor;
      ctx.fillRect(0, 0, w, h);
    }

    const img = entry.img;
    const topInset = key === "destilacao" ? 32 : 20;
    const availH = Math.max(40, h - topInset);
    const scale = Math.min(w / img.naturalWidth, availH / img.naturalHeight);
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
    const drawX = (w - drawW) * 0.5;
    const drawY = topInset + (availH - drawH) * 0.5;

    ctx.drawImage(img, drawX, drawY, drawW, drawH);

    return {
      drawX,
      drawY,
      drawW,
      drawH,
      px: (u) => drawX + u * drawW,
      py: (v) => drawY + v * drawH
    };
  }

  const animations = {
    filtracao(ctx, w, h, t) {
      const hd = drawHdBase(ctx, w, h, "filtracao");
      if (hd) {
        const { px, py, drawW, drawH } = hd;

        // 1. Filete de água curvo translúcido saindo do bico do béquer até o papel de filtro
        const spoutX = px(0.556);
        const spoutY = py(0.256);
        const poolX = px(0.512);
        const poolY = py(0.382);
        const ctrlX = px(0.514);
        const ctrlY = py(0.285);

        ctx.save();
        ctx.lineCap = "round";
        const streamGrad = ctx.createLinearGradient(spoutX, spoutY, poolX, poolY);
        streamGrad.addColorStop(0, "rgba(56, 189, 248, 0.88)");
        streamGrad.addColorStop(1, "rgba(14, 165, 233, 0.72)");
        ctx.strokeStyle = streamGrad;
        ctx.lineWidth = Math.max(3, drawW * 0.011 + Math.sin(t * 7) * 0.5);
        ctx.beginPath();
        ctx.moveTo(spoutX, spoutY);
        ctx.quadraticCurveTo(ctrlX, ctrlY, poolX, poolY);
        ctx.stroke();

        // Brilho fluido animado dentro do jato
        ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
        ctx.lineWidth = Math.max(1.2, drawW * 0.0035);
        ctx.setLineDash([drawH * 0.04, drawH * 0.05]);
        ctx.lineDashOffset = -t * drawH * 0.45;
        ctx.beginPath();
        ctx.moveTo(spoutX, spoutY);
        ctx.quadraticCurveTo(ctrlX, ctrlY, poolX, poolY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Pequena ondulação onde o filete atinge o papel de filtro
        const poolRipple = (t * 1.8) % 1;
        ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - poolRipple) * 0.7})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(poolX, poolY, drawW * (0.006 + poolRipple * 0.018), drawH * (0.003 + poolRipple * 0.008), 0, 0, Math.PI * 2);
        ctx.stroke();

        // 2. Gotas cristalinas saindo da haste do funil até a superfície do Erlenmeyer
        const stemX = px(0.501);
        const stemY = py(0.648);
        const surfY = py(0.798);
        const fallDist = Math.max(10, surfY - stemY);

        for (let i = 0; i < 2; i++) {
          const phase = (t * 1.15 + i * 0.5) % 1;
          if (phase < 0.22) {
            // Gota crescendo na ponta da haste
            const grow = phase / 0.22;
            const r = Math.max(1.8, drawW * 0.0065) * (0.45 + grow * 0.55);
            ctx.fillStyle = "rgba(14, 165, 233, 0.9)";
            ctx.beginPath();
            ctx.arc(stemX, stemY + r * 0.6, r, 0, Math.PI * 2);
            ctx.fill();
          } else if (phase < 0.8) {
            // Queda acelerada pela gravidade
            const fallP = (phase - 0.22) / 0.58;
            const dy = stemY + fallP * fallP * fallDist;
            const r = Math.max(2, drawW * 0.0065);
            ctx.fillStyle = "rgba(2, 132, 199, 0.92)";
            ctx.beginPath();
            ctx.ellipse(stemX, dy, r * 0.85, r * 1.25, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
            ctx.beginPath();
            ctx.arc(stemX - r * 0.25, dy - r * 0.35, r * 0.28, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Anel concêntrico ao tocar a água do Erlenmeyer
            const ripP = (phase - 0.8) / 0.2;
            ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - ripP) * 0.85})`;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.ellipse(
              stemX,
              surfY,
              drawW * (0.008 + ripP * 0.036),
              drawH * (0.003 + ripP * 0.011),
              0,
              0,
              Math.PI * 2
            );
            ctx.stroke();
          }
        }
        ctx.restore();
        return;
      }

      // Fallback vetorial enquanto imagem carrega
      const cx = w * 0.54;
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(w * 0.24, h * 0.9);
      ctx.lineTo(w * 0.24, h * 0.22);
      ctx.lineTo(cx - 26, h * 0.22);
      ctx.stroke();

      // Erlenmeyer embaixo
      ctx.fillStyle = "rgba(255,255,255,0.7)";
      ctx.strokeStyle = "#1e3a8a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 12, h * 0.55);
      ctx.lineTo(cx - 32, h * 0.88);
      ctx.lineTo(cx + 32, h * 0.88);
      ctx.lineTo(cx + 12, h * 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Líquido filtrado subindo e descendo em ciclo
      const cycle = (t * 0.35) % 1;
      const liquidH = 12 + cycle * 26;
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      const topW = 28 - (liquidH / 55) * 14;
      ctx.moveTo(cx - 29, h * 0.87);
      ctx.lineTo(cx + 29, h * 0.87);
      ctx.lineTo(cx + topW, h * 0.87 - liquidH);
      ctx.lineTo(cx - topW, h * 0.87 - liquidH);
      ctx.closePath();
      ctx.fill();

      // Funil + papel filtro
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#1e3a8a";
      ctx.beginPath();
      ctx.moveTo(cx - 34, h * 0.2);
      ctx.lineTo(cx + 34, h * 0.2);
      ctx.lineTo(cx + 6, h * 0.45);
      ctx.lineTo(cx + 6, h * 0.6);
      ctx.lineTo(cx - 6, h * 0.6);
      ctx.lineTo(cx - 6, h * 0.45);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Papel filtro interno + pedras retidas
      ctx.fillStyle = "#f1f5f9";
      ctx.beginPath();
      ctx.moveTo(cx - 30, h * 0.21);
      ctx.lineTo(cx + 30, h * 0.21);
      ctx.lineTo(cx, h * 0.43);
      ctx.closePath();
      ctx.fill();

      const stones = [[-10, 0], [5, 2], [-3, -4], [11, -3], [-14, -5]];
      ctx.fillStyle = "#64748b";
      stones.forEach(([dx, dy]) => {
        ctx.beginPath();
        ctx.arc(cx + dx, h * 0.32 + dy, 4, 0, Math.PI * 2);
        ctx.fill();
      });

      // Béquer despejando inclinado
      ctx.save();
      ctx.translate(w * 0.34, h * 0.17);
      ctx.rotate(0.45 + Math.sin(t * 2) * 0.06);
      ctx.fillStyle = "rgba(186,230,253,0.75)";
      ctx.strokeStyle = "#1e3a8a";
      ctx.fillRect(-16, -24, 32, 34);
      ctx.strokeRect(-16, -24, 32, 34);
      ctx.restore();

      // Jato despejando
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(w * 0.41, h * 0.18);
      ctx.quadraticCurveTo(cx - 10, h * 0.19, cx - 2, h * 0.28);
      ctx.stroke();

      // Gotas caindo no erlenmeyer
      for (let i = 0; i < 2; i++) {
        const dropY = h * 0.61 + (((t * 1.4 + i * 0.5) % 1) * (h * 0.2));
        ctx.fillStyle = "#0284c7";
        ctx.beginPath();
        ctx.arc(cx, dropY, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    },

    destilacao(ctx, w, h, t) {
      const hd = drawHdBase(ctx, w, h, "destilacao");
      if (hd) {
        const { px, py, drawW, drawH } = hd;

        ctx.save();

        // 1. Chama multicamadas realista no Bico de Bunsen (de v=0.746 até v=0.685)
        const burnX = px(0.275);
        const burnY = py(0.746);
        const flicker = Math.sin(t * 13) * 0.004 + Math.cos(t * 21) * 0.0025;
        const swayX = Math.sin(t * 9) * drawW * 0.0025;
        const flameH = drawH * (0.066 + flicker);
        const flameW = drawW * 0.015;

        // Halo térmico externo
        const halo = ctx.createRadialGradient(burnX, burnY - flameH * 0.45, 1, burnX, burnY - flameH * 0.45, flameH * 0.85);
        halo.addColorStop(0, "rgba(251, 146, 60, 0.45)");
        halo.addColorStop(1, "rgba(251, 146, 60, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(burnX, burnY - flameH * 0.45, flameH * 0.85, 0, Math.PI * 2);
        ctx.fill();

        // Corpo laranja da chama
        ctx.fillStyle = "rgba(249, 115, 22, 0.9)";
        ctx.beginPath();
        ctx.moveTo(burnX - flameW, burnY);
        ctx.quadraticCurveTo(burnX - flameW * 1.15, burnY - flameH * 0.45, burnX + swayX, burnY - flameH);
        ctx.quadraticCurveTo(burnX + flameW * 1.15, burnY - flameH * 0.45, burnX + flameW, burnY);
        ctx.closePath();
        ctx.fill();

        // Núcleo azul/amarelo da chama
        ctx.fillStyle = "rgba(253, 224, 71, 0.95)";
        ctx.beginPath();
        ctx.moveTo(burnX - flameW * 0.55, burnY);
        ctx.quadraticCurveTo(burnX - flameW * 0.6, burnY - flameH * 0.35, burnX + swayX * 0.6, burnY - flameH * 0.68);
        ctx.quadraticCurveTo(burnX + flameW * 0.6, burnY - flameH * 0.35, burnX + flameW * 0.55, burnY);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "rgba(56, 189, 248, 0.85)";
        ctx.beginPath();
        ctx.ellipse(burnX, burnY - flameH * 0.14, flameW * 0.45, flameH * 0.16, 0, 0, Math.PI * 2);
        ctx.fill();

        // 2. Bolhas de ebulição subindo dentro do líquido do balão (u=0.275, v=0.562..0.674)
        const flaskX = px(0.275);
        const liqTopY = py(0.564);
        const liqBotY = py(0.672);
        const liqSpan = liqBotY - liqTopY;
        const bubbleOffsets = [-0.028, -0.014, 0.001, 0.016, 0.029, -0.008, 0.022];

        bubbleOffsets.forEach((offU, idx) => {
          const bp = (t * (0.75 + (idx % 3) * 0.22) + idx * 0.17) % 1;
          const bx = flaskX + drawW * offU + Math.sin(bp * 8 + idx) * drawW * 0.002;
          const by = liqBotY - bp * liqSpan;
          const br = Math.max(1.5, drawW * (0.0028 + (idx % 3) * 0.0012));

          ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
          ctx.strokeStyle = "rgba(2, 132, 199, 0.45)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });

        // 3. Névoa de vapor + microgotículas percorrendo o tubo interno do condensador
        const cStartX = px(0.39);
        const cStartY = py(0.33);
        const cEndX = px(0.74);
        const cEndY = py(0.54);

        for (let i = 0; i < 6; i++) {
          const vp = (t * 0.55 + i * 0.166) % 1;
          const vx = cStartX + (cEndX - cStartX) * vp;
          const vy = cStartY + (cEndY - cStartY) * vp;
          const alpha = Math.sin(vp * Math.PI) * 0.72;

          ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
          ctx.beginPath();
          ctx.arc(vx, vy, Math.max(2, drawW * (0.0055 - vp * 0.002)), 0, Math.PI * 2);
          ctx.fill();
        }

        // 4. Gota cristalina saindo da ponta do condensador até o béquer coletor
        const outX = px(0.788);
        const outY = py(0.608);
        const recSurfY = py(0.818);
        const recFall = Math.max(12, recSurfY - outY);
        const dPhase = (t * 0.95) % 1;

        if (dPhase < 0.25) {
          const grow = dPhase / 0.25;
          const r = Math.max(1.8, drawW * 0.0062) * (0.45 + grow * 0.55);
          ctx.fillStyle = "rgba(14, 165, 233, 0.92)";
          ctx.beginPath();
          ctx.arc(outX, outY + r * 0.55, r, 0, Math.PI * 2);
          ctx.fill();
        } else if (dPhase < 0.82) {
          const fallP = (dPhase - 0.25) / 0.57;
          const dy = outY + fallP * fallP * recFall;
          const r = Math.max(2, drawW * 0.0062);
          ctx.fillStyle = "rgba(2, 132, 199, 0.92)";
          ctx.beginPath();
          ctx.ellipse(outX, dy, r * 0.85, r * 1.25, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
          ctx.beginPath();
          ctx.arc(outX - r * 0.25, dy - r * 0.35, r * 0.26, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const ripP = (dPhase - 0.82) / 0.18;
          ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - ripP) * 0.85})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(
            outX,
            recSurfY,
            drawW * (0.008 + ripP * 0.032),
            drawH * (0.003 + ripP * 0.01),
            0,
            0,
            Math.PI * 2
          );
          ctx.stroke();
        }

        ctx.restore();
        return;
      }

      // Fallback vetorial enquanto imagem carrega
      const bx = w * 0.28;
      const by = h * 0.55;
      const flameH = 14 + Math.sin(t * 9) * 3;
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.ellipse(bx, h * 0.78, 9, flameH * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.ellipse(bx, h * 0.79, 5, flameH * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();

      // Balão de destilação
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#1e3a8a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bx, by, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(bx - 7, by - 50, 14, 24);
      ctx.strokeRect(bx - 7, by - 50, 14, 24);

      // Líquido azul e bolhas
      ctx.save();
      ctx.beginPath();
      ctx.arc(bx, by, 26, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(bx - 30, by + 2, 60, 30);
      for (let i = 0; i < 4; i++) {
        const bubbleP = (t * 1.2 + i * 0.25) % 1;
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.beginPath();
        ctx.arc(bx - 12 + i * 8, by + 22 - bubbleP * 20, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Tubo condensador inclinado
      ctx.strokeStyle = "#1e3a8a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx + 7, by - 36);
      ctx.lineTo(w * 0.76, h * 0.62);
      ctx.stroke();

      // Camisa do condensador
      ctx.save();
      ctx.translate(w * 0.52, h * 0.45);
      ctx.rotate(0.45);
      ctx.fillStyle = "rgba(186,230,253,0.45)";
      ctx.strokeStyle = "#0284c7";
      ctx.fillRect(-34, -9, 68, 18);
      ctx.strokeRect(-34, -9, 68, 18);
      ctx.restore();

      // Frasco coletor à direita
      const cx = w * 0.78;
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#1e3a8a";
      ctx.beginPath();
      ctx.moveTo(cx - 16, h * 0.68);
      ctx.lineTo(cx + 16, h * 0.68);
      ctx.lineTo(cx + 14, h * 0.89);
      ctx.lineTo(cx - 14, h * 0.89);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#0ea5e9";
      ctx.fillRect(cx - 13, h * 0.79, 26, h * 0.09);

      // Gota condensada
      const dropP = (t * 1.3) % 1;
      ctx.fillStyle = "#0284c7";
      ctx.beginPath();
      ctx.arc(w * 0.76, h * 0.63 + dropP * (h * 0.15), 3, 0, Math.PI * 2);
      ctx.fill();
    },

    magnetica(ctx, w, h, t) {
      const hd = drawHdBase(ctx, w, h, "magnetica");
      if (hd) {
        const { px, py, drawW, drawH } = hd;
        const poles = [
          { u: 0.562, v: 0.415, fromU: 0.555, fromV: 0.685 },
          { u: 0.658, v: 0.495, fromU: 0.618, fromV: 0.705 }
        ];

        ctx.save();
        // Arcos sutis de campo magnético nos polos
        poles.forEach((pole, idx) => {
          const pulse = (t * 1.4 + idx * 0.45) % 1;
          ctx.strokeStyle = `rgba(220, 38, 38, ${(1 - pulse) * 0.45})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(px(pole.u), py(pole.v), drawW * (0.014 + pulse * 0.036), 0.15 * Math.PI, 0.85 * Math.PI);
          ctx.stroke();
        });

        // Limalhas de ferro saltando em arco do prato até os polos prateados do ímã
        for (let i = 0; i < 7; i++) {
          const p = (t * 0.95 + i * 0.143) % 1;
          const pole = poles[i % 2];
          const sx = px(pole.fromU + ((i % 3) - 1) * 0.015);
          const sy = py(pole.fromV + (i % 2) * 0.012);
          const ex = px(pole.u + ((i % 3) - 1) * 0.008);
          const ey = py(pole.v + 0.008);
          const ease = p * p;
          const fx = sx + (ex - sx) * ease;
          const fy = sy + (ey - sy) * ease - Math.sin(p * Math.PI) * drawH * 0.025;

          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(i * 0.8 + p * 2.2);
          ctx.fillStyle = "#1e293b";
          ctx.fillRect(-drawW * 0.0055, -drawH * 0.0025, drawW * 0.011, drawH * 0.005);
          ctx.restore();
        }
        ctx.restore();
        return;
      }

      // Monte de enxofre amarelo à esquerda
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(w * 0.14, h * 0.85);
      ctx.quadraticCurveTo(w * 0.34, h * 0.56, w * 0.54, h * 0.85);
      ctx.closePath();
      ctx.fill();

      // Limalha de ferro no chão à direita
      ctx.fillStyle = "#334155";
      for (let i = 0; i < 16; i++) {
        const fx = w * 0.46 + (i % 6) * 11;
        const fy = h * 0.83 - Math.floor(i / 6) * 5;
        ctx.fillRect(fx, fy, 4, 2);
      }

      // Ímã em U oscilando e atraindo limalhas
      const mx = w * 0.55 + Math.sin(t * 2) * 32;
      const my = h * 0.38 + Math.cos(t * 2) * 8;
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(-0.25);
      ctx.lineWidth = 14;
      ctx.strokeStyle = "#dc2626";
      ctx.beginPath();
      ctx.arc(0, -10, 22, Math.PI, 0, false);
      ctx.stroke();
      // Pontas prateadas
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(-29, -10, 14, 14);
      ctx.fillRect(15, -10, 14, 14);

      // Limalhas grudadas nos polos
      ctx.fillStyle = "#1e293b";
      for (let i = 0; i < 7; i++) {
        ctx.fillRect(-28 + (i % 3) * 4, 4 + Math.floor(i / 3) * 3, 3, 2);
        ctx.fillRect(16 + (i % 3) * 4, 4 + Math.floor(i / 3) * 3, 3, 2);
      }
      ctx.restore();

      // Partícula saltando para o ímã
      const jump = (t * 1.5) % 1;
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(mx - 18, h * 0.78 - jump * (h * 0.34), 4, 3);
    },

    centrifugacao(ctx, w, h, t) {
      const hd = drawHdBase(ctx, w, h, "centrifugacao");
      if (hd) {
        const { px, py, drawW, drawH } = hd;
        const rcx = px(0.502);
        const rcy = py(0.515);
        const rx = drawW * 0.118;
        const ry = drawH * 0.125;

        ctx.save();
        // Arcos elípticos luminosos simulando rotação do rotor na perspectiva 3/4
        const spin = t * 4.2;
        ctx.lineCap = "round";
        for (let i = 0; i < 3; i++) {
          const a0 = spin + (i * Math.PI * 2) / 3;
          const a1 = a0 + Math.PI * 0.42;
          ctx.strokeStyle = i % 2 === 0 ? "rgba(37, 99, 235, 0.55)" : "rgba(22, 163, 74, 0.55)";
          ctx.lineWidth = Math.max(2, drawW * 0.0055);
          ctx.beginPath();
          ctx.ellipse(rcx, rcy, rx, ry, 0, a0, a1);
          ctx.stroke();
        }

        // Pulso suave de equilíbrio no eixo central
        const pulse = (Math.sin(t * 3.5) + 1) * 0.5;
        ctx.strokeStyle = `rgba(22, 163, 74, ${0.3 + pulse * 0.5})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(rcx, rcy, drawW * (0.025 + pulse * 0.014), drawH * (0.024 + pulse * 0.014), 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        return;
      }

      const cx = w * 0.5;
      const cy = h * 0.54;
      const r = Math.min(w, h) * 0.32;

      // Rotor circular girando
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 2.2);

      ctx.fillStyle = "#e2e8f0";
      ctx.strokeStyle = "#1a3673";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 6 posições, com 2 tubos opostos (0 e 3)
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3;
        const sx = Math.cos(ang) * (r * 0.64);
        const sy = Math.sin(ang) * (r * 0.64);
        ctx.beginPath();
        ctx.arc(sx, sy, 11, 0, Math.PI * 2);
        if (i === 0 || i === 3) {
          // Tubo com plasma + hemácias
          ctx.fillStyle = i === 0 ? "#fde047" : "#dc2626";
          ctx.fill();
          ctx.strokeStyle = "#15803d";
          ctx.lineWidth = 2.5;
          ctx.stroke();
        } else {
          ctx.fillStyle = "#ffffff";
          ctx.fill();
          ctx.strokeStyle = "#94a3b8";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }

      // Linha de equilíbrio
      ctx.strokeStyle = "rgba(21, 128, 61, 0.5)";
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(-r * 0.64, 0);
      ctx.lineTo(r * 0.64, 0);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "#1a3673";
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },

    decantacao(ctx, w, h, t) {
      const hd = drawHdBase(ctx, w, h, "decantacao");
      if (hd) {
        const { px, py, drawW, drawH } = hd;
        const cx = px(0.502);
        const stemY = py(0.722);
        const surfY = py(0.806);
        const fallDist = Math.max(8, surfY - stemY);

        ctx.save();
        // Brilho sutil na interface óleo/água do funil de bromo
        const shimmer = (Math.sin(t * 2.4) + 1) * 0.5;
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.35 + shimmer * 0.4})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(cx, py(0.352), drawW * 0.038, drawH * 0.008, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Gotas azuis caindo da haste para o béquer inferior
        const phase = (t * 1.1) % 1;
        if (phase < 0.25) {
          const grow = phase / 0.25;
          const r = Math.max(1.8, drawW * 0.006) * (0.45 + grow * 0.55);
          ctx.fillStyle = "rgba(14, 165, 233, 0.92)";
          ctx.beginPath();
          ctx.arc(cx, stemY + r * 0.5, r, 0, Math.PI * 2);
          ctx.fill();
        } else if (phase < 0.8) {
          const fallP = (phase - 0.25) / 0.55;
          const dy = stemY + fallP * fallP * fallDist;
          const r = Math.max(2, drawW * 0.006);
          ctx.fillStyle = "rgba(2, 132, 199, 0.94)";
          ctx.beginPath();
          ctx.ellipse(cx, dy, r * 0.85, r * 1.25, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const ripP = (phase - 0.8) / 0.2;
          ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - ripP) * 0.85})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(cx, surfY, drawW * (0.008 + ripP * 0.032), drawH * (0.003 + ripP * 0.01), 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
        return;
      }

      const cx = w * 0.5;
      // Funil de bromo
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#1e3a8a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, h * 0.34, 34, 24, 0, Math.PI, 0, false);
      ctx.lineTo(cx + 6, h * 0.62);
      ctx.lineTo(cx - 6, h * 0.62);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Óleo amarelo em cima, água azul embaixo
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, h * 0.34, 32, 22, 0, Math.PI, 0, false);
      ctx.lineTo(cx + 5, h * 0.6);
      ctx.lineTo(cx - 5, h * 0.6);
      ctx.closePath();
      ctx.clip();

      ctx.fillStyle = "#facc15";
      ctx.fillRect(cx - 34, h * 0.22, 68, h * 0.16);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(cx - 34, h * 0.38, 68, h * 0.25);
      ctx.restore();

      // Torneira
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(cx - 10, h * 0.58, 20, 5);

      // Gota caindo no béquer
      const dropY = h * 0.64 + ((t * 1.4) % 1) * (h * 0.16);
      ctx.fillStyle = "#0284c7";
      ctx.beginPath();
      ctx.arc(cx, dropY, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Béquer inferior
      ctx.strokeStyle = "#1e3a8a";
      ctx.strokeRect(cx - 20, h * 0.74, 40, 26);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(cx - 18, h * 0.85, 36, 13);
    },

    evaporacao(ctx, w, h, t) {
      const hd = drawHdBase(ctx, w, h, "evaporacao");
      if (hd) {
        const { px, py, drawW, drawH } = hd;
        ctx.save();

        // Brilho pulsante do LED vermelho da chapa aquecedora
        const heatPulse = (Math.sin(t * 4) + 1) * 0.5;
        ctx.fillStyle = `rgba(239, 68, 68, ${0.35 + heatPulse * 0.45})`;
        ctx.beginPath();
        ctx.arc(px(0.575), py(0.838), drawW * 0.011, 0, Math.PI * 2);
        ctx.fill();

        // 4 colunas sinuosas de vapor subindo da superfície da salmoura
        const steamCols = [0.44, 0.48, 0.52, 0.56];
        ctx.lineCap = "round";
        steamCols.forEach((su, idx) => {
          const prog = (t * 0.45 + idx * 0.27) % 1;
          const alpha = Math.sin(prog * Math.PI) * 0.62;
          const baseX = px(su);
          const baseY = py(0.49 - prog * 0.24);
          ctx.strokeStyle = `rgba(148, 163, 184, ${alpha})`;
          ctx.lineWidth = Math.max(1.8, drawW * 0.0055);
          ctx.beginPath();
          ctx.moveTo(baseX, baseY);
          ctx.quadraticCurveTo(
            baseX + Math.sin(t * 3 + idx) * drawW * 0.015,
            baseY - drawH * 0.07,
            baseX - Math.cos(t * 2.5 + idx) * drawW * 0.012,
            baseY - drawH * 0.14
          );
          ctx.stroke();

          // Nuvem suave de névoa acompanhando
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.7})`;
          ctx.beginPath();
          ctx.arc(baseX, baseY - drawH * 0.11, drawW * (0.011 + prog * 0.012), 0, Math.PI * 2);
          ctx.fill();
        });

        // Cintilações sobre os cristais brancos de sal
        const sparkles = [
          [0.455, 0.558],
          [0.495, 0.565],
          [0.542, 0.556]
        ];
        sparkles.forEach(([cu, cv], idx) => {
          const sp = Math.max(0, Math.sin(t * 5 + idx * 2.1));
          if (sp > 0.2) {
            const cx = px(cu);
            const cy = py(cv);
            const sr = drawW * 0.009 * sp;
            ctx.strokeStyle = `rgba(255, 255, 255, ${sp})`;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(cx - sr, cy);
            ctx.lineTo(cx + sr, cy);
            ctx.moveTo(cx, cy - sr);
            ctx.lineTo(cx, cy + sr);
            ctx.stroke();
          }
        });

        ctx.restore();
        return;
      }

      const cx = w * 0.5;
      // Cápsula de porcelana
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, h * 0.56, 46, 0, Math.PI, false);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Salmoura azul evaporando e cristais brancos no fundo
      const cycle = (t * 0.4) % 1;
      const waterDepth = Math.max(4, 24 * (1 - cycle));
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, h * 0.56, 44, 0, Math.PI, false);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = "#7dd3fc";
      ctx.fillRect(cx - 46, h * 0.82 - waterDepth, 92, waterDepth + 12);

      // Cristais de sal
      ctx.fillStyle = "#f8fafc";
      for (let i = -3; i <= 3; i++) {
        ctx.fillRect(cx + i * 8 - 3, h * 0.74, 5, 5);
      }
      ctx.restore();

      // Ondas de vapor subindo
      ctx.strokeStyle = "rgba(100, 116, 139, 0.7)";
      ctx.lineWidth = 2;
      for (let i = -1; i <= 1; i++) {
        const vx = cx + i * 20;
        const offset = ((t * 24 + (i + 1) * 8) % 24);
        ctx.beginPath();
        ctx.moveTo(vx, h * 0.48 - offset);
        ctx.quadraticCurveTo(vx + 6, h * 0.4 - offset, vx, h * 0.32 - offset);
        ctx.stroke();
      }
    },

    peneiracao(ctx, w, h, t) {
      const hd = drawHdBase(ctx, w, h, "peneiracao");
      if (hd) {
        const { px, py, drawW } = hd;
        ctx.save();
        // Chuva contínua de grãos dourados saindo da malha até o monte de areia
        for (let i = 0; i < 20; i++) {
          const uFrac = 0.415 + ((i * 37) % 17) * 0.01; // 0.415 .. 0.575
          const p = (t * (0.95 + (i % 4) * 0.14) + i * 0.19) % 1;
          const startV = 0.468 + Math.cos((uFrac - 0.5) * 8) * 0.018;
          const targetV = 0.652 + Math.abs(uFrac - 0.5) * 1.15;
          const curV = startV + p * p * (targetV - startV);

          ctx.fillStyle = i % 2 === 0 ? "#d97706" : "#f59e0b";
          const sz = Math.max(1.8, drawW * 0.0042);
          ctx.beginPath();
          ctx.arc(px(uFrac), py(curV), sz * 0.65, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        return;
      }

      const shake = Math.sin(t * 11) * 8;
      const cx = w * 0.5 + shake;

      // Aro da peneira
      ctx.fillStyle = "#cbd5e1";
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2;
      ctx.fillRect(cx - 46, h * 0.36, 92, 14);
      ctx.strokeRect(cx - 46, h * 0.36, 92, 14);

      // Pedras retidas em cima
      ctx.fillStyle = "#64748b";
      [-26, -8, 12, 28].forEach((dx, idx) => {
        ctx.beginPath();
        ctx.arc(cx + dx, h * 0.32 + (idx % 2) * 3, 5.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Areia caindo
      ctx.fillStyle = "#d97706";
      for (let i = 0; i < 14; i++) {
        const px = cx - 34 + (i * 5.2);
        const py = h * 0.52 + ((t * 70 + i * 13) % (h * 0.32));
        ctx.fillRect(px, py, 2.5, 2.5);
      }

      // Monte de areia no fundo
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.moveTo(w * 0.25, h * 0.88);
      ctx.quadraticCurveTo(w * 0.5, h * 0.72, w * 0.75, h * 0.88);
      ctx.closePath();
      ctx.fill();
    },

    catacao(ctx, w, h, t) {
      const hd = drawHdBase(ctx, w, h, "catacao");
      if (hd) {
        const { px, py, drawW, drawH } = hd;
        // Ciclo em 4 fases: descer -> pegar pedrinha -> levar até placa de Petri -> retornar
        const cyc = (t * 0.38) % 1;
        const fromX = px(0.436);
        const fromY = py(0.625);
        const toX = px(0.762);
        const toY = py(0.802);

        let curX = fromX;
        let curY = fromY - drawH * 0.25;
        let carrying = false;
        let pinchOpen = 1;

        if (cyc < 0.22) {
          const p = cyc / 0.22;
          curX = fromX;
          curY = fromY - drawH * 0.24 * (1 - p);
          pinchOpen = 1 - p * 0.7;
        } else if (cyc < 0.65) {
          const p = (cyc - 0.22) / 0.43;
          const ease = p * p * (3 - 2 * p);
          curX = fromX + (toX - fromX) * ease;
          curY = fromY + (toY - fromY) * ease - Math.sin(ease * Math.PI) * drawH * 0.34;
          carrying = true;
          pinchOpen = 0.22;
        } else if (cyc < 0.78) {
          const p = (cyc - 0.65) / 0.13;
          curX = toX;
          curY = toY - drawH * 0.12 * p;
          pinchOpen = 0.25 + p * 0.75;
        } else {
          const p = (cyc - 0.78) / 0.22;
          const ease = p * p * (3 - 2 * p);
          curX = toX + (fromX - toX) * ease;
          curY = (toY - drawH * 0.12) + ((fromY - drawH * 0.24) - (toY - drawH * 0.12)) * ease - Math.sin(ease * Math.PI) * drawH * 0.14;
          pinchOpen = 1;
        }

        ctx.save();
        if (carrying) {
          ctx.fillStyle = "#64748b";
          ctx.strokeStyle = "#334155";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(curX, curY, drawW * 0.013, drawH * 0.016, 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // Pinça metálica em aço inox
        const spread = drawW * (0.004 + pinchOpen * 0.008);
        const topX = curX + drawW * 0.085;
        const topY = curY - drawH * 0.28;
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = Math.max(2.2, drawW * 0.0065);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(topX, topY);
        ctx.lineTo(curX - spread, curY - drawH * 0.01);
        ctx.moveTo(topX + drawW * 0.014, topY + drawH * 0.01);
        ctx.lineTo(curX + spread, curY - drawH * 0.01);
        ctx.stroke();

        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = Math.max(1, drawW * 0.0025);
        ctx.beginPath();
        ctx.moveTo(topX, topY);
        ctx.lineTo(curX - spread, curY - drawH * 0.01);
        ctx.moveTo(topX + drawW * 0.014, topY + drawH * 0.01);
        ctx.lineTo(curX + spread, curY - drawH * 0.01);
        ctx.stroke();
        ctx.restore();
        return;
      }

      // Grãos de feijão na base
      const beans = [
        [0.24, 0.78], [0.34, 0.82], [0.45, 0.77], [0.58, 0.81], [0.7, 0.78],
        [0.3, 0.7], [0.64, 0.72], [0.42, 0.85]
      ];
      ctx.fillStyle = "#7c2d12";
      beans.forEach(([bx, by]) => {
        ctx.beginPath();
        ctx.ellipse(w * bx, h * by, 9, 6, 0.3, 0, Math.PI * 2);
        ctx.fill();
      });

      // Pedra sendo levantada pela pinça em ciclo
      const lift = (Math.sin(t * 2.5) + 1) * 0.5;
      const px = w * 0.52 + lift * 24;
      const py = h * 0.72 - lift * 36;

      // Pedra alvo
      ctx.fillStyle = "#64748b";
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();

      // Pinça metálica
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px + 28, py - 52);
      ctx.lineTo(px - 4, py - 3);
      ctx.moveTo(px + 33, py - 50);
      ctx.lineTo(px + 4, py - 3);
      ctx.stroke();
    }
  };

  let rafId = null;

  function isReducedMotion() {
    if (window.__A11Y_REDUCE_MOTION) return true;
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function drawCanvasesAt(canvases, t) {
    for (const canvas of canvases) {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;

      const dpr = window.devicePixelRatio || 1;
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);

      const fn = animations[canvas.dataset.anim];
      if (fn) fn(ctx, rect.width, rect.height, t);
    }
  }

  window.startMosaicAnimations = function () {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }

    const canvases = Array.from(document.querySelectorAll("canvas[data-anim]"));
    if (!canvases.length) return;

    if (isReducedMotion()) {
      drawCanvasesAt(canvases, 0.5);
      return;
    }

    function renderFrame(now) {
      if (isReducedMotion()) {
        rafId = null;
        drawCanvasesAt(canvases, 0.5);
        return;
      }
      drawCanvasesAt(canvases, now * 0.001);
      rafId = requestAnimationFrame(renderFrame);
    }
    rafId = requestAnimationFrame(renderFrame);
  };

  window.refreshMosaicMotion = function () {
    window.startMosaicAnimations();
  };

  if (typeof window.matchMedia === "function") {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", () => window.refreshMosaicMotion());
    }
  }
})();
