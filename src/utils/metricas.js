/**
 * metricas.js — cálculos do Dashboard da área administrativa.
 *
 * Todas as funções são PURAS: recebem a lista de cadastros (e, quando
 * preciso, a data de "agora") e devolvem números prontos para a tela, sem
 * acessar rede, armazenamento ou o relógio por conta própria. Isso facilita
 * testar e garante que o Dashboard sempre reflete a lista atual.
 *
 * Datas são agrupadas pelo dia no fuso America/Manaus.
 *
 * Formato de cada cadastro: { id, idade, sexo, criado_em }.
 */

export const FUSO = 'America/Manaus';
export const IDADE_PUBLICO_ALVO = 60;
export const DIAS_NO_GRAFICO = 14;

export const SEXOS = [
  { valor: 'feminino', rotulo: 'Feminino' },
  { valor: 'masculino', rotulo: 'Masculino' },
  { valor: 'nao_informado', rotulo: 'Prefiro não informar' },
];

export const FAIXAS_ETARIAS = [
  { rotulo: 'Até 39', min: 0, max: 39 },
  { rotulo: '40–49', min: 40, max: 49 },
  { rotulo: '50–59', min: 50, max: 59 },
  { rotulo: '60–69', min: 60, max: 69 },
  { rotulo: '70–79', min: 70, max: 79 },
  { rotulo: '80+', min: 80, max: Infinity },
];

// --- Datas -----------------------------------------------------------------

// "en-CA" formata como AAAA-MM-DD, o que serve de chave ordenável por dia.
const formatoChaveDia = new Intl.DateTimeFormat('en-CA', {
  timeZone: FUSO,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** Dia (AAAA-MM-DD) em que a data cai no fuso de Manaus, ou null se inválida. */
export function chaveDia(data) {
  const d = data instanceof Date ? data : new Date(data);
  return Number.isNaN(d.getTime()) ? null : formatoChaveDia.format(d);
}

/** Lista das chaves dos últimos `quantidade` dias, terminando em `hojeChave`. */
export function ultimosDias(hojeChave, quantidade = DIAS_NO_GRAFICO) {
  const [ano, mes, dia] = hojeChave.split('-').map(Number);
  const dias = [];
  for (let i = quantidade - 1; i >= 0; i -= 1) {
    // Aritmética em UTC sobre a data do calendário: sem efeito de fuso/horário de verão.
    const d = new Date(Date.UTC(ano, mes - 1, dia - i));
    dias.push(d.toISOString().slice(0, 10));
  }
  return dias;
}

/** "AAAA-MM-DD" -> "dd/mm". */
export function rotuloDiaMes(chave) {
  const [, mes, dia] = chave.split('-');
  return `${dia}/${mes}`;
}

// --- Estatística -----------------------------------------------------------

function idadesValidas(cadastros) {
  return cadastros.map((c) => Number(c.idade)).filter((n) => Number.isFinite(n));
}

/** Média aritmética, ou null para lista vazia. */
export function media(numeros) {
  if (numeros.length === 0) return null;
  return numeros.reduce((soma, n) => soma + n, 0) / numeros.length;
}

/** Mediana (média dos dois do meio quando a quantidade é par), ou null. */
export function mediana(numeros) {
  if (numeros.length === 0) return null;
  const ordenados = [...numeros].sort((a, b) => a - b);
  const meio = Math.floor(ordenados.length / 2);
  return ordenados.length % 2 === 0 ? (ordenados[meio - 1] + ordenados[meio]) / 2 : ordenados[meio];
}

/** Porcentagem (0–100) de `parte` em `total`, ou null se total = 0. */
export function porcentagem(parte, total) {
  return total > 0 ? (parte / total) * 100 : null;
}

// --- Agrupamentos ----------------------------------------------------------

export function contarPorSexo(cadastros) {
  const total = cadastros.length;
  return SEXOS.map(({ valor, rotulo }) => {
    const quantidade = cadastros.filter((c) => c.sexo === valor).length;
    return { valor, rotulo, quantidade, porcentagem: porcentagem(quantidade, total) };
  });
}

export function contarPorFaixa(cadastros) {
  const idades = idadesValidas(cadastros);
  return FAIXAS_ETARIAS.map(({ rotulo, min, max }) => ({
    rotulo,
    quantidade: idades.filter((n) => n >= min && n <= max).length,
    publicoAlvo: min >= IDADE_PUBLICO_ALVO,
  }));
}

export function contarPorDia(cadastros, hojeChave, quantidade = DIAS_NO_GRAFICO) {
  const contagem = new Map();
  for (const c of cadastros) {
    const chave = chaveDia(c.criado_em);
    if (chave) contagem.set(chave, (contagem.get(chave) || 0) + 1);
  }
  return ultimosDias(hojeChave, quantidade).map((chave) => ({
    chave,
    rotulo: rotuloDiaMes(chave),
    quantidade: contagem.get(chave) || 0,
  }));
}

/**
 * Calcula tudo o que o Dashboard mostra.
 * @param {Array} cadastros lista vinda de listarCadastros()
 * @param {Date} agora data de referência para "hoje" (padrão: agora)
 */
export function calcularMetricas(cadastros, agora = new Date()) {
  const lista = Array.isArray(cadastros) ? cadastros : [];
  const hojeChave = chaveDia(agora);
  const idades = idadesValidas(lista);
  const publicoAlvo = idades.filter((n) => n >= IDADE_PUBLICO_ALVO).length;

  return {
    total: lista.length,
    hoje: lista.filter((c) => chaveDia(c.criado_em) === hojeChave).length,
    mediaIdade: media(idades),
    medianaIdade: mediana(idades),
    porcentagemPublicoAlvo: porcentagem(publicoAlvo, idades.length),
    porSexo: contarPorSexo(lista),
    porFaixa: contarPorFaixa(lista),
    porDia: contarPorDia(lista, hojeChave),
  };
}

// --- Formatação pt-BR ------------------------------------------------------

/** Número com no máximo `casas` decimais (ou exatamente, se `fixo`); "—" para null. */
export function formatarNumero(valor, { casas = 1, fixo = false } = {}) {
  if (valor === null || valor === undefined || Number.isNaN(valor)) return '—';
  return valor.toLocaleString('pt-BR', {
    minimumFractionDigits: fixo ? casas : 0,
    maximumFractionDigits: casas,
  });
}

/** Porcentagem já em 0–100 -> "33,3%"; "—" para null. */
export function formatarPorcentagem(valor) {
  return valor === null ? '—' : `${formatarNumero(valor)}%`;
}
