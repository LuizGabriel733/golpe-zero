/**
 * Admin.jsx — ÁREA ADMINISTRATIVA ("/admin").
 *
 * Responsabilidade:
 * - Login do administrador (e-mail e senha do Supabase Auth).
 * - Mostrar um resumo dos cadastros anônimos (total, por sexo, média de idade).
 * - Listar os cadastros e permitir apagar um a um ou todos de uma vez.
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

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import Button from '../components/Button.jsx';
import {
  SessaoExpiradaError,
  apagarCadastro,
  listarCadastros,
  login,
  logout,
  temSessao,
  zerarCadastros,
} from '../services/admin.js';
import '../styles/admin.css';

const ROTULOS_SEXO = {
  feminino: 'Feminino',
  masculino: 'Masculino',
  nao_informado: 'Prefiro não informar',
};

const MENSAGEM_SESSAO_EXPIRADA = 'Sessão expirada. Entre novamente.';
const PALAVRA_ZERAR = 'ZERAR';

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

  // Resumo: total, contagem por sexo e média de idade.
  const resumo = useMemo(() => {
    const porSexo = { feminino: 0, masculino: 0, nao_informado: 0 };
    let somaIdades = 0;
    for (const cadastro of cadastros) {
      if (cadastro.sexo in porSexo) porSexo[cadastro.sexo] += 1;
      somaIdades += Number(cadastro.idade) || 0;
    }
    const total = cadastros.length;
    const media =
      total > 0
        ? (somaIdades / total).toLocaleString('pt-BR', { maximumFractionDigits: 1 })
        : '—';
    return { total, porSexo, media };
  }, [cadastros]);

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

      {/* Resumo */}
      <section className="admin__resumo" aria-label="Resumo dos cadastros">
        <div className="admin__numero">
          <span className="admin__numero-valor">{resumo.total}</span>
          <span className="admin__numero-rotulo">Total de cadastros</span>
        </div>
        <div className="admin__numero">
          <span className="admin__numero-valor">{resumo.media}</span>
          <span className="admin__numero-rotulo">Média de idade</span>
        </div>
        {Object.entries(ROTULOS_SEXO).map(([valor, rotulo]) => (
          <div className="admin__numero" key={valor}>
            <span className="admin__numero-valor">{resumo.porSexo[valor]}</span>
            <span className="admin__numero-rotulo">{rotulo}</span>
          </div>
        ))}
      </section>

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
    </>
  );
}
