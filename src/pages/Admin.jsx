/**
 * Admin.jsx — ÁREA ADMINISTRATIVA ("/admin").
 *
 * Responsabilidade:
 * - Login do administrador (e-mail e senha do Supabase Auth).
 * - Depois do login, duas abas:
 *   - "Dashboard" (padrão): indicadores e gráficos (src/components/DashboardAdmin.jsx).
 *   - "Cadastros": tabela com apagar por linha e "Zerar todos".
 * - As duas abas usam a mesma lista carregada aqui: "Atualizar", apagar e
 *   zerar refletem nas duas sem recarregar a página.
 *
 * Fica fora do fluxo das simulações. O acesso é pelo ícone discreto de
 * engrenagem no canto da tela inicial.
 *
 * Quem pode ver e apagar é decidido pelo Supabase (RLS + public.is_admin()):
 * um usuário que não é admin entra, mas vê "Nenhum cadastro encontrado".
 *
 * Serviço usado: src/services/admin.js
 * Estilos exclusivos desta tela: src/styles/admin.css
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import Button from '../components/Button.tsx';
import DashboardAdmin from '../components/DashboardAdmin.jsx';
import {
  SessaoExpiradaError,
  apagarCadastro,
  listarCadastros,
  login,
  logout,
  temSessao,
  zerarCadastros,
} from '../services/admin.js';
import { supabaseConfigurado } from '../services/supabase.js';
import '../styles/admin.css';

const ROTULOS_SEXO = {
  feminino: 'Feminino',
  masculino: 'Masculino',
  nao_informado: 'Prefiro não informar',
};

const MENSAGEM_SESSAO_EXPIRADA = 'Sessão expirada. Entre novamente.';
const PALAVRA_ZERAR = 'ZERAR';

// Abas da tela logada; a primeira abre por padrão.
const ABAS = [
  { id: 'dashboard', rotulo: 'Dashboard' },
  { id: 'cadastros', rotulo: 'Cadastros' },
];

// Data e hora em pt-BR, no fuso de Manaus.
const formatoDataHora = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Manaus',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

function formatarDataHora(iso) {
  const data = new Date(iso);
  return Number.isNaN(data.getTime()) ? '—' : formatoDataHora.format(data);
}

export default function Admin() {
  const [logado, setLogado] = useState(temSessao);
  const [aviso, setAviso] = useState('');

  function sair(mensagem = '') {
    logout();
    setAviso(mensagem);
    setLogado(false);
  }

  return (
    <main className="admin">
      <header className="admin__topo">
        <h1 className="admin__titulo">Área administrativa</h1>
        <Link to="/" className="admin__voltar">
          Voltar ao início
        </Link>
      </header>

      {!supabaseConfigurado() && (
        <p className="admin__aviso" role="status">
          O banco de dados ainda não está configurado. Preencha o arquivo .env.local e aplique
          supabase/schema.sql.
        </p>
      )}

      {logado ? (
        <PainelAdmin aoSair={() => sair()} aoExpirar={() => sair(MENSAGEM_SESSAO_EXPIRADA)} />
      ) : (
        <LoginAdmin
          aviso={aviso}
          aoEntrar={() => {
            setAviso('');
            setLogado(true);
          }}
        />
      )}
    </main>
  );
}

// --- Tela de login -----------------------------------------------------------
function LoginAdmin({ aviso, aoEntrar }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [entrando, setEntrando] = useState(false);

  async function aoEnviar(evento) {
    evento.preventDefault();
    if (entrando) return;

    setErro('');
    setEntrando(true);
    const resultado = await login(email.trim(), senha);
    setEntrando(false);

    if (resultado === 'ok') {
      aoEntrar();
    } else if (resultado === 'credenciais') {
      setErro('E-mail ou senha incorretos');
    } else if (resultado === 'permissao') {
      setErro('Esta conta não tem permissão para acessar a área administrativa.');
    } else {
      setErro('Não foi possível conectar. Tente novamente.');
    }
  }

  return (
    <section className="admin__cartao admin__login" aria-labelledby="titulo-login">
      <h2 className="admin__subtitulo" id="titulo-login">
        Entrar
      </h2>

      {aviso && (
        <p className="admin__aviso" role="status">
          {aviso}
        </p>
      )}

      <form className="admin__formulario" onSubmit={aoEnviar}>
        <div className="admin__campo">
          <label className="admin__rotulo" htmlFor="admin-email">
            E-mail
          </label>
          <input
            id="admin-email"
            className="admin__entrada"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={entrando}
            required
          />
        </div>

        <div className="admin__campo">
          <label className="admin__rotulo" htmlFor="admin-senha">
            Senha
          </label>
          <input
            id="admin-senha"
            className="admin__entrada"
            type="password"
            autoComplete="current-password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            disabled={entrando}
            required
          />
        </div>

        {erro && (
          <p className="admin__erro" role="alert">
            {erro}
          </p>
        )}

        <Button type="submit" bloco disabled={entrando}>
          {entrando ? 'Entrando...' : 'Entrar'}
        </Button>
      </form>
    </section>
  );
}

// --- Tela logada -------------------------------------------------------------
function PainelAdmin({ aoSair, aoExpirar }) {
  const [cadastros, setCadastros] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [confirmandoId, setConfirmandoId] = useState(null);
  const [ocupado, setOcupado] = useState(false); // apagando ou zerando
  const [textoZerar, setTextoZerar] = useState('');
  const [zerando, setZerando] = useState(false);
  const [aba, setAba] = useState(ABAS[0].id);
  const refsAbas = useRef([]);

  // Trata erros comuns: sessão expirada volta ao login; o resto vira mensagem.
  const tratarErro = useCallback(
    (falha, mensagem) => {
      if (falha instanceof SessaoExpiradaError) {
        aoExpirar();
        return;
      }
      console.warn('[admin]', falha?.name === 'AbortError' ? 'tempo esgotado' : falha?.message);
      setErro(mensagem);
    },
    [aoExpirar]
  );

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro('');
    try {
      const lista = await listarCadastros();
      setCadastros(Array.isArray(lista) ? lista : []);
    } catch (falha) {
      tratarErro(falha, 'Não foi possível carregar os cadastros. Tente "Atualizar".');
    } finally {
      setCarregando(false);
    }
  }, [tratarErro]);

  useEffect(() => {
    carregar();
    // Carrega só ao abrir a tela; depois, pelo botão "Atualizar".
  }, []);

  async function confirmarApagar(id) {
    setOcupado(true);
    setErro('');
    try {
      await apagarCadastro(id);
      setConfirmandoId(null);
      await carregar();
    } catch (falha) {
      tratarErro(falha, 'Não foi possível apagar o cadastro. Tente novamente.');
    } finally {
      setOcupado(false);
    }
  }

  async function zerarTodos() {
    setOcupado(true);
    setZerando(true);
    setErro('');
    try {
      await zerarCadastros();
      setTextoZerar('');
      setConfirmandoId(null);
      await carregar();
    } catch (falha) {
      tratarErro(falha, 'Não foi possível apagar os cadastros. Tente novamente.');
    } finally {
      setOcupado(false);
      setZerando(false);
    }
  }

  // Abas acessíveis: setas ←/→ (e Home/End) trocam de aba e movem o foco.
  function aoTeclarAbas(evento) {
    const atual = ABAS.findIndex((a) => a.id === aba);
    let proxima = null;
    if (evento.key === 'ArrowRight') proxima = (atual + 1) % ABAS.length;
    else if (evento.key === 'ArrowLeft') proxima = (atual - 1 + ABAS.length) % ABAS.length;
    else if (evento.key === 'Home') proxima = 0;
    else if (evento.key === 'End') proxima = ABAS.length - 1;
    if (proxima === null) return;
    evento.preventDefault();
    setAba(ABAS[proxima].id);
    refsAbas.current[proxima]?.focus();
  }

  const podeZerar = textoZerar.trim() === PALAVRA_ZERAR && !ocupado;

  return (
    <>
      <div className="admin__acoes">
        <Button variant="secundario" onClick={carregar} disabled={carregando || ocupado}>
          {carregando ? 'Atualizando...' : 'Atualizar'}
        </Button>
        <Button variant="secundario" onClick={aoSair}>
          Sair
        </Button>
      </div>

      {erro && (
        <p className="admin__erro" role="alert">
          {erro}
        </p>
      )}

      {/* Abas */}
      <div
        className="admin__abas"
        role="tablist"
        aria-label="Seções da área administrativa"
        onKeyDown={aoTeclarAbas}
      >
        {ABAS.map((item, i) => (
          <button
            key={item.id}
            ref={(el) => {
              refsAbas.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`aba-${item.id}`}
            className="admin__aba"
            aria-selected={aba === item.id}
            aria-controls={`painel-${item.id}`}
            tabIndex={aba === item.id ? 0 : -1}
            onClick={() => setAba(item.id)}
          >
            {item.rotulo}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id="painel-dashboard"
        aria-labelledby="aba-dashboard"
        className="admin__painel"
        hidden={aba !== 'dashboard'}
        tabIndex={0}
      >
        <DashboardAdmin cadastros={cadastros} carregando={carregando} />
      </div>

      <div
        role="tabpanel"
        id="painel-cadastros"
        aria-labelledby="aba-cadastros"
        className="admin__painel"
        hidden={aba !== 'cadastros'}
        tabIndex={0}
      >
        {/* Lista */}
        <section className="admin__cartao" aria-labelledby="titulo-lista">
          <h2 className="admin__subtitulo" id="titulo-lista">
            Cadastros
          </h2>

          {carregando && cadastros.length === 0 ? (
            <p className="admin__vazio">Carregando...</p>
          ) : cadastros.length === 0 ? (
            <p className="admin__vazio">Nenhum cadastro encontrado</p>
          ) : (
            <div className="admin__tabela-rolagem">
              <table className="admin__tabela">
                <thead>
                  <tr>
                    <th scope="col">Data e hora</th>
                    <th scope="col">Idade</th>
                    <th scope="col">Sexo</th>
                    <th scope="col">
                      <span className="sr-apenas">Ações</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {cadastros.map((cadastro) => (
                    <tr key={cadastro.id}>
                      <td>{formatarDataHora(cadastro.criado_em)}</td>
                      <td>{cadastro.idade}</td>
                      <td>{ROTULOS_SEXO[cadastro.sexo] || cadastro.sexo}</td>
                      <td className="admin__celula-acoes">
                        {confirmandoId === cadastro.id ? (
                          <>
                            <button
                              type="button"
                              className="admin__botao admin__botao--perigo"
                              onClick={() => confirmarApagar(cadastro.id)}
                              disabled={ocupado}
                            >
                              Confirmar
                            </button>
                            <button
                              type="button"
                              className="admin__botao"
                              onClick={() => setConfirmandoId(null)}
                              disabled={ocupado}
                            >
                              Cancelar
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="admin__botao"
                            onClick={() => setConfirmandoId(cadastro.id)}
                            disabled={ocupado}
                          >
                            Apagar
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Zerar todos — separado e protegido pela palavra ZERAR. */}
        <section className="admin__cartao admin__perigo" aria-labelledby="titulo-zerar">
          <h2 className="admin__subtitulo" id="titulo-zerar">
            Zerar todos os cadastros
          </h2>
          <p className="admin__descricao">
            Esta ação apaga todos os cadastros e não pode ser desfeita.
          </p>
          <div className="admin__campo">
            <label className="admin__rotulo" htmlFor="admin-zerar">
              Para confirmar, digite {PALAVRA_ZERAR}
            </label>
            <input
              id="admin-zerar"
              className="admin__entrada"
              type="text"
              autoComplete="off"
              value={textoZerar}
              onChange={(e) => setTextoZerar(e.target.value)}
              disabled={ocupado}
            />
          </div>
          <Button variant="perigo" onClick={zerarTodos} disabled={!podeZerar}>
            {zerando ? 'Zerando...' : 'Zerar todos os cadastros'}
          </Button>
        </section>
      </div>
    </>
  );
}
