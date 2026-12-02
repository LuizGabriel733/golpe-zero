/**
 * FakeRelative.tsx — Fase 1: conversa fictícia com um "parente falso".
 *
 * Responsabilidade desta página (a LÓGICA da simulação):
 * - Controlar em que momento da conversa o usuário está.
 * - Guardar o histórico de mensagens exibido na tela.
 * - Decidir quando o assistente educativo aparece.
 * - Contar as situações concluídas (progresso) e encerrar a fase.
 *
 * Divisão de trabalho do código (importante para quem for alterar):
 * - Conteúdo/diálogos ....... src/data/parenteFalso.ts  (só textos)
 * - Aparência do chat ....... src/components/SimulacaoMensagens.tsx
 * - Opções de resposta ...... src/components/Decisoes.tsx (painel fora do celular)
 * - Orientações do áudio .... src/components/Assistente.tsx
 * - Dicas durante o golpe ... src/components/DicasGolpe.tsx (áudios W01 a W09C)
 * - Progresso ............... src/components/Progresso.tsx
 *
 * COMO A CONVERSA AVANÇA (roteiro em "árvore"):
 * - Cada etapa tem um id. Cada opção diz para onde ir:
 *   - proximaEtapa: id da próxima etapa; ou
 *   - desfecho: objeto com os efeitos do fim (alerta, notificação, avatar).
 * - A conversa começa após a orientação inicial (ver ORIENTACAO_INICIAL).
 *
 * IMPORTANTE (imersão): a conversa acontece DENTRO da moldura de celular.
 * Para isso, a página usa o layout ".simulacao-layout", que coloca o aparelho
 * de um lado e o painel auxiliar (opções/assistente) do outro. Em telas
 * pequenas, o painel fica logo abaixo do aparelho, sem rolagem horizontal.
 *
 * Ou seja: para mudar o que o golpista escreve, mexa apenas no arquivo de
 * dados. Para mudar a aparência, mexa apenas no componente. Esta página só
 * liga uma coisa na outra — a lógica das decisões educativas não muda.
 */

import { useRef, useState } from 'react';

import Assistente from '../components/Assistente.tsx';
import Button from '../components/Button.tsx';
import Decisoes from '../components/Decisoes.tsx';
import DicasGolpe from '../components/DicasGolpe.tsx';
import Icone from '../components/Icone.tsx';
import Progresso from '../components/Progresso.tsx';
import SimulacaoMensagens from '../components/SimulacaoMensagens.tsx';
import {
  CONTATO,
  DICAS,
  ETAPAS,
  ORIENTACAO_INICIAL,
  ORIENTACAO_TEXTO_LIVRE,
  TOTAL_SITUACOES,
} from '../data/parenteFalso.ts';

import '../styles/simulacao.css';

/** Estado inicial dos efeitos visuais no fim da conversa. */
const SEM_EFEITOS = { alerta: null, notificacao: null, avatarOculto: false };

/** Horário atual no formato "HH:MM", usado no rodapé dos balões de mensagem. */
function horaAgora() {
  return new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export default function FakeRelative() {
  // etapaId = null significa "a conversa ainda não começou".
  // A conversa só começa depois que o usuário fecha a orientação inicial.
  const [etapaId, setEtapaId] = useState(null);
  const [concluidas, setConcluidas] = useState(0);
  const [faseConcluida, setFaseConcluida] = useState(false);
  const [assistente, setAssistente] = useState(ORIENTACAO_INICIAL);
  const [efeitos, setEfeitos] = useState(SEM_EFEITOS);
  // Ids das dicas do assistente do momento atual (ver DICAS em parenteFalso.ts).
  const [dicasIds, setDicasIds] = useState([]);
  // 'seguro' ou 'risco': usado para escolher o texto do fim da fase.
  const [resultado, setResultado] = useState(null);
  const [mensagens, setMensagens] = useState(() => [
    {
      id: 'aviso-inicial',
      de: 'sistema',
      texto: 'Conversa fictícia para você praticar. Nada aqui é real.',
      hora: horaAgora(),
    },
  ]);

  // Contador simples para criar identificadores únicos para cada mensagem.
  const contador = useRef(0);

  /**
   * Cria uma mensagem nova com identificador único.
   * - hora  : horário exibido no balão (como nos aplicativos de mensagens).
   * - status: 'enviado' ou 'lido' (usado só nas mensagens do próprio usuário).
   */
  function criarMensagem(de, texto, status) {
    contador.current += 1;
    return { id: `msg-${contador.current}`, de, texto, hora: horaAgora(), status };
  }

  const etapaAtual = etapaId ? ETAPAS[etapaId] : null;

  /** Mostra as mensagens de uma etapa da conversa (pelo seu id). */
  function mostrarEtapa(id) {
    const etapa = ETAPAS[id];
    if (!etapa) return;

    setEtapaId(id);
    setDicasIds(etapa.dicas || []);
    const novas = etapa.mensagens.map((texto) => criarMensagem('contato', texto));
    setMensagens((atual) => [...atual, ...novas]);
  }

  /** Chamado quando o usuário toca em uma das opções de resposta. */
  function escolher(opcao) {
    // 1) A escolha do usuário e a(s) reação(ões) do golpista entram na conversa.
    //    Como o golpista responde em seguida, a mensagem já aparece como "lida".
    const novas = [criarMensagem('usuario', opcao.mensagemEnviada, 'lido')];
    const reacoes = Array.isArray(opcao.reacao)
      ? opcao.reacao
      : opcao.reacao
        ? [opcao.reacao]
        : [];
    reacoes.forEach((texto) => novas.push(criarMensagem('contato', texto)));
    setMensagens((atual) => [...atual, ...novas]);

    // As dicas passam a ser as da escolha feita (ex.: W03 depois de pedir áudio).
    setDicasIds(opcao.dicas || []);

    // 2) Contabiliza a situação concluída (progresso).
    setConcluidas((total) => total + 1);

    // 3) Se a escolha encerra a conversa, aplica os efeitos do desfecho
    //    (alerta vermelho, notificação e/ou avatar escondido).
    if (opcao.desfecho) {
      setEfeitos({
        alerta: opcao.desfecho.alerta || null,
        notificacao: opcao.desfecho.notificacao || null,
        avatarOculto: Boolean(opcao.desfecho.avatarOculto),
      });
      setResultado(opcao.tipo === 'risco' ? 'risco' : 'seguro');
    }

    // 4) Abre o assistente educativo explicando a escolha.
    //    "final" indica que era a última decisão da fase.
    setAssistente({
      ...opcao.orientacao,
      tipo: opcao.tipo,
      avancar: Boolean(opcao.proximaEtapa),
      final: !opcao.proximaEtapa,
      proximaEtapa: opcao.proximaEtapa || null,
    });
  }

  /** Chamado quando o usuário envia um texto escrito por ele mesmo. */
  function enviarTexto(texto) {
    // Mensagem escrita à mão: ainda não houve resposta, então fica "enviada".
    const mensagem = criarMensagem('usuario', texto, 'enviado');
    setMensagens((atual) => [...atual, mensagem]);

    // Aqui NÃO avançamos a história: o assistente apenas incentiva e devolve
    // as opções, para o usuário escolher como continuar.
    setAssistente({ ...ORIENTACAO_TEXTO_LIVRE });
  }

  /** Botão "Continuar" do assistente educativo. */
  function continuar() {
    const orientacaoAtual = assistente;
    setAssistente(null);
    if (!orientacaoAtual) return;

    if (orientacaoAtual.final) {
      setFaseConcluida(true); // mensagem de incentivo no fim da fase
      return;
    }
    if (orientacaoAtual.proximaEtapa) {
      mostrarEtapa(orientacaoAtual.proximaEtapa);
    }
  }

  // As opções só aparecem quando o assistente está fechado, a fase não terminou
  // e existe uma etapa em andamento.
  const mostrarDecisoes = !assistente && !faseConcluida && Boolean(etapaAtual);
  const dicasAtuais = dicasIds.map((id) => ({ id, ...DICAS[id] }));

  return (
    <main className="pagina-simulacao">
      <div className="pagina-simulacao__conteudo">
        {/* Indicador de fase, progresso e situações concluídas. */}
        <Progresso
          faseAtual={1}
          tituloFase="Fase 1 — Mensagem de um parente falso"
          concluidas={concluidas}
          total={TOTAL_SITUACOES}
        />

        {/* Celular (conversa) + painel auxiliar (opções e orientações). */}
        <div className="simulacao-layout">
          <div className="simulacao-layout__aparelho">
            <SimulacaoMensagens
              contato={CONTATO}
              mensagens={mensagens}
              efeitos={efeitos}
              onEnviarTexto={enviarTexto}
            />
          </div>

          <div className="simulacao-layout__painel">
            {/* Dicas do assistente durante o golpe, com áudio (W01 a W09C). */}
            {dicasAtuais.length > 0 && <DicasGolpe dicas={dicasAtuais} />}

            {/* Assistente educativo com orientação em texto e em áudio. */}
            {assistente && (
              <Assistente
                orientacao={assistente}
                onContinuar={continuar}
                rotuloContinuar={assistente.final ? 'Ir para a segunda simulação' : 'Continuar'}
              />
            )}

            {/* Opções de resposta ficam FORA da tela do celular. */}
            {mostrarDecisoes && (
              <Decisoes
                pergunta={etapaAtual.pergunta}
                opcoes={etapaAtual.opcoes}
                onEscolher={escolher}
                idPergunta="mensagens-pergunta"
              />
            )}

            {/* Mensagem de incentivo no fim da Fase 1.
                O texto muda conforme o desfecho que o usuário encontrou. */}
            {faseConcluida && (
              <section className="incentivo" aria-label="Fase 1 concluída">
                <p className="incentivo__selo">
                  <Icone nome="estrela" tamanho={20} />
                  {resultado === 'risco' ? 'Fase 1 concluída' : 'Você se protegeu!'}
                </p>
                <h2 className="incentivo__titulo">
                  {resultado === 'risco'
                    ? 'Você viu como o golpe acontece — agora já sabe evitá-lo'
                    : 'Muito bem! Você passou pela conversa em segurança'}
                </h2>
                <p className="incentivo__texto">
                  {resultado === 'risco'
                    ? 'Nesta simulação o dinheiro foi enviado para uma conta laranja e não voltaria. Guarde os sinais que vimos: número novo, urgência, segredo e Pix para outra pessoa.'
                    : 'Você não enviou dinheiro e confirmou a história por outro caminho. Esse é o jeito mais seguro de agir sempre que alguém pedir dinheiro por mensagem.'}
                </p>
                <Button to="/simulacao/banco" bloco>
                  <Icone nome="continuar" tamanho={20} />
                  Ir para a segunda simulação
                </Button>
                <Button to="/" variant="secundario" bloco>
                  Voltar para o início
                </Button>
              </section>
            )}
          </div>
        </div>

        {/* Saída discreta, caso o usuário queira parar no meio. */}
        <p className="pagina-simulacao__saida">
          <Button to="/" variant="secundario">
            Sair da simulação
          </Button>
        </p>
      </div>
    </main>
  );
}
