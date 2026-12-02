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

import { useLayoutEffect, useMemo, useRef, useState } from 'react';

import {
  DIAS_NO_GRAFICO,
  calcularMetricas,
  formatarNumero,
  formatarPorcentagem,
} from '../utils/metricas.js';

// Cores validadas para o fundo branco (contraste >= 3:1 e separação para daltonismo).
const COR_SEXO = {
  feminino: '#257de0',
  masculino: '#e0621f',
  nao_informado: '#009e80',
};
const COR_FAIXA = '#6aabf1';
const COR_FAIXA_PUBLICO_ALVO = '#1757ac';
const COR_DIA = '#257de0';

const COR_TEXTO = '#1f2933'; // var(--cor-texto)
const COR_TEXTO_SUAVE = '#4a5568'; // var(--cor-texto-suave)
const COR_EIXO = '#c2c9d6';

const FONTE_ROTULO = 14;
const FONTE_VALOR = 15;
const ESPESSURA_MAXIMA_BARRA = 24;
const RAIO = 4;

// Mede a largura disponível do elemento (e acompanha mudanças de tamanho).
function useLargura() {
  const ref = useRef(null);
  const [largura, setLargura] = useState(0);

  useLayoutEffect(() => {
    const elemento = ref.current;
    if (!elemento) return undefined;
    const medir = () => setLargura(Math.floor(elemento.clientWidth));
    medir();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observador = new ResizeObserver(medir);
    observador.observe(elemento);
    return () => observador.disconnect();
  }, []);

  return [ref, largura];
}

// Barra horizontal: ponta direita arredondada, base (esquerda) reta.
function caminhoBarraHorizontal(x, y, largura, altura) {
  if (largura <= 0) return '';
  const r = Math.min(RAIO, largura, altura / 2);
  return [
    `M${x},${y}`,
    `h${largura - r}`,
    `a${r},${r} 0 0 1 ${r},${r}`,
    `v${altura - 2 * r}`,
    `a${r},${r} 0 0 1 ${-r},${r}`,
    `h${-(largura - r)}`,
    'Z',
  ].join(' ');
}

// Barra vertical: topo arredondado, base reta sobre o eixo.
function caminhoBarraVertical(x, base, largura, altura) {
  if (altura <= 0) return '';
  const r = Math.min(RAIO, altura, largura / 2);
  return [
    `M${x},${base}`,
    `v${-(altura - r)}`,
    `a${r},${r} 0 0 1 ${r},${-r}`,
    `h${largura - 2 * r}`,
    `a${r},${r} 0 0 1 ${r},${r}`,
    `v${altura - r}`,
    'Z',
  ].join(' ');
}

function plural(n, singular, pluralTexto) {
  return `${n} ${n === 1 ? singular : pluralTexto}`;
}

// --- Cartão de gráfico ---------------------------------------------------
function CartaoGrafico({ titulo, id, children, legenda, largo = false }) {
  return (
    <section className={`dash__grafico${largo ? ' dash__grafico--largo' : ''}`} aria-labelledby={id}>
      <h3 className="dash__grafico-titulo" id={id}>
        {titulo}
      </h3>
      {legenda}
      {children}
    </section>
  );
}

// --- 1. Cadastros por sexo (barras horizontais) --------------------------
function GraficoSexo({ dados }) {
  const [ref, largura] = useLargura();
  const maximo = Math.max(...dados.map((d) => d.quantidade), 1);

  const ALTURA_LINHA = 58;
  const ALTURA_BARRA = 20;
  const RESERVA_VALOR = 100; // espaço à direita para "999 (100%)"
  const larguraUtil = Math.max(largura - RESERVA_VALOR, 40);
  const altura = dados.length * ALTURA_LINHA - 12;

  const descricao =
    'Cadastros por sexo: ' +
    dados
      .map((d) => `${d.rotulo}, ${d.quantidade} (${formatarPorcentagem(d.porcentagem)})`)
      .join('; ') +
    '.';

  return (
    <div ref={ref} className="dash__area">
      {largura > 0 && (
        <svg width={largura} height={altura} role="img" aria-label={descricao}>
          {dados.map((d, i) => {
            const y = i * ALTURA_LINHA;
            const yBarra = y + 26;
            const larguraBarra =
              d.quantidade > 0 ? Math.max((d.quantidade / maximo) * larguraUtil, 4) : 0;
            const valor = `${d.quantidade} (${formatarPorcentagem(d.porcentagem)})`;
            return (
              <g key={d.valor}>
                <title>{`${d.rotulo}: ${valor}`}</title>
                <text x={0} y={y + 16} fontSize={FONTE_VALOR} fontWeight="700" fill={COR_TEXTO}>
                  {d.rotulo}
                </text>
                <path
                  d={caminhoBarraHorizontal(0, yBarra, larguraBarra, ALTURA_BARRA)}
                  fill={COR_SEXO[d.valor]}
                />
                <text
                  x={larguraBarra + 8}
                  y={yBarra + 15}
                  fontSize={FONTE_ROTULO}
                  fontWeight="600"
                  fill={COR_TEXTO}
                  className="dash__numeros"
                >
                  {valor}
                </text>
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}

// --- 2. Cadastros por faixa etária (colunas) -----------------------------
function GraficoFaixa({ dados }) {
  const [ref, largura] = useLargura();
  const maximo = Math.max(...dados.map((d) => d.quantidade), 1);

  const TOPO = 26; // espaço para o valor em cima da barra
  const ALTURA_PLOT = 150;
  const RODAPE = 30; // rótulos do eixo X
  const base = TOPO + ALTURA_PLOT;
  const faixa = largura / dados.length;
  const larguraBarra = Math.min(ESPESSURA_MAXIMA_BARRA, Math.max(faixa - 8, 4));

  const descricao =
    'Cadastros por faixa etária: ' +
    dados.map((d) => `${d.rotulo}, ${d.quantidade}`).join('; ') +
    '. As faixas de 60 anos ou mais estão destacadas.';

  return (
    <div ref={ref} className="dash__area">
      {largura > 0 && (
        <svg width={largura} height={base + RODAPE} role="img" aria-label={descricao}>
          {dados.map((d, i) => {
            const centro = faixa * i + faixa / 2;
            const alturaBarra =
              d.quantidade > 0 ? Math.max((d.quantidade / maximo) * ALTURA_PLOT, 3) : 0;
            return (
              <g key={d.rotulo}>
                <title>{`${d.rotulo}: ${plural(d.quantidade, 'cadastro', 'cadastros')}`}</title>
                <path
                  d={caminhoBarraVertical(centro - larguraBarra / 2, base, larguraBarra, alturaBarra)}
                  fill={d.publicoAlvo ? COR_FAIXA_PUBLICO_ALVO : COR_FAIXA}
                />
                <text
                  x={centro}
                  y={base - alturaBarra - 7}
                  textAnchor="middle"
                  fontSize={FONTE_VALOR}
                  fontWeight="700"
                  fill={COR_TEXTO}
                  className="dash__numeros"
                >
                  {d.quantidade}
                </text>
                <text
                  x={centro}
                  y={base + 21}
                  textAnchor="middle"
                  fontSize={FONTE_ROTULO}
                  fontWeight={d.publicoAlvo ? 700 : 400}
                  fill={d.publicoAlvo ? COR_TEXTO : COR_TEXTO_SUAVE}
                >
                  {d.rotulo}
                </text>
              </g>
            );
          })}
          <line x1={0} x2={largura} y1={base + 0.5} y2={base + 0.5} stroke={COR_EIXO} strokeWidth="1" />
        </svg>
      )}
    </div>
  );
}

// --- 3. Cadastros por dia (últimos 14 dias) -------------------------------
function GraficoDias({ dados }) {
  const [ref, largura] = useLargura();
  const maximo = Math.max(...dados.map((d) => d.quantidade), 1);

  const faixa = largura / dados.length;
  // Sem espaço para "dd/mm" na horizontal: inclina os rótulos.
  const inclinar = faixa < 46;
  const TOPO = 26;
  const ALTURA_PLOT = 140;
  const RODAPE = inclinar ? 54 : 30;
  const base = TOPO + ALTURA_PLOT;
  const larguraBarra = Math.min(ESPESSURA_MAXIMA_BARRA, Math.max(faixa - 6, 2));

  const total = dados.reduce((soma, d) => soma + d.quantidade, 0);
  const comCadastro = dados.filter((d) => d.quantidade > 0);
  const descricao =
    `Cadastros por dia, de ${dados[0].rotulo} a ${dados[dados.length - 1].rotulo}: ` +
    `${plural(total, 'cadastro', 'cadastros')} no período. ` +
    (comCadastro.length > 0
      ? `Dias com cadastros: ${comCadastro.map((d) => `${d.rotulo}, ${d.quantidade}`).join('; ')}. ` +
        'Os demais dias tiveram zero.'
      : 'Nenhum dia teve cadastros.');

  return (
    <div ref={ref} className="dash__area">
      {largura > 0 && (
        <svg width={largura} height={base + RODAPE} role="img" aria-label={descricao}>
          {dados.map((d, i) => {
            const centro = faixa * i + faixa / 2;
            const alturaBarra =
              d.quantidade > 0 ? Math.max((d.quantidade / maximo) * ALTURA_PLOT, 3) : 0;
            return (
              <g key={d.chave}>
                <title>{`${d.rotulo}: ${plural(d.quantidade, 'cadastro', 'cadastros')}`}</title>
                <path
                  d={caminhoBarraVertical(centro - larguraBarra / 2, base, larguraBarra, alturaBarra)}
                  fill={COR_DIA}
                />
                {d.quantidade > 0 && (
                  <text
                    x={centro}
                    y={base - alturaBarra - 7}
                    textAnchor="middle"
                    fontSize={FONTE_VALOR}
                    fontWeight="700"
                    fill={COR_TEXTO}
                    className="dash__numeros"
                  >
                    {d.quantidade}
                  </text>
                )}
                {inclinar ? (
                  <text
                    x={centro + 5}
                    y={base + 16}
                    textAnchor="end"
                    fontSize={FONTE_ROTULO}
                    fill={COR_TEXTO_SUAVE}
                    transform={`rotate(-60 ${centro + 5} ${base + 16})`}
                    className="dash__numeros"
                  >
                    {d.rotulo}
                  </text>
                ) : (
                  <text
                    x={centro}
                    y={base + 21}
                    textAnchor="middle"
                    fontSize={FONTE_ROTULO}
                    fill={COR_TEXTO_SUAVE}
                    className="dash__numeros"
                  >
                    {d.rotulo}
                  </text>
                )}
              </g>
            );
          })}
          <line x1={0} x2={largura} y1={base + 0.5} y2={base + 0.5} stroke={COR_EIXO} strokeWidth="1" />
        </svg>
      )}
    </div>
  );
}

// --- Aba Dashboard -------------------------------------------------------
export default function DashboardAdmin({ cadastros, carregando }) {
  const metricas = useMemo(() => calcularMetricas(cadastros), [cadastros]);

  if (carregando && cadastros.length === 0) {
    return <p className="admin__vazio">Carregando...</p>;
  }

  const indicadores = [
    { rotulo: 'Total de cadastros', valor: formatarNumero(metricas.total, { casas: 0 }) },
    { rotulo: 'Cadastros hoje', valor: formatarNumero(metricas.hoje, { casas: 0 }) },
    { rotulo: 'Média de idade', valor: formatarNumero(metricas.mediaIdade, { casas: 1, fixo: true }) },
    { rotulo: 'Mediana de idade', valor: formatarNumero(metricas.medianaIdade, { casas: 1 }) },
    {
      rotulo: '60 anos ou mais (público-alvo)',
      valor: formatarPorcentagem(metricas.porcentagemPublicoAlvo),
    },
  ];

  return (
    // Durante uma atualização, mantém os números anteriores um pouco apagados.
    <div className={`dash${carregando ? ' dash--atualizando' : ''}`} aria-busy={carregando}>
      <section className="admin__resumo" aria-label="Indicadores">
        {indicadores.map((item) => (
          <div className="admin__numero" key={item.rotulo}>
            <span className="admin__numero-valor">{item.valor}</span>
            <span className="admin__numero-rotulo">{item.rotulo}</span>
          </div>
        ))}
      </section>

      {metricas.total === 0 ? (
        <p className="admin__vazio dash__vazio">Ainda não há cadastros</p>
      ) : (
        <div className="dash__graficos">
          <CartaoGrafico titulo="Cadastros por sexo" id="grafico-sexo">
            <GraficoSexo dados={metricas.porSexo} />
          </CartaoGrafico>

          <CartaoGrafico
            titulo="Cadastros por faixa etária"
            id="grafico-faixa"
            legenda={
              <ul className="dash__legenda">
                <li>
                  <span className="dash__amostra" style={{ backgroundColor: COR_FAIXA_PUBLICO_ALVO }} />
                  60 anos ou mais (público-alvo)
                </li>
                <li>
                  <span className="dash__amostra" style={{ backgroundColor: COR_FAIXA }} />
                  Menos de 60
                </li>
              </ul>
            }
          >
            <GraficoFaixa dados={metricas.porFaixa} />
          </CartaoGrafico>

          <CartaoGrafico
            titulo={`Cadastros por dia (últimos ${DIAS_NO_GRAFICO} dias)`}
            id="grafico-dias"
            largo
          >
            <GraficoDias dados={metricas.porDia} />
          </CartaoGrafico>
        </div>
      )}
    </div>
  );
}
