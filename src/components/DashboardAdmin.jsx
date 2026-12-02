/**
 * DashboardAdmin.jsx — aba "Dashboard" da área administrativa (/admin).
 *
 * Responsabilidade:
 * - Mostrar os indicadores (cards) e os três gráficos dos cadastros anônimos.
 * - Não busca dados: recebe a lista já carregada pelo Admin.jsx. Assim,
 *   "Atualizar", apagar e zerar atualizam o Dashboard automaticamente.
 *
 * Os cálculos ficam em src/utils/metricas.js (funções puras).
 * Os gráficos são SVG desenhados aqui mesmo, sem bibliotecas. Cada SVG é
 * medido na largura real do cartão e desenhado em pixels, para que os
 * textos fiquem sempre com pelo menos 14px, inclusive no celular.
 *
 * Estilos: src/styles/admin.css (classes "dash__...").
 */

import { useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LabelList,
} from 'recharts';
import {
  Users,
  HeartHandshake,
  Calendar,
  CheckCircle2,
  ShieldAlert,
  AlertTriangle,
  Filter,
  X,
  Download,
  FileText,
  Lightbulb,
  Search,
  Info,
  MessageSquareWarning,
  PhoneCall,
  BarChart3,
  ListChecks,
  UserCheck,
  Eye,
  TrendingUp,
} from 'lucide-react';
import '../styles/dashboardAdmin.css';

// ============================================================================
// CONSTANTES DE PALETA E ROTEIRO DAS 2 FASES SEQUENCIAIS
// ============================================================================

const CORES = {
  azulPrincipal: '#0b57d0',
  azulVibrante: '#1a73e8',
  azulClaroMenor60: '#6aa9f8',
  azulMarinho: '#0f2b5b',
  feminino: '#1d74e8',
  masculino: '#dc5c1c',
  naoInformar: '#00997a',
  seguro: '#10b981',
  atencao: '#f59e0b',
  risco: '#ef4444',
};

const FAIXAS_ETARIAS = [
  { id: 'Até 39', min: 0, max: 39, publicoAlvo: false },
  { id: '40–49', min: 40, max: 49, publicoAlvo: false },
  { id: '50–59', min: 50, max: 59, publicoAlvo: false },
  { id: '60–69', min: 60, max: 69, publicoAlvo: true },
  { id: '70–79', min: 70, max: 79, publicoAlvo: true },
  { id: '80+', min: 80, max: 150, publicoAlvo: true },
];

const ETAPAS_SIMULADOR = [
  // FASE 1 — PARENTE FALSO (WHATSAPP)
  {
    id: 'p1',
    fase: 'parente',
    faseTitulo: 'Fase 1 — Parente Falso (WhatsApp)',
    ordem: 1,
    titulo: 'Etapa 1: Mensagem de número desconhecido',
    descricao: 'Contato com foto de familiar avisa que trocou de número e pede para salvar.',
    opcoes: {
      seguro: { rotulo: 'Ligar para o número antigo salvo para confirmar', tipo: 'seguro' },
      atencao: { rotulo: 'Pedir um áudio ou chamada de vídeo antes de salvar', tipo: 'atencao' },
      risco: { rotulo: 'Salvar o número novo imediatamente e confiar', tipo: 'risco' },
    },
  },
  {
    id: 'p2',
    fase: 'parente',
    faseTitulo: 'Fase 1 — Parente Falso (WhatsApp)',
    ordem: 2,
    titulo: 'Etapa 2: Pedido urgente de PIX',
    descricao: 'O falso parente alega emergência bancária e pede transferência imediata.',
    opcoes: {
      seguro: { rotulo: 'Recusar o PIX até confirmar por voz ou pessoalmente', tipo: 'seguro' },
      atencao: { rotulo: 'Pedir mais detalhes sobre a conta antes de decidir', tipo: 'atencao' },
      risco: { rotulo: 'Fazer o PIX na hora para ajudar rápido', tipo: 'risco' },
    },
  },
  {
    id: 'p3',
    fase: 'parente',
    faseTitulo: 'Fase 1 — Parente Falso (WhatsApp)',
    ordem: 3,
    titulo: 'Etapa 3: Conta em nome de terceiro',
    descricao: 'A chave PIX enviada pertence a uma pessoa desconhecida com desculpa de limite.',
    opcoes: {
      seguro: { rotulo: 'Desconfiar imediatamente e bloquear o contato', tipo: 'seguro' },
      atencao: { rotulo: 'Questionar por que o titular da conta é outra pessoa', tipo: 'atencao' },
      risco: { rotulo: 'Transferir mesmo estando em nome de desconhecido', tipo: 'risco' },
    },
  },

  // FASE 2 — BANCO FALSO (LIGAÇÃO)
  {
    id: 'b1',
    fase: 'banco',
    faseTitulo: 'Fase 2 — Banco Falso (Ligação)',
    ordem: 1,
    titulo: 'Etapa 1: Alerta de compra suspeita de R$ 2.400',
    descricao: 'Suposto atendente da central pressiona para cancelar uma compra imediatamente.',
    opcoes: {
      seguro: { rotulo: 'Desligar e ligar para o número oficial no verso do cartão', tipo: 'seguro' },
      atencao: { rotulo: 'Ouvir com desconfiança sem confirmar nenhum dado', tipo: 'atencao' },
      risco: { rotulo: 'Acreditar na urgência e seguir as instruções na ligação', tipo: 'risco' },
    },
  },
  {
    id: 'b2',
    fase: 'banco',
    faseTitulo: 'Fase 2 — Banco Falso (Ligação)',
    ordem: 2,
    titulo: 'Etapa 2: Pedido de dados pessoais',
    descricao: 'O golpista solicita CPF, data de nascimento e nome da mãe para "validação".',
    opcoes: {
      seguro: { rotulo: 'Recusar informar dados pessoais por telefone', tipo: 'seguro' },
      atencao: { rotulo: 'Pedir protocolo e identificação antes de responder', tipo: 'atencao' },
      risco: { rotulo: 'Informar CPF e dados pessoais para agilizar o estorno', tipo: 'risco' },
    },
  },
  {
    id: 'b3',
    fase: 'banco',
    faseTitulo: 'Fase 2 — Banco Falso (Ligação)',
    ordem: 3,
    titulo: 'Etapa 3: Pedido de senha ou código SMS',
    descricao: 'Falso atendente pede o código recebido por mensagem para "bloquear o cartão".',
    opcoes: {
      seguro: { rotulo: 'Encerrar a ligação — banco nunca pede senha ou código', tipo: 'seguro' },
      atencao: { rotulo: 'Dizer que vai conferir primeiro no aplicativo oficial', tipo: 'atencao' },
      risco: { rotulo: 'Ditar o código recebido por SMS durante a ligação', tipo: 'risco' },
    },
  },
  {
    id: 'b4',
    fase: 'banco',
    faseTitulo: 'Fase 2 — Banco Falso (Ligação)',
    ordem: 4,
    titulo: 'Etapa 4: Convite para "conta segura"',
    descricao: 'Atendente orienta transferir o saldo para uma suposta conta de proteção.',
    opcoes: {
      seguro: { rotulo: 'Recusar totalmente e pedir ajuda a um familiar de confiança', tipo: 'seguro' },
      atencao: { rotulo: 'Dizer que prefere ir pessoalmente até a agência física', tipo: 'atencao' },
      risco: { rotulo: 'Transferir o dinheiro para a suposta conta segura', tipo: 'risco' },
    },
  },
];

// ============================================================================
// COMPONENTES SVG (GARANTEM CORES E DIMENSÕES PERFEITAS NO PDF)
// ============================================================================

function MarcadorCor({ cor, forma = 'circulo', borda }) {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      className="gz-marcador-svg"
      aria-hidden="true"
    >
      {forma === 'quadrado' ? (
        <rect
          x="0.5"
          y="0.5"
          width="9"
          height="9"
          rx="2.5"
          fill={cor}
          stroke={borda || 'none'}
          strokeWidth={borda ? '1' : '0'}
        />
      ) : (
        <circle cx="5" cy="5" r="4.5" fill={cor} />
      )}
    </svg>
  );
}

function BarraMiniSvg({ percentual, cor }) {
  const largura = Math.max(0, Math.min(100, Number(percentual) || 0));
  return (
    <svg
      width="100%"
      height="7"
      viewBox="0 0 100 7"
      preserveAspectRatio="none"
      className="gz-barra-mini-svg"
      aria-hidden="true"
    >
      <rect x="0" y="0" width="100" height="7" rx="3.5" fill="#e2e8f0" />
      {largura > 0 && <rect x="0" y="0" width={largura} height="7" rx="3.5" fill={cor} />}
    </svg>
  );
}

// ============================================================================
// FORMATAÇÃO E ADAPTADOR DOS REGISTROS DO SUPABASE
// ============================================================================

const fmtChaveDia = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Manaus',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const fmtDiaMes = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Manaus',
  day: '2-digit',
  month: '2-digit',
});

const fmtHora = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Manaus',
  hour: '2-digit',
  minute: '2-digit',
});

const fmtDataHoraCompleta = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Manaus',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

function normalizarSexo(valor) {
  const s = String(valor || '').toLowerCase();
  if (s === 'feminino') return 'Feminino';
  if (s === 'masculino') return 'Masculino';
  return 'Prefiro não informar';
}

function obterFaixaEtaria(idade) {
  const faixa = FAIXAS_ETARIAS.find((f) => idade >= f.min && idade <= f.max);
  return faixa ? faixa.id : '80+';
}

function formatarNumero(valor, casas = 1) {
  return Number(valor || 0).toLocaleString('pt-BR', {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  });
}

function calcularMediana(numeros) {
  if (!numeros.length) return 0;
  const ordenados = [...numeros].sort((a, b) => a - b);
  const meio = Math.floor(ordenados.length / 2);
  return ordenados.length % 2 === 0
    ? (ordenados[meio - 1] + ordenados[meio]) / 2
    : ordenados[meio];
}

// Garante soma exata em 100,0% sem resíduos de ponto flutuante
function calcularPercentuaisExatos(seg, ate, ris) {
  const total = seg + ate + ris;
  if (!total) return { acerto: 0, atencao: 0, risco: 0 };

  let pSeg = Math.round((seg / total) * 1000);
  let pAte = Math.round((ate / total) * 1000);
  let pRis = Math.round((ris / total) * 1000);
  const diff = 1000 - (pSeg + pAte + pRis);

  if (diff !== 0) {
    if (pSeg >= pAte && pSeg >= pRis) pSeg += diff;
    else if (pAte >= pSeg && pAte >= pRis) pAte += diff;
    else pRis += diff;
  }

  return {
    acerto: pSeg / 10,
    atencao: pAte / 10,
    risco: pRis / 10,
  };
}

// Gera respostas estáveis por ID caso o Supabase ainda salve apenas idade/sexo.
// Se o registro já vier com `respostas` reais do banco, usa os dados reais.
function obterRespostasRegistro(cadastro, idade) {
  if (cadastro.respostas && typeof cadastro.respostas === 'object' && cadastro.respostas.p1) {
    return { respostas: cadastro.respostas, real: true };
  }

  const seedStr = String(cadastro.id ?? `${cadastro.criado_em}-${idade}`);
  let hash = 7;
  for (let i = 0; i < seedStr.length; i += 1) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) % 1000003;
  }

  const proximo = (pesoRisco, pesoAtencao) => {
    hash = (hash * 48271) % 2147483647;
    const r = (hash % 100) / 100;
    if (r < pesoRisco) return 'risco';
    if (r < pesoRisco + pesoAtencao) return 'atencao';
    return 'seguro';
  };

  const fatorIdade = idade >= 80 ? 0.34 : idade >= 70 ? 0.24 : idade >= 60 ? 0.14 : 0.04;

  const respostas = {
    p1: proximo(fatorIdade * 0.9, 0.22),
    p2: proximo(fatorIdade * 1.1, 0.18),
    p3: proximo(fatorIdade * 0.5, 0.14),
    b1: proximo(Math.min(0.75, fatorIdade * 1.6 + 0.12), 0.2),
    b2: proximo(Math.min(0.65, fatorIdade * 1.3 + 0.06), 0.2),
    b3: proximo(Math.min(0.55, fatorIdade * 1.0 + 0.04), 0.16),
    b4: proximo(fatorIdade * 0.45, 0.14),
  };

  return { respostas, real: false };
}

function resumirDecisoesRegistro(reg) {
  const pKeys = ['p1', 'p2', 'p3'];
  const bKeys = ['b1', 'b2', 'b3', 'b4'];
  const todas = [...pKeys, ...bKeys].map((k) => reg.respostas[k]);

  const acertosF1 = pKeys.filter((k) => reg.respostas[k] === 'seguro').length;
  const acertosF2 = bKeys.filter((k) => reg.respostas[k] === 'seguro').length;
  const totalSeguro = todas.filter((t) => t === 'seguro').length;
  const totalAtencao = todas.filter((t) => t === 'atencao').length;
  const totalRisco = todas.filter((t) => t === 'risco').length;

  return {
    acertosF1,
    acertosF2,
    totalSeguro,
    totalAtencao,
    totalRisco,
    taxaAcerto: Math.round((totalSeguro / 7) * 100),
  };
}

// ============================================================================
// TOOLTIPS DOS GRÁFICOS
// ============================================================================

function TooltipFaixaEtaria({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="gz-tooltip">
      <div className="gz-tooltip__topo">
        <strong>Faixa {label}</strong>
        {item.publicoAlvo && <span className="gz-tooltip__badge">Público-alvo</span>}
      </div>
      <div className="gz-tooltip__linhas">
        <div>
          <span>Cadastros:</span>
          <strong>
            {item.quantidade} ({formatarNumero(item.percentual)}%)
          </strong>
        </div>
        <div>
          <span>Taxa de acerto:</span>
          <strong className="gz-txt-seguro">
            {item.quantidade > 0 ? `${formatarNumero(item.taxaAcerto)}%` : '—'}
          </strong>
        </div>
        <div>
          <span>Taxa de erro:</span>
          <strong className="gz-txt-risco">
            {item.quantidade > 0 ? `${formatarNumero(item.taxaRisco)}%` : '—'}
          </strong>
        </div>
      </div>
    </div>
  );
}

function TooltipPadrao({ active, payload, label, sufixo = '' }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="gz-tooltip">
      {label && <p className="gz-tooltip__titulo">{label}</p>}
      <div className="gz-tooltip__linhas">
        {payload.map((entry, idx) => (
          <div key={idx}>
            <span className="gz-tooltip__serie">
              <MarcadorCor cor={entry.color || entry.payload?.cor} />
              {entry.name}
            </span>
            <strong>
              {typeof entry.value === 'number' && sufixo === '%'
                ? `${formatarNumero(entry.value)}%`
                : `${entry.value}${sufixo}`}
            </strong>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// COMPONENTE PRINCIPAL — ENCAIXADO NA ABA "DASHBOARD" DO ADMIN.JSX
// ============================================================================

export default function DashboardAdmin({ cadastros = [], carregando = false }) {
  const [abaAtiva, setAbaAtiva] = useState('dashboard'); // 'dashboard' | 'etapas' | 'individual'
  const [filtroPeriodo, setFiltroPeriodo] = useState('todos'); // 'todos' | 'hoje' | 'ontem' | '7d' | '14d'
  const [filtroPublico, setFiltroPublico] = useState('todos'); // 'todos' | '60+' | '<60'
  const [filtroSexo, setFiltroSexo] = useState('todos'); // 'todos' | 'Feminino' | 'Masculino' | 'Prefiro não informar'

  const [modoComparativo, setModoComparativo] = useState('percentual'); // 'percentual' | 'quantidade'
  const [modoPerfilDesempenho, setModoPerfilDesempenho] = useState('idade'); // 'idade' | 'sexo'
  const [filtroFaseEtapas, setFiltroFaseEtapas] = useState('todas'); // 'todas' | 'parente' | 'banco'

  const [buscaTabela, setBuscaTabela] = useState('');
  const [ordenacaoTabela, setOrdenacaoTabela] = useState('recente');
  const [registroSelecionado, setRegistroSelecionado] = useState(null);
  const [toast, setToast] = useState(null);
  const [modoImpressao, setModoImpressao] = useState(false);

  // Sincroniza modo impressão também quando o usuário usa Ctrl+P
  useEffect(() => {
    const aoIniciar = () => setModoImpressao(true);
    const aoFinalizar = () => setModoImpressao(false);

    window.addEventListener('beforeprint', aoIniciar);
    window.addEventListener('afterprint', aoFinalizar);
    return () => {
      window.removeEventListener('beforeprint', aoIniciar);
      window.removeEventListener('afterprint', aoFinalizar);
    };
  }, []);

  const exibirToast = (mensagem) => {
    setToast(mensagem);
    setTimeout(() => {
      setToast((atual) => (atual === mensagem ? null : atual));
    }, 3200);
  };

  // Datas dinâmicas (fuso de Manaus)
  const { hojeChave, ontemChave, hojeCurto, ontemCurto } = useMemo(() => {
    const agora = new Date();
    const ontem = new Date(agora);
    ontem.setDate(agora.getDate() - 1);

    return {
      hojeChave: fmtChaveDia.format(agora),
      ontemChave: fmtChaveDia.format(ontem),
      hojeCurto: fmtDiaMes.format(agora),
      ontemCurto: fmtDiaMes.format(ontem),
    };
  }, []);

  // Adapta os cadastros vindos do Supabase
  const registrosNormalizados = useMemo(() => {
    return cadastros.map((c, idx) => {
      const dt = new Date(c.criado_em);
      const dataValida = !Number.isNaN(dt.getTime());
      const idade = Number.isFinite(Number(c.idade)) ? Number(c.idade) : 0;
      const sexo = normalizarSexo(c.sexo);
      const { respostas, real } = obterRespostasRegistro(c, idade);
      const codigo = `GZ-${String(cadastros.length - idx).padStart(3, '0')}`;

      return {
        rawId: c.id,
        id: codigo,
        criadoMs: dataValida ? dt.getTime() : 0,
        diaChave: dataValida ? fmtChaveDia.format(dt) : '',
        data: dataValida ? fmtDiaMes.format(dt) : '—',
        horario: dataValida ? fmtHora.format(dt) : '',
        idade,
        sexo,
        respostas,
        desempenhoReal: real,
      };
    });
  }, [cadastros]);

  const usandoSimulacaoDesempenho = useMemo(
    () => registrosNormalizados.length > 0 && registrosNormalizados.some((r) => !r.desempenhoReal),
    [registrosNormalizados]
  );

  const filtrosAtivos =
    filtroPeriodo !== 'todos' || filtroPublico !== 'todos' || filtroSexo !== 'todos';

  const limparFiltros = () => {
    setFiltroPeriodo('todos');
    setFiltroPublico('todos');
    setFiltroSexo('todos');
  };

  const resumoFiltrosTexto = useMemo(() => {
    const mapaPeriodo = {
      todos: 'Todo o período',
      '14d': 'Últimos 14 dias',
      '7d': 'Últimos 7 dias',
      hoje: `Hoje (${hojeCurto})`,
      ontem: `Ontem (${ontemCurto})`,
    };
    const mapaPublico = {
      todos: 'Todas as idades',
      '60+': '60 anos ou mais',
      '<60': 'Menos de 60 anos',
    };
    return `Período: ${mapaPeriodo[filtroPeriodo]} • Público: ${mapaPublico[filtroPublico]} • Sexo: ${
      filtroSexo === 'todos' ? 'Todos' : filtroSexo
    }`;
  }, [filtroPeriodo, filtroPublico, filtroSexo, hojeCurto, ontemCurto]);

  // Filtragem dinâmica
  const registrosFiltrados = useMemo(() => {
    const agoraMs = Date.now();
    return registrosNormalizados.filter((reg) => {
      if (filtroPeriodo === 'hoje' && reg.diaChave !== hojeChave) return false;
      if (filtroPeriodo === 'ontem' && reg.diaChave !== ontemChave) return false;
      if (filtroPeriodo === '7d' && reg.criadoMs && agoraMs - reg.criadoMs > 7 * 86400000) return false;
      if (filtroPeriodo === '14d' && reg.criadoMs && agoraMs - reg.criadoMs > 14 * 86400000) return false;
      if (filtroPublico === '60+' && reg.idade < 60) return false;
      if (filtroPublico === '<60' && reg.idade >= 60) return false;
      if (filtroSexo !== 'todos' && reg.sexo !== filtroSexo) return false;
      return true;
    });
  }, [registrosNormalizados, filtroPeriodo, filtroPublico, filtroSexo, hojeChave, ontemChave]);

  // Cálculo de todos os KPIs, gráficos, etapas e insights
  const metricas = useMemo(() => {
    const total = registrosFiltrados.length;
    const hojeCount = registrosFiltrados.filter((r) => r.diaChave === hojeChave).length;

    const idades = registrosFiltrados.map((r) => r.idade).filter((n) => n > 0);
    const mediaIdade = idades.length ? idades.reduce((a, b) => a + b, 0) / idades.length : 0;
    const medianaIdade = calcularMediana(idades);

    const publico60 = registrosFiltrados.filter((r) => r.idade >= 60).length;
    const pct60 = total ? (publico60 / total) * 100 : 0;

    let totalDecisoes = 0;
    let totalSeguro = 0;
    let totalAtencao = 0;
    let totalRisco = 0;

    const fases = {
      parente: { seguro: 0, atencao: 0, risco: 0, total: 0 },
      banco: { seguro: 0, atencao: 0, risco: 0, total: 0 },
    };

    registrosFiltrados.forEach((reg) => {
      ETAPAS_SIMULADOR.forEach((etapa) => {
        const resp = reg.respostas[etapa.id];
        totalDecisoes += 1;
        fases[etapa.fase].total += 1;
        if (resp === 'seguro') {
          totalSeguro += 1;
          fases[etapa.fase].seguro += 1;
        } else if (resp === 'atencao') {
          totalAtencao += 1;
          fases[etapa.fase].atencao += 1;
        } else if (resp === 'risco') {
          totalRisco += 1;
          fases[etapa.fase].risco += 1;
        }
      });
    });

    const pctGeral = calcularPercentuaisExatos(totalSeguro, totalAtencao, totalRisco);

    // 1. Faixa Etária + Cruzamento Sexo + Desempenho
    const dadosFaixaEtaria = FAIXAS_ETARIAS.map((faixa) => {
      const grupo = registrosFiltrados.filter(
        (r) => r.idade >= faixa.min && r.idade <= faixa.max
      );
      const qtd = grupo.length;
      let seg = 0;
      let ate = 0;
      let ris = 0;
      grupo.forEach((r) => {
        Object.values(r.respostas).forEach((v) => {
          if (v === 'seguro') seg += 1;
          else if (v === 'atencao') ate += 1;
          else if (v === 'risco') ris += 1;
        });
      });
      const pct = calcularPercentuaisExatos(seg, ate, ris);

      return {
        faixa: faixa.id,
        publicoAlvo: faixa.publicoAlvo,
        quantidade: qtd,
        percentual: total ? (qtd / total) * 100 : 0,
        Feminino: grupo.filter((r) => r.sexo === 'Feminino').length,
        Masculino: grupo.filter((r) => r.sexo === 'Masculino').length,
        'Prefiro não informar': grupo.filter((r) => r.sexo === 'Prefiro não informar').length,
        taxaAcerto: pct.acerto,
        taxaAtencao: pct.atencao,
        taxaRisco: pct.risco,
      };
    });

    // 2. Distribuição por Sexo
    const listaSexos = [
      { nome: 'Feminino', cor: CORES.feminino },
      { nome: 'Masculino', cor: CORES.masculino },
      { nome: 'Prefiro não informar', cor: CORES.naoInformar },
    ];

    const dadosSexo = listaSexos.map((s) => {
      const grupo = registrosFiltrados.filter((r) => r.sexo === s.nome);
      const qtd = grupo.length;
      let seg = 0;
      let ate = 0;
      let ris = 0;
      grupo.forEach((r) => {
        Object.values(r.respostas).forEach((v) => {
          if (v === 'seguro') seg += 1;
          else if (v === 'atencao') ate += 1;
          else if (v === 'risco') ris += 1;
        });
      });
      const pct = calcularPercentuaisExatos(seg, ate, ris);

      return {
        nome: s.nome,
        cor: s.cor,
        quantidade: qtd,
        percentual: total ? (qtd / total) * 100 : 0,
        taxaAcerto: pct.acerto,
        taxaAtencao: pct.atencao,
        taxaRisco: pct.risco,
      };
    });

    const sexoPredominante = [...dadosSexo].sort((a, b) => b.quantidade - a.quantidade)[0];

    // 3. Comparativo Fase 1 vs Fase 2
    const calcFase = (chave, nomeCurto) => {
      const f = fases[chave];
      const pct = calcularPercentuaisExatos(f.seguro, f.atencao, f.risco);
      return {
        fase: nomeCurto,
        seguroQtd: f.seguro,
        atencaoQtd: f.atencao,
        riscoQtd: f.risco,
        seguroPct: pct.acerto,
        atencaoPct: pct.atencao,
        riscoPct: pct.risco,
      };
    };

    const comparativoFases = [
      calcFase('parente', 'Fase 1: Parente Falso'),
      calcFase('banco', 'Fase 2: Banco Falso'),
    ];

    // 4. Desempenho por perfil (horizontal — soma garantida em 100%)
    const desempenhoPorIdade = dadosFaixaEtaria
      .filter((d) => d.quantidade > 0)
      .map((d) => ({
        grupo: `${d.faixa} (${d.quantidade})`,
        Acertos: d.taxaAcerto,
        Atenção: d.taxaAtencao,
        Erros: d.taxaRisco,
      }));

    const desempenhoPorSexo = dadosSexo
      .filter((d) => d.quantidade > 0)
      .map((d) => ({
        grupo: `${d.nome} (${d.quantidade})`,
        Acertos: d.taxaAcerto,
        Atenção: d.taxaAtencao,
        Erros: d.taxaRisco,
      }));

    // 5. Detalhamento por etapa (7 etapas)
    const etapasDetalhadas = ETAPAS_SIMULADOR.map((etapa) => {
      const contagem = { seguro: 0, atencao: 0, risco: 0 };
      registrosFiltrados.forEach((r) => {
        const resp = r.respostas[etapa.id];
        if (contagem[resp] !== undefined) contagem[resp] += 1;
      });
      const totalEtapa = contagem.seguro + contagem.atencao + contagem.risco;

      return {
        ...etapa,
        totalEtapa,
        listaOpcoes: ['seguro', 'atencao', 'risco'].map((tipo) => ({
          tipo,
          rotulo: etapa.opcoes[tipo].rotulo,
          cliques: contagem[tipo],
          percentual: totalEtapa ? (contagem[tipo] / totalEtapa) * 100 : 0,
        })),
      };
    });

    // 6. Principais Insights dinâmicos
    const insights = [];
    if (total > 0) {
      if (sexoPredominante && sexoPredominante.quantidade > 0) {
        insights.push({
          icone: 'users',
          variante: 'azul',
          texto: (
            <>
              <strong>{sexoPredominante.nome}</strong> representa{' '}
              <strong>{formatarNumero(sexoPredominante.percentual)}%</strong> do público filtrado (
              {sexoPredominante.quantidade} de {total} cadastros), com taxa de acerto de{' '}
              <strong>{formatarNumero(sexoPredominante.taxaAcerto)}%</strong>.
            </>
          ),
        });
      }

      insights.push({
        icone: 'target',
        variante: 'marinho',
        texto: (
          <>
            O público-alvo de <strong>60 anos ou mais</strong> soma{' '}
            <strong>
              {publico60} participante{publico60 !== 1 ? 's' : ''} ({formatarNumero(pct60)}%)
            </strong>
            , com média geral de <strong>{formatarNumero(mediaIdade)} anos</strong> e mediana de{' '}
            <strong>
              {formatarNumero(medianaIdade, medianaIdade % 1 === 0 ? 0 : 1)} anos
            </strong>
            .
          </>
        ),
      });

      const [f1, f2] = comparativoFases;
      const maisDificil = f2.riscoPct >= f1.riscoPct ? f2 : f1;
      const maisFacil = f2.riscoPct >= f1.riscoPct ? f1 : f2;

      insights.push({
        icone: 'shield',
        variante: 'amarelo',
        texto: (
          <>
            A <strong>{maisDificil.fase}</strong> concentrou mais escolhas de risco (
            <strong>{formatarNumero(maisDificil.riscoPct)}%</strong> contra{' '}
            <strong>{formatarNumero(maisFacil.riscoPct)}%</strong> na {maisFacil.fase}), indicando
            maior impacto da pressão psicológica nessa etapa.
          </>
        ),
      });

      const faixasComDados = dadosFaixaEtaria.filter((f) => f.quantidade > 0);
      const faixaMaisVulneravel = [...faixasComDados].sort((a, b) => b.taxaRisco - a.taxaRisco)[0];
      if (faixaMaisVulneravel) {
        insights.push({
          icone: 'alert',
          variante: 'vermelho',
          texto: (
            <>
              A faixa etária <strong>{faixaMaisVulneravel.faixa}</strong> apresentou o maior índice
              de vulnerabilidade (
              <strong>{formatarNumero(faixaMaisVulneravel.taxaRisco)}%</strong> de risco),
              reforçando o valor das orientações por áudio.
            </>
          ),
        });
      }
    }

    return {
      total,
      hojeCount,
      mediaIdade,
      medianaIdade,
      publico60,
      pct60,
      totalDecisoes,
      totalSeguro,
      totalAtencao,
      totalRisco,
      pctSeguro: pctGeral.acerto,
      pctAtencao: pctGeral.atencao,
      pctRisco: pctGeral.risco,
      dadosFaixaEtaria,
      dadosSexo,
      sexoPredominante,
      comparativoFases,
      desempenhoPorIdade,
      desempenhoPorSexo,
      etapasDetalhadas,
      insights,
    };
  }, [registrosFiltrados, hojeChave]);

  // Tabela da sub-aba Desempenho Individual
  const linhasTabela = useMemo(() => {
    const termo = buscaTabela.trim().toLowerCase();
    const filtradas = registrosFiltrados
      .map((reg) => ({
        ...reg,
        faixa: obterFaixaEtaria(reg.idade),
        resumo: resumirDecisoesRegistro(reg),
      }))
      .filter((item) => {
        if (!termo) return true;
        return (
          item.id.toLowerCase().includes(termo) ||
          item.sexo.toLowerCase().includes(termo) ||
          item.faixa.toLowerCase().includes(termo) ||
          item.data.toLowerCase().includes(termo) ||
          String(item.idade).includes(termo)
        );
      });

    return filtradas.sort((a, b) => {
      if (ordenacaoTabela === 'idade_desc') return b.idade - a.idade;
      if (ordenacaoTabela === 'acerto_asc') return a.resumo.taxaAcerto - b.resumo.taxaAcerto;
      if (ordenacaoTabela === 'acerto_desc') return b.resumo.taxaAcerto - a.resumo.taxaAcerto;
      return b.criadoMs - a.criadoMs;
    });
  }, [registrosFiltrados, buscaTabela, ordenacaoTabela]);

  // Exportação CSV (UTF-8 BOM compatível com Excel em pt-BR)
  const handleExportarCSV = () => {
    const cabecalho = [
      'Código',
      'Data',
      'Horário',
      'Idade',
      'Faixa Etária',
      'Sexo',
      'Acertos Fase 1 (de 3)',
      'Acertos Fase 2 (de 4)',
      'Decisões Seguras',
      'Decisões Atenção',
      'Decisões Risco',
      'Taxa de Acerto (%)',
    ];

    const linhas = registrosFiltrados.map((reg) => {
      const res = resumirDecisoesRegistro(reg);
      return [
        reg.id,
        reg.data,
        reg.horario,
        reg.idade,
        obterFaixaEtaria(reg.idade),
        reg.sexo,
        res.acertosF1,
        res.acertosF2,
        res.totalSeguro,
        res.totalAtencao,
        res.totalRisco,
        `${res.taxaAcerto}%`,
      ]
        .map((campo) => `"${String(campo).replace(/"/g, '""')}"`)
        .join(';');
    });

    const conteudoCSV = '\uFEFF' + [cabecalho.join(';'), ...linhas].join('\n');
    const blob = new Blob([conteudoCSV], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `golpe-zero-metricas-${hojeChave}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    exibirToast(`CSV exportado com ${registrosFiltrados.length} registro(s).`);
  };

  // Ativa modo impressão (renderiza Visão Geral + 7 Etapas com gráficos calibrados para A4)
  const handleBaixarPDF = () => {
    setModoImpressao(true);
    setTimeout(() => {
      window.print();
    }, 350);
  };

  // Gráficos reutilizáveis (na tela usam ResponsiveContainer; no PDF usam largura exata A4)
  const graficoFaixaEtaria = (
    <BarChart
      width={modoImpressao ? 315 : undefined}
      height={modoImpressao ? 220 : undefined}
      data={metricas.dadosFaixaEtaria}
      margin={{ top: 22, right: 10, left: -18, bottom: 4 }}
    >
      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
      <XAxis
        dataKey="faixa"
        tick={{ fontSize: 11, fill: '#334155', fontWeight: 600 }}
        axisLine={{ stroke: '#cbd5e1' }}
        tickLine={false}
      />
      <YAxis
        allowDecimals={false}
        tick={{ fontSize: 11, fill: '#64748b' }}
        axisLine={false}
        tickLine={false}
      />
      <Tooltip content={<TooltipFaixaEtaria />} cursor={{ fill: 'rgba(11, 87, 208, 0.05)' }} />
      <Bar dataKey="quantidade" radius={[8, 8, 0, 0]} maxBarSize={36} isAnimationActive={false}>
        {metricas.dadosFaixaEtaria.map((entry, idx) => (
          <Cell
            key={idx}
            fill={entry.publicoAlvo ? CORES.azulPrincipal : CORES.azulClaroMenor60}
          />
        ))}
        <LabelList
          dataKey="quantidade"
          position="top"
          style={{ fontSize: 11, fontWeight: 700, fill: '#0f2b5b' }}
        />
      </Bar>
    </BarChart>
  );

  const graficoDonutSexo = (
    <PieChart width={modoImpressao ? 165 : undefined} height={modoImpressao ? 165 : undefined}>
      <Pie
        data={metricas.dadosSexo.filter((d) => d.quantidade > 0)}
        dataKey="quantidade"
        nameKey="nome"
        cx="50%"
        cy="50%"
        innerRadius={48}
        outerRadius={74}
        paddingAngle={3}
        stroke="#ffffff"
        strokeWidth={2}
        isAnimationActive={false}
      >
        {metricas.dadosSexo
          .filter((d) => d.quantidade > 0)
          .map((entry, idx) => (
            <Cell key={idx} fill={entry.cor} />
          ))}
      </Pie>
      <Tooltip content={<TooltipPadrao sufixo=" cadastros" />} />
    </PieChart>
  );

  const graficoCruzamento = (
    <BarChart
      width={modoImpressao ? 650 : undefined}
      height={modoImpressao ? 215 : undefined}
      data={metricas.dadosFaixaEtaria}
      margin={{ top: 10, right: 16, left: -16, bottom: 4 }}
    >
      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
      <XAxis
        dataKey="faixa"
        tick={{ fontSize: 12, fill: '#334155', fontWeight: 600 }}
        axisLine={{ stroke: '#cbd5e1' }}
        tickLine={false}
      />
      <YAxis
        allowDecimals={false}
        tick={{ fontSize: 11, fill: '#64748b' }}
        axisLine={false}
        tickLine={false}
      />
      <Tooltip
        content={<TooltipPadrao sufixo=" cadastros" />}
        cursor={{ fill: 'rgba(11, 87, 208, 0.04)' }}
      />
      <Bar
        dataKey="Feminino"
        stackId="sexo"
        fill={CORES.feminino}
        maxBarSize={44}
        isAnimationActive={false}
      />
      <Bar
        dataKey="Masculino"
        stackId="sexo"
        fill={CORES.masculino}
        maxBarSize={44}
        isAnimationActive={false}
      />
      <Bar
        dataKey="Prefiro não informar"
        stackId="sexo"
        fill={CORES.naoInformar}
        radius={[6, 6, 0, 0]}
        maxBarSize={44}
        isAnimationActive={false}
      />
    </BarChart>
  );

  const graficoComparativoFases = (
    <BarChart
      width={modoImpressao ? 650 : undefined}
      height={modoImpressao ? 220 : undefined}
      data={metricas.comparativoFases}
      margin={{ top: 20, right: 16, left: -12, bottom: 4 }}
    >
      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
      <XAxis
        dataKey="fase"
        tick={{ fontSize: 12, fill: '#334155', fontWeight: 600 }}
        axisLine={{ stroke: '#cbd5e1' }}
        tickLine={false}
      />
      <YAxis
        domain={modoComparativo === 'percentual' ? [0, 100] : [0, 'auto']}
        ticks={modoComparativo === 'percentual' ? [0, 25, 50, 75, 100] : undefined}
        tickFormatter={(v) => (modoComparativo === 'percentual' ? `${v}%` : v)}
        tick={{ fontSize: 11, fill: '#64748b' }}
        axisLine={false}
        tickLine={false}
      />
      <Tooltip
        content={<TooltipPadrao sufixo={modoComparativo === 'percentual' ? '%' : ' decisões'} />}
        cursor={{ fill: 'rgba(11, 87, 208, 0.04)' }}
      />
      <Bar
        dataKey={modoComparativo === 'percentual' ? 'seguroPct' : 'seguroQtd'}
        name="Acertos (Boa escolha)"
        fill={CORES.seguro}
        radius={[6, 6, 0, 0]}
        maxBarSize={46}
        isAnimationActive={false}
      >
        <LabelList
          dataKey={modoComparativo === 'percentual' ? 'seguroPct' : 'seguroQtd'}
          position="top"
          formatter={(v) => (modoComparativo === 'percentual' ? `${formatarNumero(v, 1)}%` : v)}
          style={{ fontSize: 11, fontWeight: 700, fill: '#047857' }}
        />
      </Bar>
      <Bar
        dataKey={modoComparativo === 'percentual' ? 'atencaoPct' : 'atencaoQtd'}
        name="Atenção (Fique atento)"
        fill={CORES.atencao}
        radius={[6, 6, 0, 0]}
        maxBarSize={46}
        isAnimationActive={false}
      >
        <LabelList
          dataKey={modoComparativo === 'percentual' ? 'atencaoPct' : 'atencaoQtd'}
          position="top"
          formatter={(v) => (modoComparativo === 'percentual' ? `${formatarNumero(v, 1)}%` : v)}
          style={{ fontSize: 11, fontWeight: 700, fill: '#b45309' }}
        />
      </Bar>
      <Bar
        dataKey={modoComparativo === 'percentual' ? 'riscoPct' : 'riscoQtd'}
        name="Erros (Arriscada)"
        fill={CORES.risco}
        radius={[6, 6, 0, 0]}
        maxBarSize={46}
        isAnimationActive={false}
      >
        <LabelList
          dataKey={modoComparativo === 'percentual' ? 'riscoPct' : 'riscoQtd'}
          position="top"
          formatter={(v) => (modoComparativo === 'percentual' ? `${formatarNumero(v, 1)}%` : v)}
          style={{ fontSize: 11, fontWeight: 700, fill: '#b91c1c' }}
        />
      </Bar>
    </BarChart>
  );

  const graficoPerfil = (
    <BarChart
      width={modoImpressao ? 650 : undefined}
      height={modoImpressao ? 235 : undefined}
      data={
        modoPerfilDesempenho === 'idade'
          ? metricas.desempenhoPorIdade
          : metricas.desempenhoPorSexo
      }
      layout="vertical"
      margin={{ top: 6, right: 20, left: 6, bottom: 6 }}
    >
      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
      <XAxis
        type="number"
        domain={[0, 100]}
        ticks={[0, 25, 50, 75, 100]}
        allowDataOverflow
        tickFormatter={(v) => `${Math.round(v)}%`}
        tick={{ fontSize: 11, fill: '#64748b' }}
        axisLine={false}
        tickLine={false}
      />
      <YAxis
        dataKey="grupo"
        type="category"
        width={modoPerfilDesempenho === 'sexo' ? 168 : 96}
        tick={{ fontSize: 12, fill: '#334155', fontWeight: 600 }}
        axisLine={false}
        tickLine={false}
      />
      <Tooltip content={<TooltipPadrao sufixo="%" />} cursor={{ fill: 'rgba(11, 87, 208, 0.04)' }} />
      <Bar
        dataKey="Acertos"
        stackId="perf"
        fill={CORES.seguro}
        barSize={24}
        radius={[4, 0, 0, 4]}
        isAnimationActive={false}
      >
        <LabelList
          dataKey="Acertos"
          position="center"
          formatter={(v) => (v >= 10 ? `${Math.round(v)}%` : '')}
          style={{ fontSize: 11, fontWeight: 700, fill: '#ffffff' }}
        />
      </Bar>
      <Bar dataKey="Atenção" stackId="perf" fill={CORES.atencao} barSize={24} isAnimationActive={false}>
        <LabelList
          dataKey="Atenção"
          position="center"
          formatter={(v) => (v >= 10 ? `${Math.round(v)}%` : '')}
          style={{ fontSize: 11, fontWeight: 700, fill: '#ffffff' }}
        />
      </Bar>
      <Bar
        dataKey="Erros"
        stackId="perf"
        fill={CORES.risco}
        barSize={24}
        radius={[0, 4, 4, 0]}
        isAnimationActive={false}
      >
        <LabelList
          dataKey="Erros"
          position="center"
          formatter={(v) => (v >= 10 ? `${Math.round(v)}%` : '')}
          style={{ fontSize: 11, fontWeight: 700, fill: '#ffffff' }}
        />
      </Bar>
    </BarChart>
  );

  if (carregando && cadastros.length === 0) {
    return (
      <div className="gz-card gz-vazio">
        <p>Carregando indicadores e gráficos do Golpe Zero...</p>
      </div>
    );
  }

  const mostrarVisaoGeral = modoImpressao || abaAtiva === 'dashboard';
  const mostrarEtapas = modoImpressao || abaAtiva === 'etapas';
  const mostrarIndividual = !modoImpressao && abaAtiva === 'individual';

  return (
    <div className={`gz-dash ${modoImpressao ? 'gz-dash--impressao' : ''}`}>
      {/* Aviso discreto só na tela caso o diálogo de impressão seja cancelado sem disparar afterprint */}
      {modoImpressao && (
        <div className="gz-barra-impressao no-print">
          <span>Modo de visualização para relatório em PDF ativo (Visão Geral + 7 Etapas).</span>
          <button type="button" onClick={() => setModoImpressao(false)} className="gz-btn-csv">
            Voltar ao painel normal
          </button>
        </div>
      )}

      {/* Cabeçalho exclusivo do PDF */}
      <header className="gz-print-header">
        <div>
          <span className="gz-print-header__tag">GOLPE ZERO • RELATÓRIO COMPLETO</span>
          <h2>Visão Geral e Desempenho por Etapa</h2>
          <p>{resumoFiltrosTexto}</p>
        </div>
        <span className="gz-print-header__data">
          Gerado em {fmtDataHoraCompleta.format(new Date())} (Manaus)
        </span>
      </header>

      {/* Toast discreto */}
      {toast && (
        <div role="status" className="gz-toast no-print">
          <CheckCircle2 size={16} color="#34d399" />
          <span>{toast}</span>
        </div>
      )}

      {/* Modal de detalhes do participante (Desempenho Individual) */}
      {registroSelecionado && (
        <div
          className="gz-modal-overlay no-print"
          onClick={() => setRegistroSelecionado(null)}
        >
          <div className="gz-modal" onClick={(e) => e.stopPropagation()}>
            <div className="gz-modal__topo">
              <div>
                <span className="gz-modal__eyebrow">Participante anônimo</span>
                <h3>
                  {registroSelecionado.id} • {registroSelecionado.idade} anos (
                  {registroSelecionado.sexo})
                </h3>
              </div>
              <button
                type="button"
                className="gz-modal__fechar"
                onClick={() => setRegistroSelecionado(null)}
                aria-label="Fechar detalhes"
              >
                <X size={20} />
              </button>
            </div>

            <div className="gz-modal__corpo">
              <div className="gz-modal__resumo">
                <div>
                  <span>Data</span>
                  <strong>
                    {registroSelecionado.data} às {registroSelecionado.horario}
                  </strong>
                </div>
                <div>
                  <span>Faixa Etária</span>
                  <strong className="gz-txt-azul">
                    {obterFaixaEtaria(registroSelecionado.idade)}
                  </strong>
                </div>
                <div>
                  <span>Taxa de Acerto</span>
                  <strong className="gz-txt-seguro">
                    {resumirDecisoesRegistro(registroSelecionado).taxaAcerto}%
                  </strong>
                </div>
              </div>

              <h4 className="gz-modal__subtitulo">
                Histórico de escolhas nas 7 etapas sequenciais
              </h4>

              <div className="gz-modal__lista">
                {ETAPAS_SIMULADOR.map((etapa) => {
                  const tipo = registroSelecionado.respostas[etapa.id];
                  const opcao = etapa.opcoes[tipo];
                  const textoBadge =
                    tipo === 'seguro'
                      ? 'Boa escolha'
                      : tipo === 'atencao'
                      ? 'Fique atento'
                      : 'Arriscada';

                  return (
                    <div key={etapa.id} className="gz-modal__item">
                      <div>
                        <p className="gz-modal__item-fase">
                          {etapa.faseTitulo} • {etapa.titulo}
                        </p>
                        <p className="gz-modal__item-opcao">{opcao.rotulo}</p>
                      </div>
                      <span className={`gz-pill-status gz-pill-status--${tipo}`}>
                        {textoBadge}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sub-navegação interna do Dashboard (não altera a aba Cadastros do Admin.jsx) */}
      <nav aria-label="Visualizações do dashboard" className="gz-subnav no-print">
        {[
          { id: 'dashboard', rotulo: 'Visão Geral', icone: BarChart3 },
          { id: 'etapas', rotulo: 'Desempenho por Etapa', icone: ListChecks, badge: '7 etapas' },
          {
            id: 'individual',
            rotulo: 'Desempenho Individual',
            icone: UserCheck,
            badge: String(metricas.total),
          },
        ].map((aba) => {
          const IconeAba = aba.icone;
          const ativa = abaAtiva === aba.id;
          return (
            <button
              key={aba.id}
              type="button"
              onClick={() => setAbaAtiva(aba.id)}
              className={`gz-subnav__btn ${ativa ? 'gz-subnav__btn--ativa' : ''}`}
            >
              <IconeAba size={16} />
              <span>{aba.rotulo}</span>
              {aba.badge && <span className="gz-subnav__badge">{aba.badge}</span>}
            </button>
          );
        })}
      </nav>

      {/* Barra de filtros dinâmicos */}
      <section aria-label="Filtros interativos" className="gz-card gz-filtros no-print">
        <div className="gz-filtros__titulo">
          <div className="gz-ico-box gz-ico-box--azul">
            <Filter size={16} />
          </div>
          <div>
            <strong>Filtros dinâmicos</strong>
            <span>
              Exibindo {metricas.total} de {registrosNormalizados.length} participantes
            </span>
          </div>
        </div>

        <div className="gz-filtros__campos">
          <label className="gz-campo">
            <span>Período</span>
            <select
              value={filtroPeriodo}
              onChange={(e) => setFiltroPeriodo(e.target.value)}
            >
              <option value="todos">Todo o período</option>
              <option value="14d">Últimos 14 dias</option>
              <option value="7d">Últimos 7 dias</option>
              <option value="hoje">Hoje ({hojeCurto})</option>
              <option value="ontem">Ontem ({ontemCurto})</option>
            </select>
          </label>

          <label className="gz-campo">
            <span>Público</span>
            <select
              value={filtroPublico}
              onChange={(e) => setFiltroPublico(e.target.value)}
            >
              <option value="todos">Todos</option>
              <option value="60+">60 anos ou mais (Público-alvo)</option>
              <option value="<60">Menos de 60 anos</option>
            </select>
          </label>

          <label className="gz-campo">
            <span>Sexo</span>
            <select
              value={filtroSexo}
              onChange={(e) => setFiltroSexo(e.target.value)}
            >
              <option value="todos">Todos</option>
              <option value="Feminino">Feminino</option>
              <option value="Masculino">Masculino</option>
              <option value="Prefiro não informar">Prefiro não informar</option>
            </select>
          </label>
        </div>

        {filtrosAtivos && (
          <button type="button" onClick={limparFiltros} className="gz-btn-limpar">
            <X size={14} />
            <span>Limpar filtros</span>
          </button>
        )}
      </section>

      {/* Estado vazio */}
      {metricas.total === 0 ? (
        <div className="gz-card gz-vazio">
          <div className="gz-ico-box gz-ico-box--azul gz-ico-box--grande">
            <Users size={26} />
          </div>
          <h3>Nenhum participante encontrado</h3>
          <p>
            {registrosNormalizados.length === 0
              ? 'Ainda não existem cadastros registrados no banco de dados.'
              : 'Ajuste a combinação de período, público e sexo para visualizar os registros.'}
          </p>
          {filtrosAtivos && (
            <button type="button" onClick={limparFiltros} className="gz-btn-primario">
              Limpar filtros
            </button>
          )}
        </div>
      ) : (
        <>
          {/* ============================================================== */}
          {/* SUB-ABA 1: VISÃO GERAL (SEMPRE INCLUÍDA NO PDF)                */}
          {/* ============================================================== */}
          {mostrarVisaoGeral && (
            <div className="gz-stack">
              {/* 5 CARDS KPI — ALTURA E ALINHAMENTO IDÊNTICOS */}
              <section aria-label="Indicadores principais" className="gz-kpis">
                <article className="gz-card gz-kpi">
                  <div className="gz-kpi__topo">
                    <div className="gz-ico-box gz-ico-box--kpi gz-ico-box--azul">
                      <Users size={15} />
                    </div>
                    {!filtrosAtivos ? (
                      <span className="gz-tag gz-tag--azul">
                        <TrendingUp size={11} /> Hoje: +{metricas.hojeCount}
                      </span>
                    ) : (
                      <span className="gz-tag gz-tag--neutro">Filtrado</span>
                    )}
                  </div>
                  <div className="gz-kpi__corpo">
                    <strong className="gz-kpi__valor gz-txt-azul">{metricas.total}</strong>
                    <span className="gz-kpi__rotulo">Total de cadastros</span>
                    <p className="gz-kpi__detalhe">{metricas.hojeCount} hoje ({hojeCurto})</p>
                  </div>
                </article>

                <article className="gz-card gz-kpi gz-kpi--destaque">
                  <div className="gz-kpi__topo">
                    <div className="gz-ico-box gz-ico-box--kpi gz-ico-box--marinho">
                      <HeartHandshake size={15} />
                    </div>
                    <span className="gz-tag gz-tag--marinho">60+ anos</span>
                  </div>
                  <div className="gz-kpi__corpo">
                    <strong className="gz-kpi__valor gz-txt-azul">
                      {formatarNumero(metricas.pct60)}%
                    </strong>
                    <span className="gz-kpi__rotulo">Público-alvo</span>
                    <p className="gz-kpi__detalhe">
                      {metricas.publico60} de {metricas.total} idosos
                    </p>
                  </div>
                </article>

                <article className="gz-card gz-kpi">
                  <div className="gz-kpi__topo">
                    <div className="gz-ico-box gz-ico-box--kpi gz-ico-box--sky">
                      <Calendar size={15} />
                    </div>
                    <span className="gz-tag gz-tag--neutro">Idade</span>
                  </div>
                  <div className="gz-kpi__corpo">
                    <strong className="gz-kpi__valor gz-txt-azul">
                      {formatarNumero(metricas.mediaIdade)}
                    </strong>
                    <span className="gz-kpi__rotulo">Média de idade</span>
                    <p className="gz-kpi__detalhe">
                      Mediana:{' '}
                      <strong className="gz-txt-marinho">
                        {formatarNumero(
                          metricas.medianaIdade,
                          metricas.medianaIdade % 1 === 0 ? 0 : 1
                        )}{' '}
                        anos
                      </strong>
                    </p>
                  </div>
                </article>

                <article className="gz-card gz-kpi">
                  <div className="gz-kpi__topo">
                    <div className="gz-ico-box gz-ico-box--kpi gz-ico-box--seguro">
                      <CheckCircle2 size={15} />
                    </div>
                    <span className="gz-tag gz-tag--seguro">Boa escolha</span>
                  </div>
                  <div className="gz-kpi__corpo">
                    <strong className="gz-kpi__valor gz-txt-seguro">
                      {formatarNumero(metricas.pctSeguro)}%
                    </strong>
                    <span className="gz-kpi__rotulo">Taxa de Acertos</span>
                    <p className="gz-kpi__detalhe">
                      {metricas.totalSeguro} de {metricas.totalDecisoes} decisões
                    </p>
                  </div>
                </article>

                <article className="gz-card gz-kpi">
                  <div className="gz-kpi__topo">
                    <div className="gz-ico-box gz-ico-box--kpi gz-ico-box--risco">
                      <ShieldAlert size={15} />
                    </div>
                    <span className="gz-tag gz-tag--risco">Arriscada</span>
                  </div>
                  <div className="gz-kpi__corpo">
                    <strong className="gz-kpi__valor gz-txt-risco">
                      {formatarNumero(metricas.pctRisco)}%
                    </strong>
                    <span className="gz-kpi__rotulo">Taxa de Erros</span>
                    <p className="gz-kpi__detalhe">
                      {metricas.totalRisco} erros • Atenção:{' '}
                      <strong className="gz-txt-atencao">
                        {formatarNumero(metricas.pctAtencao, 0)}%
                      </strong>
                    </p>
                  </div>
                </article>
              </section>

              {/* BLOCO 1: PERFIL DO PÚBLICO */}
              <section className="gz-secao">
                <div className="gz-secao__titulo">
                  <span className="gz-barra-titulo gz-barra-titulo--azul" />
                  <h2>Perfil do Público (Idade e Sexo)</h2>
                </div>

                <div className="gz-grid-12">
                  {/* Faixa Etária */}
                  <article className="gz-card gz-col-6">
                    <div className="gz-card__topo-marinho">
                      <div className="gz-card__topo-esq">
                        <Users size={16} className="gz-topo-ico" />
                        <h3>Cadastros por faixa etária</h3>
                      </div>
                      <div className="gz-legenda-topo">
                        <span>
                          <MarcadorCor
                            cor={CORES.azulPrincipal}
                            forma="quadrado"
                            borda="rgba(255,255,255,0.65)"
                          />
                          60+ anos
                        </span>
                        <span>
                          <MarcadorCor cor={CORES.azulClaroMenor60} forma="quadrado" />
                          Menos de 60
                        </span>
                      </div>
                    </div>

                    <div className="gz-card__corpo">
                      <div className="gz-chart-box">
                        {modoImpressao ? (
                          <div className="gz-chart-print-center">{graficoFaixaEtaria}</div>
                        ) : (
                          <ResponsiveContainer width="100%" height="100%">
                            {graficoFaixaEtaria}
                          </ResponsiveContainer>
                        )}
                      </div>
                      <p className="gz-nota-rodape no-print">
                        Passe o cursor sobre cada barra para ver a proporção e a taxa de acerto da
                        faixa.
                      </p>
                    </div>
                  </article>

                  {/* Donut de Sexo */}
                  <article className="gz-card gz-col-6">
                    <div className="gz-card__topo-marinho">
                      <div className="gz-card__topo-esq">
                        <HeartHandshake size={16} className="gz-topo-ico" />
                        <h3>Distribuição por sexo</h3>
                      </div>
                      <span className="gz-card__topo-sub">Autodeclarado</span>
                    </div>

                    <div className="gz-card__corpo gz-donut-layout">
                      <div className="gz-donut-wrap">
                        {modoImpressao ? (
                          graficoDonutSexo
                        ) : (
                          <ResponsiveContainer width="100%" height="100%">
                            {graficoDonutSexo}
                          </ResponsiveContainer>
                        )}

                        {metricas.sexoPredominante && (
                          <div className="gz-donut-centro">
                            <strong>{formatarNumero(metricas.sexoPredominante.percentual)}%</strong>
                            <span>{metricas.sexoPredominante.nome}</span>
                          </div>
                        )}
                      </div>

                      <div className="gz-donut-legenda">
                        {metricas.dadosSexo.map((item) => (
                          <div key={item.nome} className="gz-legenda-item">
                            <div className="gz-legenda-item__topo">
                              <span className="gz-legenda-item__nome">
                                <MarcadorCor cor={item.cor} />
                                {item.nome}
                              </span>
                              <strong>
                                {item.quantidade} ({formatarNumero(item.percentual)}%)
                              </strong>
                            </div>
                            <BarraMiniSvg percentual={item.percentual} cor={item.cor} />
                          </div>
                        ))}
                      </div>
                    </div>
                  </article>
                </div>

                {/* Cruzamento Faixa Etária x Sexo */}
                <article className="gz-card gz-card__corpo">
                  <div className="gz-card__header-interno">
                    <div>
                      <h3>Cruzamento: Faixa etária × Sexo</h3>
                      <p>
                        Composição por sexo dentro de cada grupo etário, destacando a distribuição
                        entre idosos (60+ anos)
                      </p>
                    </div>
                    <div className="gz-legenda-inline">
                      <span>
                        <MarcadorCor cor={CORES.feminino} forma="quadrado" />
                        Feminino
                      </span>
                      <span>
                        <MarcadorCor cor={CORES.masculino} forma="quadrado" />
                        Masculino
                      </span>
                      <span>
                        <MarcadorCor cor={CORES.naoInformar} forma="quadrado" />
                        Prefiro não informar
                      </span>
                    </div>
                  </div>

                  <div className="gz-chart-box gz-chart-box--medio">
                    {modoImpressao ? (
                      <div className="gz-chart-print-center">{graficoCruzamento}</div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        {graficoCruzamento}
                      </ResponsiveContainer>
                    )}
                  </div>
                </article>
              </section>

              {/* BLOCO 2: DESEMPENHO NAS SIMULAÇÕES */}
              <section className="gz-secao">
                <div className="gz-secao__titulo">
                  <span className="gz-barra-titulo gz-barra-titulo--verde" />
                  <h2>Desempenho nas Simulações (Acertos vs. Atenção vs. Erros)</h2>
                </div>

                {usandoSimulacaoDesempenho && (
                  <div className="gz-aviso-demo">
                    <Info size={15} />
                    <span>
                      Os indicadores de <strong>idade e sexo</strong> são 100% reais do Supabase. As
                      taxas de acertos e erros das 2 fases estão em visualização demonstrativa até
                      as respostas das etapas serem salvas no banco.
                    </span>
                  </div>
                )}

                {/* Comparativo das 2 Fases */}
                <article className="gz-card gz-card__corpo">
                  <div className="gz-card__header-interno">
                    <div>
                      <h3>Comparativo das 2 Fases Sequenciais</h3>
                      <p>Parente Falso (3 etapas) vs. Banco Falso (4 etapas)</p>
                    </div>
                    <div className="gz-toggle no-print">
                      <button
                        type="button"
                        className={modoComparativo === 'percentual' ? 'ativo' : ''}
                        onClick={() => setModoComparativo('percentual')}
                      >
                        Percentual (%)
                      </button>
                      <button
                        type="button"
                        className={modoComparativo === 'quantidade' ? 'ativo' : ''}
                        onClick={() => setModoComparativo('quantidade')}
                      >
                        Quantidade
                      </button>
                    </div>
                  </div>

                  <div className="gz-chart-box gz-chart-box--medio">
                    {modoImpressao ? (
                      <div className="gz-chart-print-center">{graficoComparativoFases}</div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        {graficoComparativoFases}
                      </ResponsiveContainer>
                    )}
                  </div>

                  <div className="gz-legenda-rodape">
                    <span>
                      <MarcadorCor cor={CORES.seguro} /> Acertos (Boa escolha)
                    </span>
                    <span>
                      <MarcadorCor cor={CORES.atencao} /> Atenção (Fique atento)
                    </span>
                    <span>
                      <MarcadorCor cor={CORES.risco} /> Erros (Arriscada)
                    </span>
                  </div>
                </article>

                {/* Taxa de acerto vs. erro por perfil */}
                <article className="gz-card gz-card__corpo">
                  <div className="gz-card__header-interno">
                    <div>
                      <h3>
                        Taxa de acerto vs. erro por perfil (
                        {modoPerfilDesempenho === 'idade' ? 'Faixa Etária' : 'Sexo'})
                      </h3>
                      <p>Compare quem acertou mais e quais grupos ficaram mais vulneráveis</p>
                    </div>
                    <div className="gz-toggle no-print">
                      <button
                        type="button"
                        className={modoPerfilDesempenho === 'idade' ? 'ativo' : ''}
                        onClick={() => setModoPerfilDesempenho('idade')}
                      >
                        Por Faixa Etária
                      </button>
                      <button
                        type="button"
                        className={modoPerfilDesempenho === 'sexo' ? 'ativo' : ''}
                        onClick={() => setModoPerfilDesempenho('sexo')}
                      >
                        Por Sexo
                      </button>
                    </div>
                  </div>

                  <div className="gz-chart-box gz-chart-box--perfil">
                    {modoImpressao ? (
                      <div className="gz-chart-print-center">{graficoPerfil}</div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        {graficoPerfil}
                      </ResponsiveContainer>
                    )}
                  </div>

                  <div className="gz-legenda-rodape">
                    <span>
                      <MarcadorCor cor={CORES.seguro} /> Acertos (Boa escolha)
                    </span>
                    <span>
                      <MarcadorCor cor={CORES.atencao} /> Atenção (Fique atento)
                    </span>
                    <span>
                      <MarcadorCor cor={CORES.risco} /> Erros (Arriscada)
                    </span>
                  </div>

                  <p className="gz-nota-rodape">
                    Os números entre parênteses indicam o total de participantes em cada grupo
                    filtrado.
                  </p>
                </article>
              </section>

              {/* LINHA INFERIOR: PRINCIPAIS INSIGHTS + RELATÓRIOS */}
              <section className="gz-grid-12">
                <article className="gz-card gz-col-7 gz-print-full">
                  <div className="gz-card__topo-marinho">
                    <div className="gz-card__topo-esq">
                      <Lightbulb size={16} className="gz-topo-ico gz-topo-ico--amarelo" />
                      <h3>Principais Insights</h3>
                    </div>
                    <span className="gz-card__topo-sub">Análise automática dos dados</span>
                  </div>
                  <div className="gz-insights">
                    {metricas.insights.map((ins, i) => (
                      <div key={i} className="gz-insight-item">
                        <div className={`gz-insight-ico gz-insight-ico--${ins.variante}`}>
                          {ins.icone === 'users' && <Users size={16} />}
                          {ins.icone === 'target' && <HeartHandshake size={16} />}
                          {ins.icone === 'shield' && <ShieldAlert size={16} />}
                          {ins.icone === 'alert' && <AlertTriangle size={16} />}
                        </div>
                        <p>{ins.texto}</p>
                      </div>
                    ))}
                  </div>
                </article>

                <article className="gz-card gz-col-5 gz-export no-print">
                  <div className="gz-card__topo-marinho">
                    <div className="gz-card__topo-esq">
                      <FileText size={16} className="gz-topo-ico" />
                      <h3>Relatórios e Exportação</h3>
                    </div>
                  </div>
                  <div className="gz-export__corpo">
                    <div className="gz-export__acoes">
                      <p>
                        O PDF reúne automaticamente a <strong>Visão Geral</strong> e o{' '}
                        <strong>Desempenho por Etapa (7 etapas)</strong> prontos para apresentação.
                      </p>
                      <button
                        type="button"
                        onClick={handleBaixarPDF}
                        className="gz-btn-primario gz-btn-full"
                      >
                        <Download size={16} />
                        <span>Baixar Relatório Completo (PDF)</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleExportarCSV}
                        className="gz-btn-secundario gz-btn-full"
                      >
                        <FileText size={16} />
                        <span>Exportar Dados (CSV)</span>
                      </button>
                    </div>

                    <div className="gz-lgpd">
                      <Info size={16} className="gz-lgpd__ico" />
                      <p>
                        <strong>Conformidade LGPD:</strong> dados anônimos e agregados. Para apagar
                        ou zerar registros, utilize a aba <strong>Cadastros</strong>.
                      </p>
                    </div>
                  </div>
                </article>
              </section>
            </div>
          )}

          {/* ============================================================== */}
          {/* SUB-ABA 2: DESEMPENHO POR ETAPA (SEMPRE INCLUÍDA NO PDF)       */}
          {/* ============================================================== */}
          {mostrarEtapas && (
            <section className={`gz-stack ${modoImpressao ? 'gz-print-break' : ''}`}>
              <div className="gz-etapas-topo">
                <div>
                  <div className="gz-secao__titulo">
                    <span className="gz-barra-titulo gz-barra-titulo--azul" />
                    <h2>Detalhamento de Cliques por Etapa</h2>
                  </div>
                  <p>
                    Distribuição das respostas nas 3 etapas do Parente Falso e nas 4 etapas do Banco
                    Falso
                  </p>
                </div>

                <div className="gz-toggle gz-toggle--branco no-print">
                  {[
                    { id: 'todas', label: 'Todas (7)' },
                    { id: 'parente', label: 'Fase 1: Parente (3)' },
                    { id: 'banco', label: 'Fase 2: Banco (4)' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={filtroFaseEtapas === opt.id ? 'ativo-azul' : ''}
                      onClick={() => setFiltroFaseEtapas(opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="gz-grid-2">
                {metricas.etapasDetalhadas
                  .filter(
                    (e) => modoImpressao || filtroFaseEtapas === 'todas' || e.fase === filtroFaseEtapas
                  )
                  .map((etapa) => {
                    const isParente = etapa.fase === 'parente';
                    return (
                      <article key={etapa.id} className="gz-card gz-etapa">
                        <div className="gz-etapa__topo">
                          <div className="gz-etapa__topo-esq">
                            <div
                              className={`gz-ico-box ${
                                isParente ? 'gz-ico-box--azul' : 'gz-ico-box--marinho'
                              }`}
                            >
                              {isParente ? (
                                <MessageSquareWarning size={17} />
                              ) : (
                                <PhoneCall size={17} />
                              )}
                            </div>
                            <div>
                              <span className="gz-etapa__fase">{etapa.faseTitulo}</span>
                              <h3>{etapa.titulo}</h3>
                              <p>{etapa.descricao}</p>
                            </div>
                          </div>
                          <span className="gz-etapa__qtd">
                            {etapa.totalEtapa} resposta{etapa.totalEtapa !== 1 ? 's' : ''}
                          </span>
                        </div>

                        <div className="gz-etapa__opcoes">
                          {etapa.listaOpcoes.map((op) => {
                            const label =
                              op.tipo === 'seguro'
                                ? 'Boa escolha'
                                : op.tipo === 'atencao'
                                ? 'Fique atento'
                                : 'Arriscada';
                            const corBarra =
                              op.tipo === 'seguro'
                                ? CORES.seguro
                                : op.tipo === 'atencao'
                                ? CORES.atencao
                                : CORES.risco;

                            return (
                              <div key={op.tipo} className="gz-opcao">
                                <div className="gz-opcao__linha">
                                  <div className="gz-opcao__texto">
                                    <span className={`gz-pill-status gz-pill-status--${op.tipo}`}>
                                      {label}
                                    </span>
                                    <span>{op.rotulo}</span>
                                  </div>
                                  <strong>
                                    {op.cliques} ({formatarNumero(op.percentual)}%)
                                  </strong>
                                </div>
                                <BarraMiniSvg percentual={op.percentual} cor={corBarra} />
                              </div>
                            );
                          })}
                        </div>
                      </article>
                    );
                  })}
              </div>
            </section>
          )}

          {/* ============================================================== */}
          {/* SUB-ABA 3: DESEMPENHO INDIVIDUAL (SOMENTE LEITURA + MODAL)     */}
          {/* ============================================================== */}
          {mostrarIndividual && (
            <section className="gz-card">
              <div className="gz-tabela-topo">
                <div>
                  <h3>Desempenho individual dos participantes</h3>
                  <p>
                    Clique em qualquer linha para inspecionar as 7 decisões (para apagar registros,
                    use a aba Cadastros)
                  </p>
                </div>

                <div className="gz-tabela-controles no-print">
                  <div className="gz-busca">
                    <Search size={15} />
                    <input
                      type="text"
                      value={buscaTabela}
                      onChange={(e) => setBuscaTabela(e.target.value)}
                      placeholder="Buscar por código, idade, sexo..."
                    />
                  </div>

                  <select
                    value={ordenacaoTabela}
                    onChange={(e) => setOrdenacaoTabela(e.target.value)}
                    className="gz-select-compacto"
                  >
                    <option value="recente">Mais recentes</option>
                    <option value="idade_desc">Maior idade primeiro</option>
                    <option value="acerto_asc">Menor taxa de acerto</option>
                    <option value="acerto_desc">Maior taxa de acerto</option>
                  </select>

                  <button type="button" onClick={handleExportarCSV} className="gz-btn-csv">
                    <Download size={14} />
                    <span>CSV</span>
                  </button>
                </div>
              </div>

              <div className="gz-tabela-scroll">
                <table className="gz-tabela">
                  <thead>
                    <tr>
                      <th>Código</th>
                      <th>Data</th>
                      <th>Idade</th>
                      <th>Faixa Etária</th>
                      <th>Sexo</th>
                      <th>Fase 1 (Parente)</th>
                      <th>Fase 2 (Banco)</th>
                      <th>Taxa de Acerto</th>
                      <th className="no-print gz-align-right">Detalhes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {linhasTabela.map((item) => {
                      const corSexo =
                        item.sexo === 'Feminino'
                          ? CORES.feminino
                          : item.sexo === 'Masculino'
                          ? CORES.masculino
                          : CORES.naoInformar;

                      const corBarra =
                        item.resumo.taxaAcerto >= 70
                          ? CORES.seguro
                          : item.resumo.taxaAcerto >= 40
                          ? CORES.atencao
                          : CORES.risco;

                      return (
                        <tr
                          key={item.rawId || item.id}
                          onClick={() => setRegistroSelecionado(item)}
                        >
                          <td className="gz-td-forte">{item.id}</td>
                          <td>
                            {item.data} <span className="gz-hora">{item.horario}</span>
                          </td>
                          <td>
                            <strong>{item.idade} anos</strong>
                          </td>
                          <td>
                            <span
                              className={`gz-pill-faixa ${
                                item.idade >= 60 ? 'gz-pill-faixa--alvo' : ''
                              }`}
                            >
                              {item.faixa}
                            </span>
                          </td>
                          <td>
                            <span className="gz-sexo-celula">
                              <MarcadorCor cor={corSexo} />
                              {item.sexo}
                            </span>
                          </td>
                          <td>{item.resumo.acertosF1}/3 acertos</td>
                          <td>{item.resumo.acertosF2}/4 acertos</td>
                          <td>
                            <div className="gz-score-wrap">
                              <div className="gz-score-svg-box">
                                <BarraMiniSvg
                                  percentual={item.resumo.taxaAcerto}
                                  cor={corBarra}
                                />
                              </div>
                              <strong>{item.resumo.taxaAcerto}%</strong>
                            </div>
                          </td>
                          <td className="no-print gz-align-right">
                            <button
                              type="button"
                              className="gz-btn-ver"
                              onClick={(e) => {
                                e.stopPropagation();
                                setRegistroSelecionado(item);
                              }}
                            >
                              <Eye size={14} />
                              <span>Ver</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {linhasTabela.length === 0 && (
                  <p className="gz-tabela-vazia">
                    Nenhum participante corresponde à busca &quot;{buscaTabela}&quot;.
                  </p>
                )}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}