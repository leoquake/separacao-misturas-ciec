/**
 * Módulo de Identidade Institucional — CIEC / Governo da Bahia
 * Injeta o cabeçalho e o rodapé oficiais em todas as páginas com cadeia de fallback 100% offline.
 */
(function () {
  const CIEC_UPLOADED_FALLBACK =
    "file:///C:/Users/Kuya/.gemini/antigravity/brain/1a7fd67c-32e2-4c06-ba9f-1a8b5e7edd0e/.user_uploaded/media_1796156013264_611f2f13.jpg";
  const BAHIA_UPLOADED_FALLBACK =
    "file:///C:/Users/Kuya/.gemini/antigravity/brain/1a7fd67c-32e2-4c06-ba9f-1a8b5e7edd0e/.user_uploaded/media_1796154874469_be98cac0.png";

  // Fallback vetorial fiel ao emblema real do CIEC (círculo vermelho/azul, escudo dividido azul/branco, tocha+livro, CIEC vertical vermelho, faixa CONDE BAHIA)
  const CIEC_SVG_FALLBACK =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
        <circle cx="120" cy="120" r="115" fill="#ffffff" stroke="#dc1b22" stroke-width="5"/>
        <circle cx="120" cy="120" r="105" fill="#ffffff" stroke="#162c8c" stroke-width="8"/>
        <path d="M62 48 Q120 32 178 48 L178 135 Q178 164 120 175 Q62 164 62 135 Z" fill="#ffffff" stroke="#162c8c" stroke-width="4"/>
        <path d="M62 48 Q91 40 120 40 L120 175 Q62 164 62 135 Z" fill="#162c8c"/>
        <path d="M88 50 C85 38 97 34 102 44 C108 38 112 46 105 56 C100 62 91 60 88 50 Z" fill="#dc1b22"/>
        <rect x="89" y="60" width="5" height="72" rx="2" fill="#ffffff"/>
        <rect x="74" y="82" width="35" height="28" rx="2" fill="#ffffff" stroke="#162c8c" stroke-width="2"/>
        <line x1="91.5" y1="82" x2="91.5" y2="110" stroke="#162c8c" stroke-width="2"/>
        <text x="149" y="72" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="25" fill="#dc1b22">C</text>
        <text x="149" y="99" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="25" fill="#dc1b22">I</text>
        <text x="149" y="126" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="25" fill="#dc1b22">E</text>
        <text x="149" y="153" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="25" fill="#dc1b22">C</text>
        <path d="M38 158 Q74 185 104 188 L104 208 Q68 205 26 172 Z" fill="#ffffff" stroke="#162c8c" stroke-width="3"/>
        <path d="M202 158 Q166 185 136 188 L136 208 Q172 205 214 172 Z" fill="#ffffff" stroke="#162c8c" stroke-width="3"/>
        <rect x="104" y="186" width="32" height="26" fill="#ffffff" stroke="#162c8c" stroke-width="3"/>
        <text x="68" y="191" transform="rotate(20 68 191)" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="14" fill="#162c8c">CONDE</text>
        <text x="172" y="191" transform="rotate(-20 172 191)" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="14" fill="#162c8c">BAHIA</text>
      </svg>`
    );

  const BAHIA_SVG_FALLBACK =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 150">
        <rect width="260" height="150" fill="#ffffff"/>
        <text x="130" y="34" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="26" fill="#111111">GOVERNO DA</text>
        <rect x="20" y="44" width="220" height="44" fill="#111111"/>
        <text x="130" y="76" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="34" fill="#ffffff" letter-spacing="4">BAHIA</text>
        <text x="130" y="110" text-anchor="middle" font-family="Arial,sans-serif" font-size="14" fill="#222222">SECRETARIA DA EDUCAÇÃO</text>
        <line x1="25" y1="120" x2="235" y2="120" stroke="#333333" stroke-width="1.5"/>
        <text x="130" y="140" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="17" fill="#111111">DO LADO DA GENTE</text>
      </svg>`
    );

  window.handleLogoError = function (img, kind) {
    const step = Number(img.dataset.fallbackStep || "0");
    if (step === 0) {
      img.dataset.fallbackStep = "1";
      img.src = kind === "ciec" ? "assets/emblema-ciec.jpg" : "assets/logo-bahia.png";
    } else if (step === 1) {
      img.dataset.fallbackStep = "2";
      img.src = kind === "ciec" ? CIEC_UPLOADED_FALLBACK : BAHIA_UPLOADED_FALLBACK;
    } else if (step === 2) {
      img.dataset.fallbackStep = "3";
      img.src = kind === "ciec" ? CIEC_SVG_FALLBACK : BAHIA_SVG_FALLBACK;
    }
  };

  function getCiecSrc() {
    return window.CIEC_LOGO_B64 || "assets/emblema-ciec.jpg";
  }

  function getBahiaSrc() {
    return window.BAHIA_LOGO_B64 || "assets/logo-bahia.png";
  }

  function renderSplitBar(className) {
    return `
      <div class="split-bar ${className}" aria-hidden="true">
        <span class="split-navy"></span>
        <span class="split-gap"></span>
        <span class="split-red"></span>
      </div>
    `;
  }

  window.renderInstitutionalChrome = function () {
    const headerEl = document.getElementById("ciec-header");
    if (headerEl) {
      headerEl.innerHTML = `
        ${renderSplitBar("split-bar--top")}
        <div class="header-main">
          <div class="header-left">
            <img
              class="ciec-crest"
              src="${getCiecSrc()}"
              alt="Emblema oficial do Centro Integrado de Educação do Conde (CIEC)"
              onerror="window.handleLogoError(this, 'ciec')"
            />
            <div class="header-titles">
              <div class="ciec-kicker">REDE ESTADUAL DE ENSINO &bull; CONDE &ndash; BAHIA</div>
              <h1 class="ciec-school-name">CENTRO INTEGRADO DE<br />EDUCAÇÃO DO CONDE</h1>
              <div class="ciec-meta-row">
                <span class="ciec-badge">LABORATÓRIO VIRTUAL DE CIÊNCIAS / QUÍMICA</span>
                <span class="ciec-codes">INEP: 29155673 &bull; SEC: 1108524 &bull; NTE 18</span>
              </div>
            </div>
          </div>
          <div class="header-right">
            <img
              class="bahia-logo"
              src="${getBahiaSrc()}"
              alt="Governo da Bahia - Secretaria da Educação - Do Lado da Gente"
              onerror="window.handleLogoError(this, 'bahia')"
            />
          </div>
        </div>
        ${renderSplitBar("split-bar--thick")}
        <div class="header-details">
          <p>
            <strong>Direção:</strong> Profa. Emileidy Maria dos Santos Neves &bull;
            <strong>Secretária Escolar:</strong> Jocely Brito Moreira &bull;
            <strong>E-mail:</strong> centrointegradoec@enova.educacao.ba.gov.br
          </p>
          <p>
            <strong>Endereço:</strong> Av. João Izidoro Lins, S/N &ndash; Centro &ndash; Conde &ndash; BA &ndash; CEP: 48300-000 &bull;
            <strong>Tel.:</strong> (75) 3429-1245
          </p>
        </div>
        <div class="header-signature">
          <span>CIEC &bull; SECRETARIA DA EDUCAÇÃO DO ESTADO DA BAHIA</span>
          <span>CONDE &ndash; BAHIA</span>
        </div>
        ${renderSplitBar("split-bar--thin")}
      `;
    }

    const footerEl = document.getElementById("ciec-footer");
    if (footerEl) {
      footerEl.innerHTML = `
        ${renderSplitBar("split-bar--footer")}
        <div class="footer-signature">
          <span>CIEC &bull; SECRETARIA DA EDUCAÇÃO DO ESTADO DA BAHIA</span>
          <span>LABORATÓRIO DIDÁTICO DE SEPARAÇÃO DE MISTURAS &bull; CONDE &ndash; BAHIA</span>
        </div>
      `;
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", window.renderInstitutionalChrome);
  } else {
    window.renderInstitutionalChrome();
  }
})();
