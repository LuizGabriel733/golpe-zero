import { useCallback, useEffect, useRef, useState } from 'react';
import Assistente from '../components/Assistente.tsx';
import Button from '../components/Button.tsx';
import Decisoes from '../components/Decisoes.tsx';
import Icone from '../components/Icone.tsx';
import Progresso from '../components/Progresso.tsx';
import SimulacaoLigacao from '../components/SimulacaoLigacao.tsx';
import { BANCO, ORIENTACAO_INICIAL, TRECHOS } from '../data/bancoFalso.ts';
import useAudioLigacao from '../hooks/useAudioLigacao.ts';
import '../styles/simulacao.css';

const OPCOES = {
  '1A': [
    { id: '1', rotulo: 'Teclar 1 — Não reconheço as operações', destino: '1C' },
    { id: '2', rotulo: 'Teclar 2 — Reconheço as operações', destino: '1B' },
  ],
  '1B': [{ id: '1', rotulo: 'Teclar 1 — Falar com o setor de bloqueio', destino: '1C' }],
  '2B': [
    { id: 'informar', rotulo: 'Informar os dados solicitados (simulação)', destino: '2C' },
    { id: 'desconfiar', rotulo: 'Desconfiar e não informar meus dados', destino: '3C' },
  ],
  '2C': [
    { id: 'informar', rotulo: 'Informar o código ou os dados do cartão (simulação)', destino: '3A' },
    { id: 'desconfiar', rotulo: 'Desconfiar e não informar o código', destino: '3C' },
  ],
  '3C': [
    { id: 'desligar', rotulo: 'Sim, quero encerrar a ligação', destino: 'seguro' },
    { id: 'continuar', rotulo: 'Não, quero continuar a ligação', destino: 'retomar' },
  ],
};

export default function FakeBank() {
  const [status, setStatus] = useState('chamando');
  const [segundos, setSegundos] = useState(0);
  const [trecho, setTrecho] = useState(null);
  const [historico, setHistorico] = useState([]);
  const [assistente, setAssistente] = useState(ORIENTACAO_INICIAL);
  const [audioTocando, setAudioTocando] = useState(false);
  const [erroAudio, setErroAudio] = useState(false);
  const [pronto, setPronto] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [dadosInformados, setDadosInformados] = useState(false);
  const [codigoInformado, setCodigoInformado] = useState(false);
  const contador = useRef(0);
  const retorno = useRef(null);
  const inicioRef = useRef(null);
  const contextoSom = useRef(null);
  const { tocar, parar, mudo, alternarMudo, vivaVoz, alternarVivaVoz, podeVivaVoz } = useAudioLigacao();

  function prepararSom() {
    const ContextoAudio = window.AudioContext || window.webkitAudioContext;
    if (!ContextoAudio) return;
    try {
      contextoSom.current ||= new ContextoAudio();
      contextoSom.current.resume().catch(() => {});
    } catch { /* A ligação continua mesmo sem o som de encerramento. */ }
  }

  useEffect(() => () => { contextoSom.current?.close().catch(() => {}); }, []);

  useEffect(() => {
    if (status !== 'emChamada') return undefined;
    const timer = setInterval(() => setSegundos((atual) => atual + 1), 1000);
    return () => clearInterval(timer);
  }, [status]);

  const registrar = useCallback((de, texto) => {
    contador.current += 1;
    setHistorico((atual) => [...atual, { id: contador.current, de, texto }]);
  }, []);

  const finalizar = useCallback((tipo) => {
    parar();
    const contexto = contextoSom.current;
    if (contexto && contexto.state === 'running' && !mudo) {
      try {
        const oscilador = contexto.createOscillator();
        const volume = contexto.createGain();
        oscilador.frequency.value = 440;
        volume.gain.setValueAtTime(0.05, contexto.currentTime);
        volume.gain.exponentialRampToValueAtTime(0.001, contexto.currentTime + 0.2);
        oscilador.connect(volume).connect(contexto.destination);
        oscilador.start();
        oscilador.stop(contexto.currentTime + 0.2);
      } catch { /* O resultado continua disponível sem o bipe. */ }
    }
    setAudioTocando(false);
    setErroAudio(false);
    setPronto(false);
    setStatus('encerrada');
    setResultado(tipo);
  }, [parar, mudo]);

  const terminou = useCallback((id) => {
    setAudioTocando(false);
    setErroAudio(false);
    if (id === '1C') inicioRef.current('2A');
    else if (id === '2A') inicioRef.current('2B');
    else if (id === '3A') finalizar('risco');
    else setPronto(true);
  }, [finalizar]);

  const iniciar = useCallback((id, registrarFala = true) => {
    const atual = TRECHOS[id];
    if (!atual) return;
    setTrecho(id);
    setPronto(false);
    setErroAudio(false);
    setAudioTocando(true);
    if (registrarFala) registrar('atendente', atual.texto);
    tocar({ audioUrl: atual.audio, aoFim: () => terminou(id), aoErro: () => {
      setAudioTocando(false);
      setErroAudio(true);
    } });
  }, [registrar, terminou, tocar]);
  inicioRef.current = iniciar;

  useEffect(() => {
    if (status !== 'emChamada' || trecho !== '1A' || !pronto) return undefined;
    const timer = setTimeout(() => inicioRef.current('1B'), 15000);
    return () => clearTimeout(timer);
  }, [status, trecho, pronto]);

  function atender() {
    prepararSom();
    setAssistente(null);
    setStatus('emChamada');
    setSegundos(0);
    iniciar('1A');
  }

  function recusar() {
    prepararSom();
    setAssistente(null);
    finalizar('recusada');
  }

  function desconfiar() {
    if (trecho === '3C') return;
    retorno.current = trecho;
    iniciar('3C');
  }

  function escolher(opcao) {
    registrar('usuario', opcao.rotulo);
    if (opcao.destino === 'seguro') return finalizar(codigoInformado ? 'risco' : dadosInformados ? 'parcial' : 'seguro');
    if (opcao.destino === 'retomar') return iniciar(retorno.current || '1A', false);
    if (opcao.destino === '3C') return desconfiar();
    if (trecho === '2B' && opcao.destino === '2C') setDadosInformados(true);
    if (trecho === '2C' && opcao.destino === '3A') setCodigoInformado(true);
    iniciar(opcao.destino);
  }

  const perguntas = {
    '1A': 'Você reconhece as operações?',
    '1B': 'O que você deseja fazer?',
    '2B': 'Como você responde ao pedido de dados?',
    '2C': 'Como você responde ao pedido de código?',
    '3C': 'Você tem certeza de que deseja encerrar?',
  };
  const mensagensResultado = {
    risco: { titulo: 'Simulação concluída', texto: 'Você acabou de entregar dados que permitiriam o acesso à sua conta ou compras indevidas. Na vida real, desligue imediatamente e ligue apenas para o telefone oficial no verso do seu cartão.', dica: 'Bancos não pedem código de segurança do cartão nem códigos de confirmação por telefone para cancelar compras.' },
    seguro: { titulo: 'Excelente decisão!', texto: 'Você resistiu à pressão e não entregou dados sensíveis. Golpistas usam urgência e medo para apressar você.', dica: 'Desligue e procure o banco pelo telefone oficial no verso do cartão.' },
    parcial: { titulo: 'Você interrompeu a ligação', texto: 'Você resistiu à pressão e encerrou a ligação. Na simulação, você já havia escolhido informar dados pessoais; na vida real, procure seu banco pelo telefone oficial para receber orientação.', dica: 'Nunca informe códigos de confirmação ou de segurança do cartão por telefone.' },
    recusada: { titulo: 'Você recusou a ligação', texto: 'Você pode verificar qualquer aviso de segurança entrando em contato com seu banco pelo número oficial no verso do cartão.', dica: 'Não use o número informado por quem ligou.' },
  };
  const resultadoAtual = mensagensResultado[resultado];
  const bancoAtual = { ...BANCO, atendente: ['2A', '2B', '2C', '3A', '3C'].includes(trecho) ? 'Rafael — Segurança e Fraudes' : BANCO.atendente };

  return (
    <main className="pagina-simulacao">
      <div className="pagina-simulacao__conteudo">
        <Progresso faseAtual={2} tituloFase="Fase 2 — Ligação de um banco falso" concluidas={resultado ? 1 : 0} total={1} />
        <div className="simulacao-layout">
          <div className="simulacao-layout__aparelho">
            <SimulacaoLigacao banco={bancoAtual} status={status} segundos={segundos} historico={historico}
              audioTocando={audioTocando} mudo={mudo} vivaVoz={vivaVoz} podeVivaVoz={podeVivaVoz}
              onAtender={atender} onRecusar={recusar} onEncerrar={desconfiar}
              onAlternarMudo={alternarMudo} onAlternarVivaVoz={alternarVivaVoz} />
          </div>
          <div className="simulacao-layout__painel">
            {assistente && <Assistente orientacao={assistente} onContinuar={() => setAssistente(null)} />}
            {!assistente && status === 'chamando' && <p className="painel-nota">Uma ligação está chegando. Use os botões no celular para <strong>Atender</strong> ou <strong>Recusar</strong>.</p>}
            {!assistente && status === 'emChamada' && erroAudio && (
              <div className="aviso-audio" role="alert">
                <p className="aviso-audio__texto">Não foi possível reproduzir o áudio. Você pode tentar novamente ou continuar lendo a transcrição no celular.</p>
                <Button variant="secundario" onClick={() => iniciar(trecho, false)}>Tentar novamente</Button>{' '}
                <Button onClick={() => terminou(trecho)}>Continuar pela transcrição</Button>
              </div>
            )}
            {!assistente && status === 'emChamada' && audioTocando && <p className="painel-nota">Ouça a ligação ou acompanhe a transcrição no celular. As opções aparecem ao fim da fala.</p>}
            {!assistente && status === 'emChamada' && pronto && OPCOES[trecho] && (
              <Decisoes pergunta={perguntas[trecho]} opcoes={OPCOES[trecho]} onEscolher={escolher} idPergunta="ligacao-pergunta" />
            )}
            {resultadoAtual && (
              <section className="incentivo" aria-label="Resultado da simulação" role="status">
                <p className="incentivo__selo"><Icone nome="estrela" tamanho={20} /> Fase 2 concluída</p>
                <h2 className="incentivo__titulo">{resultadoAtual.titulo}</h2>
                <p className="incentivo__texto">{resultadoAtual.texto}</p>
                <p className="incentivo__texto">{resultadoAtual.dica}</p>
                <Button to="/conclusao" bloco><Icone nome="continuar" tamanho={20} /> Ver o resultado da atividade</Button>
              </section>
            )}
          </div>
        </div>
        <p className="pagina-simulacao__saida"><Button to="/" variant="secundario">Sair da simulação</Button></p>
      </div>
    </main>
  );
}
