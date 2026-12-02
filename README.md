# Laboratório Virtual de Ciências / Química — Separação de Misturas (CIEC)

**Status:** Aprovado pelo professor (`"ficou excelente"` — 02/12/2026)  
**Instituição:** Centro Integrado de Educação do Conde (CIEC) — Conde, Bahia (Secretaria da Educação / Governo da Bahia)  
**Funcionamento:** **100% Offline** (HTML5, CSS3 e JavaScript puro, sem dependências externas ou internet)

---

## Como Abrir e Usar Offline

1. Abra diretamente o arquivo [index.html](file:///C:/Users/Kuya/.gemini/antigravity/scratch/separacao-misturas-ciec/index.html) em qualquer navegador moderno (Chrome, Edge, Firefox) — **não requer internet nem servidor**.
2. Também é possível acessar diretamente:
   - [simulador.html](file:///C:/Users/Kuya/.gemini/antigravity/scratch/separacao-misturas-ciec/simulador.html) — Bancada virtual interativa dos 8 métodos.
   - [desafios.html](file:///C:/Users/Kuya/.gemini/antigravity/scratch/separacao-misturas-ciec/desafios.html) — Central gamificada de questionários e jogos educativos.

---

## Funcionalidades Implementadas

### 1. Mosaico Didático Animado em Alta Definição ([index.html](file:///C:/Users/Kuya/.gemini/antigravity/scratch/separacao-misturas-ciec/index.html))
- Identidade visual oficial do **CIEC** e do **Governo da Bahia / Secretaria da Educação**.
- Filtros dinâmicos: *Todos (8)*, *Misturas Heterogêneas (6)* e *Misturas Homogêneas (2)*.
- **8 cards HD** com ilustrações científicas ([cards-data.js](file:///C:/Users/Kuya/.gemini/antigravity/scratch/separacao-misturas-ciec/js/cards-data.js)) e animações contínuas em Canvas 2D ([mosaic-animations.js](file:///C:/Users/Kuya/.gemini/antigravity/scratch/separacao-misturas-ciec/js/mosaic-animations.js)).
- **Modal didático completo** com botão principal **"🔬 ABRIR SIMULADOR INTERATIVO DESTE MÉTODO"** no topo, player com voz do **Prof. Leonardo Nunes** e botão rápido para os Desafios & Jogos.

### 2. 8 Simuladores Interativos HD ([simulador.html](file:///C:/Users/Kuya/.gemini/antigravity/scratch/separacao-misturas-ciec/simulador.html) e [simulators.js](file:///C:/Users/Kuya/.gemini/antigravity/scratch/separacao-misturas-ciec/js/simulators.js))
Gráficos volumétricos em Canvas 2D (bancada em perspectiva com sombras, suportes cromados, vidrarias borossilicato com meniscos e graduações em `mL`, mouse/toque e controles acessíveis por teclado):
1. **Filtração Simples:** arraste/despeje água com pedrinhas no funil com papel filtro pregueado até o erlenmeyer graduado.
2. **Destilação Simples:** escolha da mistura (*Água + Acetona*, *Água + Etanol*, *Água + Sal*), manta aquecedora digital, termômetro ao vivo e condensador de Liebig com água fria.
3. **Separação Magnética:** agitação de enxofre + limalha de ferro e remoção com ímã em U 3D (`N`/`S`) até a bandeja inox.
4. **Centrifugação:** estante com 4 tubos Falcon (`4 mL / 10 g` e `9 mL / 20 g`), rotor de 6 posições exigindo equilíbrio diametral (`1–4`, `2–5`, `3–6`) e separação visual em 3 camadas (*plasma*, camada leucocitária e *hemácias*).
5. **Decantação (Funil de Bromo):** separação de água e óleo por densidade com registro rotativo (`90°`).
6. **Evaporação:** velocidade inicial lenta em temperatura ambiente, acelerando com calor e ventilação até formar cristais cúbicos de sal na cápsula de porcelana.
7. **Peneiração (Tamisação):** seleção de malha (*Fina*, *Média Ideal*, *Grossa*) e agitação do tamis metálico para separar areia fina de cascalho.
8. **Catação:** remoção manual das pedrinhas entre os grãos de feijão com **pinça cirúrgica animada acompanhando o cursor** até a placa de Petri.

### 3. Áudio Personalizado e Efeitos Sonoros Reais
- **32 narrações de estúdio** na voz do **Prof. Leonardo Nunes** ([audio-data.js](file:///C:/Users/Kuya/.gemini/antigravity/scratch/separacao-misturas-ciec/js/audio-data.js) e `assets/audio/*.mp3`): boas-vindas do mosaico, explicações dos 8 modais e 23 orientações/alertas/conclusões nos simuladores, com controle de velocidade (`1x`/`1.25x`) e modo *Narração Auto: ON/OFF*.
- **14 efeitos sonoros reais de laboratório** ([sfx-data.js](file:///C:/Users/Kuya/.gemini/antigravity/scratch/separacao-misturas-ciec/js/sfx-data.js), [sfx.js](file:///C:/Users/Kuya/.gemini/antigravity/scratch/separacao-misturas-ciec/js/sfx.js) e `assets/sfx/*.mp3`): vidraria, líquido escoando, gotas, fervura, vapor, cristais, agitação de grânulos, ímã, centrífuga, pinça e alertas, com *auto-ducking* automático durante a fala.

### 4. Central de Desafios & Jogos Interativos ([desafios.html](file:///C:/Users/Kuya/.gemini/antigravity/scratch/separacao-misturas-ciec/desafios.html))
Implementada em [quiz-data.js](file:///C:/Users/Kuya/.gemini/antigravity/scratch/separacao-misturas-ciec/js/quiz-data.js), [quiz-games.js](file:///C:/Users/Kuya/.gemini/antigravity/scratch/separacao-misturas-ciec/js/quiz-games.js) e [quiz.css](file:///C:/Users/Kuya/.gemini/antigravity/scratch/separacao-misturas-ciec/css/quiz.css):
1. **📝 Questionário Tradicional:** 8 questões sorteadas (`A–D`) de um banco de 14 perguntas, com explicação científica imediata.
2. **🖼️ Qual é a Imagem? (4 Imagens HD):** 4 ilustrações HD por rodada para identificar a aparelhagem/método antes da revelação.
3. **🔎 Caça-Palavras Químico (`12×12`):** tabuleiro dinâmico com 8 palavras e dicas científicas, arraste ou seleção por 2 cliques e botão de dica.
4. **🧪 Jogo da Forca de Laboratório:** 6 tubos de estabilidade, pista científica, teclado virtual `A–Z` e teclado físico.
5. **⚡ Desafio Mixado — Maratona CIEC (8 Etapas):** mistura múltipla escolha, 4 imagens HD, forca e caça-palavras relâmpago (`10×10`).
- **Comprovante de Desempenho — CIEC** ao final de cada partida com pontuação, aproveitamento, estrelas (`⭐`), campos opcionais para *Nome do(a) Aluno(a)* e *Série / Turma*, e impressão limpa via `window.print()`.

### 5. Acessibilidade Web WCAG AAA ([accessibility.js](file:///C:/Users/Kuya/.gemini/antigravity/scratch/separacao-misturas-ciec/js/accessibility.js) e [accessibility.css](file:///C:/Users/Kuya/.gemini/antigravity/scratch/separacao-misturas-ciec/css/accessibility.css))
- Alto Contraste, escala de fonte (`90%` a `130%`), modo Dislexia, Régua de Leitura, filtros para Daltonismo, Movimento Reduzido, leitor de enunciados offline (`🔊 Ouvir Enunciado`), foco visível e atalhos (`Alt+A`, `Alt+C`, `Alt+L`, `Alt+1`, `Alt+2`).

---

## Estrutura de Arquivos

```text
separacao-misturas-ciec/
├── index.html                 # Mosaico HD animado + modais didáticos
├── simulador.html             # Bancada interativa dos 8 simuladores
├── desafios.html              # Central de Desafios & Jogos (5 modos)
├── README.md                  # Documentação consolidada do projeto
├── css/
│   ├── styles.css             # Identidade institucional CIEC/Bahia, mosaico, modal e bancada
│   ├── accessibility.css      # Barra e Central WCAG AAA + player de áudio
│   └── quiz.css               # Estilos dos 5 jogos, comprovante e impressão
├── js/
│   ├── logos-data.js          # Logos CIEC e Governo da Bahia em Base64
│   ├── logos.js               # Renderização do cabeçalho e rodapé oficiais
│   ├── methods-data.js        # Base didática dos 8 métodos de separação
│   ├── cards-data.js          # 8 ilustrações HD em Base64
│   ├── mosaic-animations.js   # Overlays animados 60 FPS do mosaico
│   ├── audio-data.js          # 32 narrações do Prof. Leonardo Nunes em Base64
│   ├── sfx-data.js            # 14 efeitos sonoros de laboratório em Base64
│   ├── sfx.js                 # Motor Web Audio API com loops contínuos e auto-ducking
│   ├── accessibility.js       # Controles WCAG AAA e reprodutor de áudio
│   ├── simulators.js          # 8 simuladores interativos em Canvas 2D HD
│   ├── quiz-data.js           # Banco de questões, desafios visuais, caça-palavras e forca
│   └── quiz-games.js          # Motor unificado dos 5 modos e comprovante CIEC
└── assets/
    ├── emblema-ciec.jpg       # Brasão oficial do CIEC
    ├── logo-bahia.png         # Logomarca Governo da Bahia / SEC
    ├── cards/                 # 8 ilustrações HD (.jpg)
    ├── audio/                 # 32 faixas MP3 (Prof. Leonardo Nunes)
    └── sfx/                   # 14 efeitos sonoros MP3 de laboratório
```
