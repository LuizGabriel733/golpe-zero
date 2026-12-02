/**
 * parenteFalso.ts — ROTEIRO da Fase 1 (mensagem de parente falso).
 *
 * Este arquivo guarda apenas o CONTEÚDO da simulação (textos das mensagens,
 * opções de resposta e orientações do assistente). Nenhum código de tela fica
 * aqui: assim, dá para mudar o diálogo sem mexer no visual.
 *
 * ATENÇÃO (importante para o áudio): o assistente lê em voz alta os campos
 * "titulo", "texto" e "dica" de cada orientação. Se você mudar esses textos,
 * o áudio do assistente muda junto. Os campos "titulo"/"texto"/"dica" também
 * podem ter um "audioUrl" (arquivo MP3) — ver src/hooks/useNarracao.js.
 *
 * COMO A CONVERSA FUNCIONA (roteiro em forma de "árvore"):
 * - CONTATO ............... dados do falso parente mostrados no cabeçalho do chat.
 * - ORIENTACAO_INICIAL .... primeira explicação do assistente (aponta para a
 *                           primeira etapa da conversa em "proximaEtapa").
 * - TOTAL_SITUACOES ....... quantas decisões cabem no caminho mais longo.
 * - ETAPAS ................ cada etapa da conversa, guardada por um "id".
 *
 * Cada ETAPA tem:
 * - mensagens: o que o golpista escreve.
 * - pergunta : a chamada para o usuário decidir.
 * - opcoes   : as respostas possíveis. Cada opção tem:
 *    - rotulo           : texto do botão que o usuário toca.
 *    - mensagemEnviada  : texto que aparece como mensagem enviada pelo usuário.
 *    - reacao           : lista de respostas que o golpista dá em seguida.
 *    - tipo             : 'seguro' | 'risco' | 'atencao' (usado pelo assistente).
 *    - orientacao       : explicação educativa mostrada depois da escolha.
 *    - proximaEtapa     : id da próxima etapa, OU
 *      desfecho         : efeitos do fim da conversa (quando a escolha encerra
 *                         a simulação). O desfecho pode ter:
 *                         - alerta       : aviso vermelho na tela do celular.
 *                         - notificacao  : aviso que aparece no topo da tela.
 *                         - avatarOculto : true esconde a foto do contato.
 *
 * Toda escolha é educativa: nenhuma opção "trava" o usuário. As opções seguras
 * levam a um desfecho de sucesso; a opção de risco mostra o que teria acontecido.
 */

/** Dados do contato fictício exibidos no topo da conversa. */
export const CONTATO = {
  // Como um número ainda não salvo na agenda aparece no aplicativo.
  nome: '+55 (11) 91234-5678',
  // Foto de perfil fictícia (imagem gerada; nenhuma pessoa real é usada).
  // Quando o contato bloqueia o usuário, o avatar volta à imagem padrão.
  foto: 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=retrato%20de%20perfil%20realista%20de%20um%20homem%20brasileiro%20de%2035%20anos%2C%20sorriso%20amigavel%2C%20camiseta%20cinza%2C%20fundo%20de%20parede%20clara%20desfocada%2C%20foto%20de%20celular%2C%20luz%20natural&image_size=square',
  // Iniciais usadas só quando não há foto (avatar de texto).
  iniciais: '',
  descricao: 'Número não salvo na sua agenda',
  // Número fictício mostrado no cabeçalho (não é um telefone real).
  telefone: '+55 (11) 91234-5678',
  // Texto de "disponibilidade", como nos aplicativos de mensagens.
  disponibilidade: 'online',
};

/** Primeira orientação do assistente, antes de a conversa começar. */
export const ORIENTACAO_INICIAL = {
  tipo: 'dica',
  titulo: 'Vamos praticar com calma',
  texto:
    'Nesta etapa você recebe mensagens de um número novo dizendo ser da sua família. Nada aqui é real: é uma conversa inventada, só para você treinar.',
  dica: 'Leia as mensagens com atenção e toque na resposta que parecer mais segura para você.',
  avancar: true, // ao clicar em Continuar, a conversa começa.
  final: false, // ainda não é o fim da fase.
  proximaEtapa: 'turno-1', // id da primeira etapa da conversa.
};

/** Texto educativo usado quando o usuário escreve com as próprias palavras. */
export const ORIENTACAO_TEXTO_LIVRE = {
  tipo: 'dica',
  titulo: 'Muito bem por escrever com suas palavras!',
  texto:
    'Escrever a sua própria resposta é ótimo para treinar. Para continuar a atividade, toque em uma das opções de resposta abaixo.',
  dica: 'Em caso de dúvida, o mais seguro é não enviar dinheiro e confirmar a história com a pessoa por outro caminho.',
  avancar: false, // não avança: o usuário volta a escolher nesta mesma etapa.
  final: false,
};

/** Quantidade de decisões do caminho mais longo (usada no progresso). */
export const TOTAL_SITUACOES = 3;

/**
 * As etapas da Fase 1. Cada etapa é um ponto da conversa; as opções dizem
 * para onde ir depois (próxima etapa ou um desfecho).
 */
export const ETAPAS = {
  /* --- Turno 1: a abordagem do número novo ------------------------------ */
  'turno-1': {
    mensagens: [
      'Oi, tudo bem? Salva meu número novo aí, o outro deu problema e tive que trocar o chip hoje.',
    ],
    pergunta: 'Como você responde a essa mensagem?',
    opcoes: [
      {
        id: 'aceitar-sem-desconfiar',
        rotulo: 'Aceitar sem desconfiar e perguntar quem é',
        mensagemEnviada: 'Oi! Tudo bem sim. Quem é?',
        reacao: [],
        tipo: 'atencao',
        orientacao: {
          titulo: 'Fique atento: número novo pedindo para ser salvo',
          texto:
            'Quem manda mensagem de um número novo e já pede para você salvar o contato costuma estar preparando um golpe. É assim que o criminoso começa a conversa fingindo ser alguém da família.',
          dica: 'Nunca responda a pedidos de dinheiro de um número novo sem confirmar por outro caminho.',
        },
        proximaEtapa: 'turno-2a',
      },
      {
        id: 'desconfiar-pedir-audio',
        rotulo: 'Desconfiar e pedir um áudio para confirmar',
        mensagemEnviada: 'Oi! Tudo bem, mas quem está falando? Manda um áudio pra eu confirmar.',
        reacao: [],
        tipo: 'seguro',
        orientacao: {
          titulo: 'Boa! Você desconfiou de um número desconhecido',
          texto:
            'Desconfiar de um número novo é a atitude certa. Pedir um áudio ajuda, mas atenção: hoje existem vozes falsas feitas por computador. O mais seguro é confirmar a história por outro caminho.',
          dica: 'Desconfie sempre de pedidos que chegam de um número novo, mesmo que a pessoa diga ser da família.',
        },
        proximaEtapa: 'turno-2b',
      },
    ],
  },

  /* --- Turno 2 (caminho A): o golpista se identifica e conta a desculpa -- */
  'turno-2a': {
    mensagens: [
      'Sou eu, seu primo Lucas! Nem te conto a correria que tá aqui hoje...',
      'Meu aplicativo do banco bloqueou porque troquei de aparelho e tô precisando pagar uma conta urgente que vence agora.',
    ],
    pergunta: 'O que você responde?',
    opcoes: [
      {
        id: 'mostrar-disposicao',
        rotulo: 'Se mostrar disposto a ajudar',
        mensagemEnviada: 'Nossa, que chato! Do que você precisa?',
        reacao: [],
        tipo: 'atencao',
        orientacao: {
          titulo: 'Cuidado: a história já tem os sinais do golpe',
          texto:
            'Repare nos elementos: número novo, um "primo" que você não confirmou, o banco bloqueado e uma conta urgente vencendo. Golpistas juntam esses problemas para você agir rápido e sem pensar.',
          dica: 'Urgência e história triste são usadas para você não ter tempo de confirmar quem está falando.',
        },
        proximaEtapa: 'turno-3',
      },
      {
        id: 'pedir-confirmacao',
        rotulo: 'Desconfiar e pedir ligação ou áudio',
        mensagemEnviada: 'Ué, mas por que você não liga do seu número antigo ou manda um áudio?',
        reacao: [],
        tipo: 'seguro',
        orientacao: {
          titulo: 'Muito bem! Você pediu uma confirmação',
          texto:
            'Pedir para a pessoa ligar do número antigo ou mandar um áudio é uma boa atitude. Fique atento à resposta: se ela inventar desculpas para não falar por voz, é sinal de golpe.',
          dica: 'Sempre confirme por outro canal: ligue de volta para o número que você já conhece.',
        },
        proximaEtapa: 'turno-3',
      },
    ],
  },

  /* --- Turno 2 (caminho B): o golpista inventa a desculpa do microfone --- */
  'turno-2b': {
    mensagens: [
      'Poxa, meu microfone tá ruim nesse aparelho reserva, tô te mandando mensagem da loja ainda...',
      'É o Lucas! Tô numa emergência aqui porque troquei de celular e o banco bloqueou meu acesso por 24h. Preciso muito de uma força sua.',
    ],
    pergunta: 'O que você faz?',
    opcoes: [
      {
        id: 'acreditar-no-microfone',
        rotulo: 'Acreditar na desculpa do microfone',
        mensagemEnviada: 'Ah entendi... Qual é o problema?',
        reacao: [],
        tipo: 'atencao',
        orientacao: {
          titulo: 'Atenção: a desculpa do microfone é comum em golpes',
          texto:
            'Golpistas costumam dizer que não podem falar por voz para evitar que você perceba a farsa. A história do microfone ruim e do banco bloqueado é um roteiro pronto.',
          dica: 'Quando a pessoa evita falar por voz, confirme a história com outro familiar antes de ajudar.',
        },
        proximaEtapa: 'turno-3',
      },
      {
        id: 'confirmar-numero-antigo',
        rotulo: 'Insistir em confirmar pelo número antigo',
        mensagemEnviada: 'Vou ligar no seu número antigo primeiro pra confirmar se é você mesmo.',
        reacao: ['Não precisa ligar lá não, o chip já tá cancelado!'],
        tipo: 'seguro',
        orientacao: {
          titulo: 'Excelente! Você decidiu confirmar por outro caminho',
          texto:
            'Ligar para o número antigo é a forma mais segura de descobrir se é mesmo o seu parente. Repare que o golpista tentou impedir a ligação dizendo que o chip foi cancelado: é mais uma desculpa.',
          dica: 'Confirme sempre pelo número que você já conhece. Nunca pelo número que chegou na mensagem.',
        },
        // Desfecho Seguro 1: a confirmação revela a farsa.
        desfecho: {
          id: 'seguro-1',
          avatarOculto: false,
          notificacao:
            'Seu primo verdadeiro atendeu no número antigo e disse que não trocou de celular!',
        },
      },
    ],
  },

  /* --- Turno 3: o pedido do Pix para a conta de terceiros ---------------- */
  'turno-3': {
    mensagens: [
      'Preciso pagar um boleto de R$ 850,00 agora, senão perco o prazo e pago multa. Você consegue fazer um Pix pra mim? Amanhã cedo, assim que o banco liberar meu app, eu já te devolvo tudo certinho!',
      'Ah, como minha conta tá bloqueada, faz direto pra chave Pix do rapaz que tô pagando, é CPF: 123.456.789-00 (Nome: Carlos Eduardo Silva). Me manda o comprovante aqui assim que fizer, por favor!',
    ],
    pergunta: 'Qual é a sua decisão?',
    opcoes: [
      {
        id: 'fazer-pix',
        rotulo: 'Aceitar e fazer o Pix',
        mensagemEnviada: 'Beleza, vou abrir o banco aqui e já te mando o comprovante.',
        reacao: [
          'Show, fico no aguardo! Valeu mesmo por salvar!',
          'Ei, aproveitando que você tá com o app aberto, surgiu outra cobrança aqui de R$ 400,00... Você consegue mandar também? Depois acerto tudo junto.',
        ],
        tipo: 'risco',
        orientacao: {
          titulo: 'Atenção: o dinheiro foi para uma conta laranja',
          texto:
            'O valor foi enviado para o nome de outra pessoa, uma "conta laranja", usada por criminosos para esconder o dinheiro. Depois do Pix o valor quase nunca é devolvido, e o golpista ainda pediu mais dinheiro.',
          dica: 'Se isso acontecer de verdade: avise o banco imediatamente, registre um boletim de ocorrência e conte para a família.',
        },
        // Desfecho Golpe Concluído: alerta vermelho na tela do celular.
        desfecho: {
          id: 'golpe-concluido',
          avatarOculto: true,
          alerta:
            'Você enviou R$ 850,00 para uma conta laranja. O dinheiro não volta. O contato bloqueou você.',
        },
      },
      {
        id: 'recusar-transferencia',
        rotulo: 'Estranhar o nome e recusar transferir',
        mensagemEnviada:
          'Estranho esse Pix no nome de outra pessoa... Não vou transferir sem falar com você por ligação.',
        reacao: ['Poxa, achei que podia contar com você numa emergência... Deixa quieto então.'],
        tipo: 'seguro',
        orientacao: {
          titulo: 'Parabéns! Você evitou o golpe',
          texto:
            'Pix para o nome de outra pessoa é um dos sinais mais claros de golpe. Ao recusar e exigir uma ligação, você se protegeu. Como não conseguiu o dinheiro, o golpista desistiu e bloqueou você.',
          dica: 'Desconfie sempre quando o Pix for para uma chave ou um nome diferente de quem pediu.',
        },
        // Desfecho Seguro 2: o golpista desiste e some.
        desfecho: {
          id: 'seguro-2',
          avatarOculto: true,
          notificacao: 'O contato bloqueou você e apagou a foto de perfil.',
        },
      },
    ],
  },
};
