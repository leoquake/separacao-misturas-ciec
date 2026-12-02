/**
 * Banco Pedagógico de Questões, Desafios Visuais (4 Imagens HD), Caça-Palavras e Forca
 * Laboratório Virtual de Ciências / Química — CIEC (Conde - Bahia)
 */
window.CIEC_QUIZ_DATA = {
  traditionalQuestions: [
    {
      id: "tq1",
      methodId: "filtracao",
      category: "Mistura Heterogênea",
      question:
        "No preparo do café coado ou ao separar água misturada com areia no laboratório, qual método retém o sólido insolúvel nos poros de um papel especial?",
      options: [
        "Destilação simples",
        "Filtração simples",
        "Centrifugação",
        "Evaporação lenta"
      ],
      answerIndex: 1,
      explanation:
        "Na filtração simples, o meio poroso (papel de filtro) permite a passagem da fase líquida (filtrado) e retém as partículas sólidas maiores (resíduo)."
    },
    {
      id: "tq2",
      methodId: "destilacao",
      category: "Mistura Homogênea",
      question:
        "Um técnico precisa recuperar água pura a partir de uma solução homogênea de água com sal dissolvido (salmoura), sem perder o vapor para o ambiente. Qual aparelhagem ele deve montar?",
      options: [
        "Balão de destilação conectado a um condensador de Liebig",
        "Funil de bromo com registro inferior",
        "Peneira com malha de 2,5 mm",
        "Ímã em ferradura sobre placa de porcelana"
      ],
      answerIndex: 0,
      explanation:
        "A destilação simples vaporiza a água no balão aquecido e utiliza o condensador resfriado com água fria para transformar o vapor novamente em líquido puro."
    },
    {
      id: "tq3",
      methodId: "destilacao",
      category: "Ponto de Ebulição",
      question:
        "Ao separar acetona (PE = 56 °C) e água (PE = 100 °C) em um destilador, o que acontece se o aluno aquecer a mistura a 108 °C?",
      options: [
        "Apenas a acetona congela no condensador",
        "O sal cristaliza instantaneamente no erlenmeyer",
        "Os dois líquidos fervem juntos e a água contamina o destilado",
        "O papel de filtro se rompe por excesso de pressão"
      ],
      answerIndex: 2,
      explanation:
        "Acima de 100 °C, tanto a acetona quanto a água entram em ebulição simultaneamente, misturando os vapores e reduzindo drasticamente a pureza do destilado."
    },
    {
      id: "tq4",
      methodId: "magnetica",
      category: "Propriedade Magnética",
      question:
        "Um recipiente contém enxofre amarelo em pó misturado acidentalmente com limalha de ferro. Qual é o método mais rápido e eficiente para separá-los?",
      options: [
        "Decantação em funil de bromo",
        "Separação magnética (imantação) usando um ímã",
        "Evaporação ao sol em salina",
        "Centrifugação em tubos Falcon"
      ],
      answerIndex: 1,
      explanation:
        "O ferro é um metal ferromagnético fortemente atraído pelo campo do ímã, enquanto o enxofre em pó não sofre atração magnética e permanece na placa."
    },
    {
      id: "tq5",
      methodId: "centrifugacao",
      category: "Segurança no Rotor",
      question:
        "Antes de ligar uma centrífuga de laboratório com 6 posições numeradas (1 a 6), qual é a regra de ouro de segurança para equilibrar dois tubos Falcon de 9 mL?",
      options: [
        "Colocar os dois tubos lado a lado nas posições 1 e 2",
        "Colocar um tubo de 9 mL na posição 1 e outro de 4 mL na posição 4",
        "Colocar os dois tubos de mesmo volume (9 mL) em posições diametralmente opostas, como 1 e 4",
        "Deixar apenas um tubo no rotor para diminuir o peso total"
      ],
      answerIndex: 2,
      explanation:
        "O rotor gira a milhares de RPM: tubos de mesma massa precisam estar em lados exatamente opostos (1–4, 2–5 ou 3–6) para cancelar a força centrífuga lateral e evitar vibração perigosa."
    },
    {
      id: "tq6",
      methodId: "centrifugacao",
      category: "Análises Clínicas",
      question:
        "Após centrifugar uma amostra de sangue em laboratório clínico, observamos o plasma amarelo no topo e os glóbulos vermelhos no fundo do tubo. Isso ocorre porque:",
      options: [
        "As hemácias são mais densas e sedimentam primeiro sob alta aceleração centrífuga",
        "O plasma entra em ebulição antes das células sanguíneas",
        "O ímã da centrífuga puxa apenas o plasma para cima",
        "As células atravessam os poros do tubo plástico"
      ],
      answerIndex: 0,
      explanation:
        "A centrifugação acelera a decantação: os elementos figurados (hemácias), por terem maior densidade, migram para o fundo cônico do tubo Falcon."
    },
    {
      id: "tq7",
      methodId: "decantacao",
      category: "Líquidos Imiscíveis",
      question:
        "Em um funil de bromo contendo água (densidade 1,0 g/cm³) e óleo de cozinha (densidade 0,9 g/cm³), qual fase sai primeiro ao abrir a torneira inferior?",
      options: [
        "O óleo, por ser mais viscoso",
        "A água, porque é mais densa e se acumula na camada inferior",
        "Os dois saem juntos em qualquer situação",
        "Nenhum líquido escoa sem aquecimento"
      ],
      answerIndex: 1,
      explanation:
        "Como água e óleo são imiscíveis e a água possui maior densidade, ela afunda para a parte inferior do funil de decantação, devendo a torneira ser fechada exatamente antes do óleo escoar."
    },
    {
      id: "tq8",
      methodId: "evaporacao",
      category: "Mistura Homogênea",
      question:
        "Nas salinas do litoral brasileiro, a água do mar é colocada em tanques rasos expostos ao sol e ao vento para obtenção do sal de cozinha. Esse processo baseia-se na:",
      options: [
        "Evaporação do solvente líquido e cristalização do sal sólido",
        "Filtração do sal dissolvido através da areia",
        "Separação magnética dos íons de sódio",
        "Peneiração dos cristais ainda dissolvidos na água"
      ],
      answerIndex: 0,
      explanation:
        "O calor solar e a ventilação aumentam a velocidade com que a água passa para o estado gasoso (evaporação), deixando os cristais de cloreto de sódio sólidos no fundo."
    },
    {
      id: "tq9",
      methodId: "evaporacao",
      category: "Fatores Físicos",
      question:
        "Por que a evaporação de uma salmoura é muito lenta na temperatura ambiente e acelera quando aumentamos tanto o aquecimento quanto a ventilação sobre a cápsula?",
      options: [
        "Porque o calor dá energia cinética às moléculas de água e o vento renova o ar úmido sobre a superfície",
        "Porque o vento esfria o sal até ele virar líquido",
        "Porque a cápsula de porcelana absorve todo o cloreto de sódio",
        "Porque o ar sopra os cristais de sal para fora do líquido"
      ],
      answerIndex: 0,
      explanation:
        "Aumentar a temperatura fornece energia para as moléculas da superfície vencerem a atração líquida, e o vento remove o vapor acumulado, facilitando a vaporização."
    },
    {
      id: "tq10",
      methodId: "peneiracao",
      category: "Granulometria",
      question:
        "Na construção civil na Bahia, um pedreiro utiliza uma tela inclinada para separar areia fina de pedras de cascalho. Qual é a condição essencial para a peneira funcionar?",
      options: [
        "A malha deve ter furos menores que os grãos de areia fina",
        "A malha deve ter abertura intermediária: maior que a areia fina e menor que o cascalho",
        "A malha deve ser enorme para tudo atravessar rápido",
        "É obrigatório aquecer a areia até 100 °C"
      ],
      answerIndex: 1,
      explanation:
        "Na peneiração (tamisação), os furos da tela precisam permitir a passagem do sólido menor (areia fina) e bloquear o sólido de maior granulometria (cascalho)."
    },
    {
      id: "tq11",
      methodId: "catacao",
      category: "Separação Manual",
      question:
        "Antes de cozinhar o feijão, separar manualmente com as mãos ou com uma pinça as pedrinhas e grãos estragados é um exemplo clássico de:",
      options: [
        "Levigação",
        "Flotação",
        "Catação",
        "Destilação fracionada"
      ],
      answerIndex: 2,
      explanation:
        "A catação é a separação mecânica mais simples para misturas heterogêneas de sólidos com tamanho, forma ou cor facilmente distinguíveis a olho nu."
    },
    {
      id: "tq12",
      methodId: "filtracao",
      category: "Vocabulário Científico",
      question:
        "Ao concluir uma filtração simples de água barrenta em laboratório, como são chamados, respectivamente, a lama retida no papel e a água limpa no erlenmeyer?",
      options: [
        "Destilado e condensado",
        "Resíduo e filtrado",
        "Plasma e hemácia",
        "Salmoura e soluto"
      ],
      answerIndex: 1,
      explanation:
        "O material sólido retido nos poros do filtro é o resíduo, enquanto o líquido límpido recolhido no frasco inferior é chamado de filtrado."
    },
    {
      id: "tq13",
      methodId: "destilacao",
      category: "Comparação de Métodos",
      question:
        "Qual é a principal vantagem da destilação simples em comparação com a evaporação ao ar livre ao separar água e sal?",
      options: [
        "Na destilação simples recuperamos tanto o sal quanto a água líquida pura no coletor",
        "A destilação não utiliza calor nem vidraria",
        "Na evaporação toda a água volta em estado líquido automaticamente",
        "A destilação só serve para misturas heterogêneas de pedras"
      ],
      answerIndex: 0,
      explanation:
        "Na evaporação ao ar livre, a água se perde para a atmosfera como vapor; já na destilação simples, o condensador liquefaz o vapor e permite recuperar a água destilada pura."
    },
    {
      id: "tq14",
      methodId: "decantacao",
      category: "Tratamento de Água",
      question:
        "Em uma Estação de Tratamento de Água (ETA), antes de passar pelos filtros de areia, a água com flocos de sujeira fica em repouso em grandes tanques para que as partículas pesadas afundem pela gravidade. Esse processo é a:",
      options: [
        "Separação magnética",
        "Decantação sólido–líquido (sedimentação)",
        "Catação automática",
        "Evaporação solar"
      ],
      answerIndex: 1,
      explanation:
        "A decantação também separa misturas sólido–líquido deixando o sistema em repouso para que o sólido mais denso se deposite no fundo do tanque pela ação da gravidade."
    }
  ],

  visualQuestions: [
    {
      id: "vq1",
      prompt: "Qual das 4 ilustrações abaixo representa a Filtração Simples (meio poroso)?",
      correctMethodId: "filtracao",
      options: ["filtracao", "decantacao", "destilacao", "peneiracao"],
      explanation:
        "A filtração simples utiliza funil com papel de filtro apoiado sobre um erlenmeyer para reter sólidos insolúveis e deixar passar o líquido."
    },
    {
      id: "vq2",
      prompt: "Qual destas montagens de laboratório realiza a Destilação Simples?",
      correctMethodId: "destilacao",
      options: ["evaporacao", "destilacao", "filtracao", "centrifugacao"],
      explanation:
        "A destilação simples é facilmente reconhecida pelo balão aquecido com termômetro acoplado ao condensador inclinado e erlenmeyer coletor."
    },
    {
      id: "vq3",
      prompt: "Um aluno precisa separar água e óleo de cozinha usando a diferença de densidade. Qual aparelhagem ele deve escolher?",
      correctMethodId: "decantacao",
      options: ["magnetica", "filtracao", "decantacao", "evaporacao"],
      explanation:
        "O funil de decantação (funil de bromo) possui uma torneira na base que permite escoar a água mais densa mantendo o óleo menos denso no interior."
    },
    {
      id: "vq4",
      prompt: "Em qual imagem está representada a Separação Magnética (imantação)?",
      correctMethodId: "magnetica",
      options: ["catacao", "magnetica", "peneiracao", "centrifugacao"],
      explanation:
        "Na separação magnética, um ímã em U atrai fragmentos ferromagnéticos (como limalha de ferro), isolando-os de materiais não magnéticos como o enxofre."
    },
    {
      id: "vq5",
      prompt: "Qual equipamento abaixo acelera a sedimentação de glóbulos vermelhos e plasma sanguíneo por rotação rápida?",
      correctMethodId: "centrifugacao",
      options: ["centrifugacao", "destilacao", "magnetica", "decantacao"],
      explanation:
        "A centrífuga gira tubos balanceados em alta velocidade, multiplicando a força de sedimentação das partículas mais densas para o fundo dos tubos."
    },
    {
      id: "vq6",
      prompt: "Qual imagem mostra a Evaporação utilizada para cristalizar sal a partir da salmoura?",
      correctMethodId: "evaporacao",
      options: ["filtracao", "evaporacao", "peneiracao", "destilacao"],
      explanation:
        "Na evaporação, o líquido em uma cápsula de porcelana ou tanque raso passa lentamente para o estado gasoso, deixando cristais sólidos no fundo."
    },
    {
      id: "vq7",
      prompt: "Para separar areia fina de cascalho por diferença no tamanho dos grãos (granulometria), qual instrumento devemos utilizar?",
      correctMethodId: "peneiracao",
      options: ["catacao", "filtracao", "peneiracao", "magnetica"],
      explanation:
        "A peneiração (tamisação) utiliza uma malha metálica ou de náilon cujos poros deixam passar os grãos finos e retêm as pedras maiores."
    },
    {
      id: "vq8",
      prompt: "Qual imagem representa a Catação manual com auxílio de pinça ou das mãos?",
      correctMethodId: "catacao",
      options: ["peneiracao", "catacao", "magnetica", "evaporacao"],
      explanation:
        "Na catação, pedrinhas ou impurezas visíveis são recolhidas manualmente ou com pinça de uma bandeja de triagem."
    },
    {
      id: "vq9",
      prompt: "Qual das 4 ilustrações mostra um processo de separação de MISTURA HOMOGÊNEA sem precisar condensar o vapor?",
      correctMethodId: "evaporacao",
      options: ["evaporacao", "filtracao", "catacao", "decantacao"],
      explanation:
        "A água com sal dissolvido (salmoura) é uma mistura homogênea; na evaporação, a água vaporiza para o ambiente e o sal cristaliza na cápsula."
    },
    {
      id: "vq10",
      prompt: "Qual montagem utiliza água fria circulando ao redor de um tubo de vidro inclinado para transformar vapor em líquido?",
      correctMethodId: "destilacao",
      options: ["decantacao", "centrifugacao", "destilacao", "filtracao"],
      explanation:
        "Esse tubo inclinado com camisa de água fria é o condensador de Liebig, peça central da destilação simples."
    }
  ],

  wordSearchBank: [
    {
      word: "FILTRACAO",
      display: "Filtração",
      clue: "Retém sólidos insolúveis em papel poroso enquanto o líquido atravessa."
    },
    {
      word: "DESTILACAO",
      display: "Destilação",
      clue: "Separa misturas homogêneas por diferença de ponto de ebulição com condensador."
    },
    {
      word: "MAGNETICA",
      display: "Magnética",
      clue: "Separação que utiliza um ímã para atrair metais como limalha de ferro."
    },
    {
      word: "CENTRIFUGA",
      display: "Centrífuga",
      clue: "Equipamento rotativo de alta rotação que exige tubos iguais em lados opostos."
    },
    {
      word: "DECANTACAO",
      display: "Decantação",
      clue: "Separa líquidos imiscíveis (água e óleo) por diferença de densidade."
    },
    {
      word: "EVAPORACAO",
      display: "Evaporação",
      clue: "Vaporiza o líquido sob calor e vento para cristalizar o sal nas salinas."
    },
    {
      word: "PENEIRACAO",
      display: "Peneiração",
      clue: "Também chamada de tamisação; separa areia fina de cascalho por malha."
    },
    {
      word: "CATACAO",
      display: "Catação",
      clue: "Escolha manual de impurezas visíveis usando as mãos ou pinça."
    },
    {
      word: "CONDENSADOR",
      display: "Condensador",
      clue: "Vidraria resfriada com água fria que liquefaz o vapor na destilação."
    },
    {
      word: "DENSIDADE",
      display: "Densidade",
      clue: "Propriedade que faz a água ficar abaixo do óleo no funil de bromo."
    },
    {
      word: "FILTRADO",
      display: "Filtrado",
      clue: "Nome científico do líquido limpo que atravessa o papel de filtro."
    },
    {
      word: "RESIDUO",
      display: "Resíduo",
      clue: "Material sólido que fica retido no papel de filtro após a filtração."
    },
    {
      word: "SALMOURA",
      display: "Salmoura",
      clue: "Mistura homogênea formada por água e sal de cozinha dissolvido."
    },
    {
      word: "FALCON",
      display: "Falcon",
      clue: "Tubo cônico graduado de tampa azul encaixado no rotor da centrífuga."
    }
  ],

  hangmanBank: [
    {
      word: "DESTILACAO",
      display: "Destilação",
      categoryHint: "Mistura Homogênea",
      clue: "Separa componentes com pontos de ebulição diferentes, condensando o vapor em líquido puro.",
      explanation:
        "Na destilação simples, aquecemos a mistura até a ebulição do componente mais volátil e resfriamos o vapor no condensador."
    },
    {
      word: "FILTRACAO",
      display: "Filtração",
      categoryHint: "Mistura Heterogênea",
      clue: "Usa um funil com papel poroso para separar pedrinhas ou pó de café de um líquido.",
      explanation:
        "As partículas sólidas maiores ficam retidas nos poros do filtro (resíduo) e a água limpa escoa para o erlenmeyer (filtrado)."
    },
    {
      word: "CENTRIFUGACAO",
      display: "Centrifugação",
      categoryHint: "Alta Rotação",
      clue: "Método usado em exames de sangue que separa plasma e hemácias girando tubos balanceados.",
      explanation:
        "A rotação em milhares de RPM multiplica a força sobre as partículas mais densas, acelerando a sedimentação."
    },
    {
      word: "DECANTACAO",
      display: "Decantação",
      categoryHint: "Funil de Bromo",
      clue: "Separa líquidos que não se misturam, como água e óleo, aproveitando a diferença de densidade.",
      explanation:
        "Com a torneira do funil de bromo, escoamos a camada inferior mais densa (água) e retemos a superior (óleo)."
    },
    {
      word: "EVAPORACAO",
      display: "Evaporação",
      categoryHint: "Salinas e Cristalização",
      clue: "Passagem lenta do líquido para gás acelerada por calor solar e ventilação para obter sal.",
      explanation:
        "Muito usada nas salinas para recuperar cloreto de sódio sólido a partir da água do mar."
    },
    {
      word: "PENEIRACAO",
      display: "Peneiração",
      categoryHint: "Tamisação",
      clue: "Separa sólidos de tamanhos diferentes passando a mistura por uma tela com furos padronizados.",
      explanation:
        "A abertura da malha deve ser maior que a areia fina e menor que o cascalho para haver separação eficiente."
    },
    {
      word: "CATACAO",
      display: "Catação",
      categoryHint: "Triagem Manual",
      clue: "Método simples do dia a dia para remover pedrinhas misturadas aos grãos de feijão.",
      explanation:
        "Baseia-se na identificação visual (cor, tamanho e formato) e retirada manual ou com pinça."
    },
    {
      word: "CONDENSADOR",
      display: "Condensador",
      categoryHint: "Vidraria de Destilação",
      clue: "Tubo inclinado envolvido por água fria circulante que resfria o vapor até virar gotas líquidas.",
      explanation:
        "Sem o condensador ligado com água fria, o vapor escapa para o ambiente sem ser recolhido no erlenmeyer."
    },
    {
      word: "ERLENMEYER",
      display: "Erlenmeyer",
      categoryHint: "Vidraria de Laboratório",
      clue: "Frasco de vidro em formato cônico com boca estreita usado para recolher líquidos filtrados ou destilados.",
      explanation:
        "Seu formato cônico reduz respingos e facilita a agitação segura de soluções líquidas no laboratório."
    },
    {
      word: "SALMOURA",
      display: "Salmoura",
      categoryHint: "Solução Aquosa",
      clue: "Nome dado à mistura homogênea de água com grande quantidade de sal dissolvido.",
      explanation:
        "Pode ser separada por evaporação (para obter apenas o sal) ou destilação simples (para recuperar água e sal)."
    },
    {
      word: "DENSIDADE",
      display: "Densidade",
      categoryHint: "Propriedade Física",
      clue: "Relação entre massa e volume que determina qual líquido afunda e qual flutua na decantação.",
      explanation:
        "A água (1,0 g/cm³) tem maior densidade que o óleo (~0,9 g/cm³) e por isso ocupa a camada inferior."
    },
    {
      word: "MAGNETICA",
      display: "Magnética",
      categoryHint: "Uso de Ímã",
      clue: "Tipo de separação que atrai limalha de ferro misturada ao enxofre sem afetar o pó amarelo.",
      explanation:
        "Aproveita a propriedade ferromagnética do ferro, níquel ou cobalto frente a um campo magnético."
    }
  ]
};
