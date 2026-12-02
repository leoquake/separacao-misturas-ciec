/**
 * Base Didática — Métodos de Separação de Misturas (CIEC)
 */
window.SEPARATION_METHODS = [
  {
    id: "filtracao",
    title: "Filtração Simples",
    subtitle: "Separa sólidos insolúveis de líquidos usando um meio poroso.",
    category: "heterogenea",
    categoryLabel: "Mistura Heterogênea",
    cardBg: "#eef5ff",
    featured: true,
    summary:
      "A filtração simples é utilizada para separar misturas heterogêneas formadas por um componente sólido não dissolvido disperso em um líquido (como água com areia ou pedrinhas).",
    principle:
      "Diferença no tamanho das partículas: os poros do papel de filtro permitem a passagem das moléculas do líquido (filtrado), mas retêm as partículas sólidas maiores (resíduo).",
    materials: [
      "Béquer com a mistura (ex.: água e pedras/areia)",
      "Funil de vidro ou plástico",
      "Papel de filtro dobrado em cone",
      "Erlenmeyer ou frasco coletor + suporte universal"
    ],
    steps: [
      "Dobre o papel de filtro em cone e encaixe-o no interior do funil.",
      "Umedeça levemente o papel para que ele adira às paredes do funil.",
      "Posicione o funil sobre o erlenmeyer.",
      "Despeje lentamente a mistura do béquer: o sólido fica retido no filtro e a água limpa escoa para baixo."
    ],
    safetyNote:
      "Não encha o funil acima da borda do papel de filtro para evitar que partículas sólidas passem por trás do papel.",
    dailyExamples: [
      "Preparo do café coado no filtro de papel ou pano",
      "Filtros de barro e purificadores de água domésticos",
      "Aspirador de pó (filtração sólido–gás)"
    ]
  },
  {
    id: "destilacao",
    title: "Destilação Simples",
    subtitle: "Separa componentes por diferença de ponto de ebulição com condensação.",
    category: "homogenea",
    categoryLabel: "Mistura Homogênea",
    cardBg: "#f2fbf7",
    featured: true,
    summary:
      "A destilação simples separa misturas homogêneas entre sólido e líquido (como água e sal) ou líquidos com pontos de ebulição bem distintos, recuperando o líquido vaporizado em estado puro.",
    principle:
      "Diferença nos Pontos de Ebulição (PE): ao aquecer a mistura de forma controlada, o componente mais volátil (menor PE) vaporiza primeiro, percorre o condensador resfriado e volta ao estado líquido.",
    materials: [
      "Balão de destilação e manta aquecedora / bico de Bunsen",
      "Termômetro acoplado à saída de vapor",
      "Condensador de Liebig com circulação de água fria",
      "Erlenmeyer coletor para o destilado"
    ],
    steps: [
      "Coloque a mistura no balão de destilação e ligue a água fria no condensador.",
      "Aqueça gradualmente acompanhando a temperatura no termômetro.",
      "Mantenha a temperatura acima do PE do componente mais volátil e abaixo do PE da água (quando separar solventes).",
      "O vapor resfria no condensador e goteja puro no frasco coletor."
    ],
    safetyNote:
      "Nunca ultrapasse o ponto de ebulição do segundo líquido ao separar dois solventes miscíveis; caso contrário, ambos ferverão juntos e contaminarão o destilado!",
    dailyExamples: [
      "Produção de água destilada para baterias e laboratórios",
      "Dessalinização térmica da água do mar",
      "Produção artesanal de álcool e óleos essenciais"
    ]
  },
  {
    id: "magnetica",
    title: "Separação Magnética",
    subtitle: "Atrai materiais ferromagnéticos com auxílio de um ímã.",
    category: "heterogenea",
    categoryLabel: "Mistura Heterogênea",
    cardBg: "#fff1f2",
    featured: false,
    summary:
      "Também chamada de imantação, a separação magnética separa dois ou mais sólidos quando pelo menos um deles apresenta propriedades magnéticas (ferro, níquel ou cobalto).",
    principle:
      "Propriedade magnética (ferromagnetismo): o campo magnético gerado pelo ímã atrai apenas as partículas metálicas ferromagnéticas, deixando intactos materiais como enxofre, areia ou plástico.",
    materials: [
      "Ímã permanente (em barra ou em U) ou eletroímã",
      "Recipiente raso com a mistura (ex.: limalha de ferro + enxofre em pó)",
      "Bandeja separada para recolher o material atraído"
    ],
    steps: [
      "Espalhe a mistura sólida sobre uma bandeja ou folha limpa.",
      "Aproxime o ímã e faça movimentos contínuos logo acima da mistura.",
      "As limalhas de ferro saltarão em direção aos polos do ímã.",
      "Transfira o ferro aderido ao ímã para outro recipiente até restar apenas o enxofre puro."
    ],
    safetyNote:
      "Limalha de ferro pode conter pontas muito finas; utilize sempre óculos de proteção e nunca leve as mãos com resíduos aos olhos.",
    dailyExamples: [
      "Eletroímãs gigantes separando sucata metálica em ferros-velhos",
      "Separação de latas de aço em cooperativas de reciclagem",
      "Remoção de fragmentos metálicos na indústria de alimentos"
    ]
  },
  {
    id: "centrifugacao",
    title: "Centrifugação",
    subtitle: "Acelera a decantação por rotação com rigoroso balanceamento de massa.",
    category: "heterogenea",
    categoryLabel: "Mistura Heterogênea",
    cardBg: "#f5f3ff",
    featured: false,
    summary:
      "A centrifugação utiliza um rotor em alta velocidade para acelerar a separação de partículas muito finas ou coloidais suspensas em um líquido, como ocorre no exame de sangue.",
    principle:
      "Diferença de densidade sob aceleração centrífuga: ao girar rapidamente, os componentes mais densos (hemácias) são empurrados para o fundo do tubo Falcon, enquanto os menos densos (plasma) permanecem na parte superior.",
    materials: [
      "Centrífuga de bancada com rotor numerado",
      "Tubos Falcon graduados com amostras (ex.: sangue)",
      "Balança ou medição precisa de volume para pareamento"
    ],
    steps: [
      "Compare o volume/peso de cada tubo Falcon antes de inseri-los.",
      "Selecione pares de tubos com o MESMO volume (peso igual).",
      "Posicione os tubos iguais em encaixes DIAMETRALMENTE OPOSTOS do rotor (ex.: posições 1 e 4, 2 e 5 ou 3 e 6).",
      "Feche a tampa e ligue o equipamento para separar plasma e hemácias."
    ],
    safetyNote:
      "REGRA DE OURO DA CENTRÍFUGA: Nunca ligue com apenas 1 tubo, volumes diferentes ou posições não opostas! O desequilíbrio gera vibração violenta, podendo quebrar os tubos e danificar o rotor.",
    dailyExamples: [
      "Análises clínicas para separar plasma e células do sangue",
      "Separação da nata (gordura) do leite na indústria de laticínios",
      "Etapa de centrifugação na máquina de lavar roupas"
    ]
  },
  {
    id: "decantacao",
    title: "Decantação (Funil de Bromo)",
    subtitle: "Separa líquidos imiscíveis com densidades diferentes.",
    category: "heterogenea",
    categoryLabel: "Mistura Heterogênea",
    cardBg: "#fffbeb",
    featured: false,
    summary:
      "A decantação líquida em funil de separação (funil de bromo) permite separar dois líquidos que não se misturam entre si, como água e óleo.",
    principle:
      "Diferença de densidade e imiscibilidade: em repouso, o líquido mais denso (água) acumula-se na camada inferior e o menos denso (óleo) flutua na camada superior.",
    materials: [
      "Funil de decantação (funil de bromo) com torneira",
      "Suporte universal com argola",
      "Béqueres para recolher as fases separadas"
    ],
    steps: [
      "Coloque a mistura no funil de decantação e aguarde o repouso até as duas camadas ficarem bem nítidas.",
      "Retire a tampa superior do funil para equilibrar a pressão atmosférica.",
      "Abra a torneira com cuidado para escoar a água (fase inferior) no béquer.",
      "Feche a torneira exatamente quando a linha divisória entre água e óleo atingir o registro."
    ],
    safetyNote:
      "Ao abrir a torneira próximo à interface entre os dois líquidos, diminua o fluxo para gota a gota e garanta precisão na separação.",
    dailyExamples: [
      "Separação de água contaminada com óleo em oficinas e navios",
      "Caixas separadoras de água e óleo em postos de combustível",
      "Separação do azeite ou gordura de caldos culinários"
    ]
  },
  {
    id: "evaporacao",
    title: "Evaporação",
    subtitle: "Vaporiza o solvente líquido para recuperar o sólido dissolvido.",
    category: "homogenea",
    categoryLabel: "Mistura Homogênea",
    cardBg: "#ecfeff",
    featured: false,
    summary:
      "A evaporação consiste em deixar ou aquecer uma mistura homogênea sólido–líquido em recipiente aberto até que todo o líquido passe para o estado gasoso, restando apenas o sólido cristalizado.",
    principle:
      "Mudança de estado físico (vaporização lenta ou assistida): apenas o solvente volátil evapora para a atmosfera, enquanto o soluto sólido não volátil permanece no recipiente.",
    materials: [
      "Cápsula de porcelana ou tanque raso de grande área superficial",
      "Fonte de calor suave (radiação solar ou chapa aquecedora)",
      "Mistura homogênea (ex.: água com sal dissolvido)"
    ],
    steps: [
      "Despeje a solução salina em uma cápsula rasa para aumentar a superfície de contato.",
      "Aplique calor moderado (ou exponha ao sol e vento).",
      "Observe a formação de vapor d'água e o aumento da concentração.",
      "Ao evaporar todo o líquido, os cristais brancos de sal ficam depositados no fundo."
    ],
    safetyNote:
      "Diferente da destilação, na evaporação o solvente líquido se perde para o ar. Use este método apenas quando o objetivo for obter o sólido.",
    dailyExamples: [
      "Obtenção do sal marinho em salinas à beira-mar",
      "Secagem de roupas no varal ao sol e ao vento",
      "Concentração de caldos e xaropes na cozinha"
    ]
  },
  {
    id: "peneiracao",
    title: "Peneiração (Tamisação)",
    subtitle: "Separa sólidos de diferentes tamanhos usando uma malha.",
    category: "heterogenea",
    categoryLabel: "Mistura Heterogênea",
    cardBg: "#f0fdf4",
    featured: false,
    summary:
      "A peneiração (ou tamisação) é usada para separar misturas heterogêneas formadas por sólidos granulados com tamanhos de grãos visivelmente diferentes.",
    principle:
      "Diferença de granulometria (tamanho dos grãos): a malha da peneira possui aberturas padronizadas que deixam passar os grãos menores e retêm os fragmentos maiores.",
    materials: [
      "Peneira (tamis) com abertura de malha adequada",
      "Recipiente inferior para coletar a fração fina",
      "Mistura sólida heterogênea (ex.: areia fina + cascalho)"
    ],
    steps: [
      "Escolha uma peneira cuja malha seja maior que os grãos finos e menor que as pedras.",
      "Despeje a mistura sobre a tela da peneira.",
      "Agite lateralmente em movimentos contínuos de vaivém.",
      "A areia fina cairá para o recipiente abaixo, enquanto o cascalho ficará retido na tela."
    ],
    safetyNote:
      "A escolha da malha é essencial: uma tela fina demais retém tudo; uma tela grossa demais deixa passar tanto a areia quanto as pedras.",
    dailyExamples: [
      "Peneiramento da areia em obras da construção civil",
      "Peneiração da farinha de trigo ou fubá na confeitaria",
      "Classificação de grãos de café e sementes por tamanho"
    ]
  },
  {
    id: "catacao",
    title: "Catação",
    subtitle: "Separação manual ou com pinça de sólidos facilmente visíveis.",
    category: "heterogenea",
    categoryLabel: "Mistura Heterogênea",
    cardBg: "#fdf4ff",
    featured: false,
    summary:
      "A catação é o método mecânico mais simples de separação: consiste em recolher diretamente com as mãos ou com uma pinça os fragmentos sólidos indesejados de uma mistura.",
    principle:
      "Diferença visual de forma, cor e tamanho entre partículas sólidas suficientemente grandes para serem identificadas e pinçadas individualmente.",
    materials: [
      "Bandeja ou superfície clara bem iluminada",
      "Pinça de laboratório ou luvas limpas",
      "Frasco de descarte para impurezas"
    ],
    steps: [
      "Espalhe a mistura em camada fina sobre uma bandeja clara.",
      "Identifique visualmente os corpos estranhos (pedrinhas, gravetos, grãos defeituosos).",
      "Use a pinça para retirar cada impureza e transferi-la ao recipiente de descarte.",
      "Repita até atingir 100% de pureza na amostra."
    ],
    safetyNote:
      "Em laboratório, utilize sempre pinça ou espátula — nunca manuseie amostras desconhecidas diretamente com as mãos desprotegidas.",
    dailyExamples: [
      "Escolher feijão ou arroz antes do cozimento",
      "Triagem manual de materiais recicláveis em esteiras",
      "Separação de folhas secas ou pedrinhas em colheitas"
    ]
  }
];
