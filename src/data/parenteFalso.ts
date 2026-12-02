import audioW01 from '../audios/parente_falso/W01.mp3';
import audioW02 from '../audios/parente_falso/W02.mp3';
import audioW03 from '../audios/parente_falso/W03.mp3';
import audioW04 from '../audios/parente_falso/W04.mp3';
import audioW05 from '../audios/parente_falso/W05.mp3';
import audioW06 from '../audios/parente_falso/W06.mp3';
import audioW07 from '../audios/parente_falso/W07.mp3';
import audioW08 from '../audios/parente_falso/W08.mp3';
import audioW09A from '../audios/parente_falso/W09A.mp3';
import audioW09B from '../audios/parente_falso/W09B.mp3';
import audioW09C from '../audios/parente_falso/W09C.mp3';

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
 * podem ter um "audioUrl" (arquivo MP3) — ver src/hooks/useNarracao.ts.
 *
 * COMO A CONVERSA FUNCIONA (roteiro em forma de "árvore"):
 * - CONTATO ............... dados do falso parente mostrados no cabeçalho do chat.
 * - ORIENTACAO_INICIAL .... primeira explicação do assistente (aponta para a
 *                           primeira etapa da conversa em "proximaEtapa").
 * - TOTAL_SITUACOES ....... quantas decisões cabem no caminho mais longo.
 * - ETAPAS ................ cada etapa da conversa, guardada por um "id".
 *
 * Cada ETAPA tem:
 * - dicas    : ids das dicas do assistente (ver DICAS) mostradas com as mensagens.
 * - mensagens: o que o golpista escreve.
 * - pergunta : a chamada para o usuário decidir.
 * - opcoes   : as respostas possíveis. Cada opção tem:
 *    - rotulo           : texto do botão que o usuário toca.
 *    - dicas            : ids das dicas (ver DICAS) mostradas após a escolha.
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

/**
 * Dicas do assistente DURANTE o golpe (W01 a W09C).
 * Cada dica tem o texto (sempre visível) e a gravação em src/audios/parente_falso.
 * Elas aparecem em dois momentos:
 * - "dicas" de uma ETAPA: quando as mensagens do golpista chegam;
 * - "dicas" de uma OPÇÃO: logo depois que o usuário faz aquela escolha.
 */
export const DICAS = {
  W01: {
    titulo: 'Primeiro olhar',
    texto:
      'O número não está salvo na sua agenda, mas a foto parece familiar. Golpistas pegam fotos públicas de redes sociais para parecerem pessoas próximas logo de cara.',
    audio: audioW01,
  },
  W02: {
    titulo: 'Sinal clássico',
    texto:
      'A história de "troquei de chip / o outro deu problema" é a abertura mais comum desse golpe. Repare que ele ainda nem disse o próprio nome para testar se você vai adivinhar.',
    audio: audioW02,
  },
  W03: {
    titulo: 'Ótima iniciativa',
    texto:
      'Pedir um áudio ou vídeo é uma forma rápida de checar se a voz é realmente da pessoa conhecida.',
    audio: audioW03,
  },
  W04: {
    titulo: 'Atenção à coerência',
    texto:
      'Ele inventa um bloqueio repentino no banco para justificar por que não consegue resolver sozinho e criar um clima de emergência.',
    audio: audioW04,
  },
  W05: {
    titulo: 'Desculpa pronta',
    texto:
      'Quando o golpe exige texto, o golpista sempre tenta fugir de áudio ou ligação. Desconfie se houver resistência em falar ao vivo.',
    audio: audioW05,
  },
  W06: {
    titulo: 'Excelente movimento',
    texto:
      'Usar um canal antigo ou já conhecido que você tem salvo é a melhor maneira de confirmar a história antes de agir.',
    audio: audioW06,
  },
  W07: {
    titulo: 'Gatilho de urgência e confiança',
    texto:
      'Prometer devolver "amanhã cedo" ou falar em "multa/prazo vencendo" pressiona você a transferir rápido sem parar para pensar.',
    audio: audioW07,
  },
  W08: {
    titulo: 'ALTO RISCO',
    texto:
      'Transferir dinheiro para o CPF ou conta de um desconhecido em nome de um "fornecedor" ou "rapaz" é um dos maiores sinais de golpe. Na prática, esse dinheiro vai direto para a conta de um golpista ou "laranja".',
    audio: audioW08,
  },
  W09A: {
    titulo: 'Você caiu no golpe!',
    texto:
      'Em situações reais, transferências via Pix costumam ser imediatas e difíceis de recuperar. Assim que perceber a fraude, registre o boletim de ocorrência e acione o MED (Mecanismo Especial de Devolução) do seu banco o mais rápido possível.',
    audio: audioW09A,
  },
  W09B: {
    titulo: 'Insistência do golpista',
    texto:
      'Quando a vítima cede uma vez, é comum o golpista pedir um segundo valor logo em seguida, aproveitando que a guarda já foi baixada.',
    audio: audioW09B,
  },
  W09C: {
    titulo: 'Mandou muito bem!',
    texto:
      'Você evitou o golpe. Confirmar por outro meio já conhecido e não fazer Pix para terceiros sob pressão corta o golpe antes do prejuízo.',
    audio: audioW09C,
  },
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
    dicas: ['W01', 'W02'],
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
        dicas: ['W03'],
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
    dicas: ['W04'],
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
    dicas: ['W05'],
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
        dicas: ['W06', 'W09C'],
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
    dicas: ['W07', 'W08'],
    mensagens: [
      'Preciso pagar um boleto de R$ 850,00 agora, senão perco o prazo e pago multa. Você consegue fazer um Pix pra mim? Amanhã cedo, assim que o banco liberar meu app, eu já te devolvo tudo certinho!',
      'Ah, como minha conta tá bloqueada, faz direto pra chave Pix do rapaz que tô pagando, é CPF: 123.456.789-00 (Nome: Carlos Eduardo Silva). Me manda o comprovante aqui assim que fizer, por favor!',
    ],
    pergunta: 'Qual é a sua decisão?',
    opcoes: [
      {
        id: 'fazer-pix',
        dicas: ['W09A', 'W09B'],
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
        dicas: ['W09C'],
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
