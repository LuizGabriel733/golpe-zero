/**
 * admin.js — acesso da ÁREA ADMINISTRATIVA (/admin) ao Supabase.
 *
 * Responsabilidade:
 * - Login do administrador (Supabase Auth, e-mail e senha).
 * - Listar, apagar um e apagar todos os cadastros anônimos.
 *
 * Segurança (configurada no Supabase, não aqui):
 * - O cadastro público de usuários está desligado; o admin é um usuário do
 *   Supabase Auth listado em public.admins.
 * - RLS: a role "authenticated" só consegue SELECT e DELETE em public.cadastros
 *   se public.is_admin() for verdadeiro. Um usuário que não é admin recebe
 *   lista vazia e não apaga nada.
 *
 * A sessão (access_token e expiração) fica no sessionStorage, que é apagado
 * quando a aba é fechada. Nunca usamos localStorage para isso.
 *
 * Usa as mesmas variáveis do cadastro: VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.
 */

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

const TEMPO_LIMITE_MS = 8000;
const CHAVE_TOKEN = 'golpezero.admin.token';
const CHAVE_EXPIRA = 'golpezero.admin.expiraEm'; // milissegundos desde 1970

/** Erro lançado quando o token não existe, expirou ou o servidor respondeu 401. */
export class SessaoExpiradaError extends Error {
  constructor() {
    super('Sessão expirada');
    this.name = 'SessaoExpiradaError';
  }
}

// --- sessionStorage protegido (pode falhar em modo privado/bloqueado) -------
function ler(chave) {
  try {
    return sessionStorage.getItem(chave);
  } catch {
    return null;
  }
}

function gravar(chave, valor) {
  try {
    sessionStorage.setItem(chave, valor);
  } catch {
    // Sem armazenamento disponível: a sessão só dura até a próxima chamada.
  }
}

// fetch com tempo limite de 8 s.
async function requisitar(caminho, opcoes = {}) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error('VITE_SUPABASE_URL ou VITE_SUPABASE_ANON_KEY não configuradas.');
  }

  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), TEMPO_LIMITE_MS);
  try {
    return await fetch(`${SUPABASE_URL}${caminho}`, {
      ...opcoes,
      headers: { apikey: SUPABASE_ANON_KEY, ...opcoes.headers },
      signal: controlador.signal,
    });
  } finally {
    clearTimeout(temporizador);
  }
}

// Devolve o token válido ou encerra a sessão e lança SessaoExpiradaError.
function tokenValido() {
  const token = ler(CHAVE_TOKEN);
  const expiraEm = Number(ler(CHAVE_EXPIRA));
  if (!token || !expiraEm || Date.now() >= expiraEm) {
    logout();
    throw new SessaoExpiradaError();
  }
  return token;
}

// Requisição autenticada no REST do Supabase (tabela cadastros).
async function requisitarComoAdmin(caminho, opcoes = {}) {
  const resposta = await requisitar(caminho, {
    ...opcoes,
    headers: { Authorization: `Bearer ${tokenValido()}`, ...opcoes.headers },
  });

  if (resposta.status === 401) {
    logout();
    throw new SessaoExpiradaError();
  }
  if (!resposta.ok) {
    const erro = new Error(`O Supabase respondeu com status ${resposta.status}.`);
    erro.status = resposta.status;
    throw erro;
  }
  return resposta;
}

/** true se existe uma sessão ainda dentro do prazo. */
export function temSessao() {
  const expiraEm = Number(ler(CHAVE_EXPIRA));
  return Boolean(ler(CHAVE_TOKEN)) && Boolean(expiraEm) && Date.now() < expiraEm;
}

/**
 * Faz login com e-mail e senha.
 * @returns {Promise<'ok' | 'credenciais' | 'falha'>}
 *   'credenciais' = e-mail/senha recusados; 'falha' = rede, tempo esgotado ou configuração.
 */
export async function login(email, senha) {
  try {
    const resposta = await requisitar('/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: senha }),
    });

    if (!resposta.ok) {
      return resposta.status >= 500 ? 'falha' : 'credenciais';
    }

    const dados = await resposta.json();
    if (!dados.access_token) return 'credenciais';

    // expires_at vem em segundos; se faltar, usa expires_in (segundos a partir de agora).
    const expiraEm = dados.expires_at
      ? dados.expires_at * 1000
      : Date.now() + (dados.expires_in || 3600) * 1000;

    gravar(CHAVE_TOKEN, dados.access_token);
    gravar(CHAVE_EXPIRA, String(expiraEm));
    return 'ok';
  } catch (erro) {
    console.warn('[admin] Falha no login:', erro?.name === 'AbortError' ? 'tempo esgotado' : erro?.message);
    return 'falha';
  }
}

/** Encerra a sessão local. */
export function logout() {
  try {
    sessionStorage.removeItem(CHAVE_TOKEN);
    sessionStorage.removeItem(CHAVE_EXPIRA);
  } catch {
    // Nada a limpar.
  }
}

// O Supabase devolve no máximo 1000 linhas por requisição.
const TAMANHO_PAGINA = 1000;

/**
 * Lista TODOS os cadastros, do mais recente para o mais antigo.
 * Busca em páginas de 1000 (header Range) até vir uma página incompleta.
 * O "id.desc" desempata registros com o mesmo criado_em, para que nenhum
 * se repita ou fique de fora entre uma página e outra.
 */
export async function listarCadastros() {
  const todos = [];
  for (let inicio = 0; ; inicio += TAMANHO_PAGINA) {
    let resposta;
    try {
      resposta = await requisitarComoAdmin(
        '/rest/v1/cadastros?select=id,idade,sexo,criado_em&order=criado_em.desc,id.desc',
        { headers: { 'Range-Unit': 'items', Range: `${inicio}-${inicio + TAMANHO_PAGINA - 1}` } }
      );
    } catch (erro) {
      // 416 = intervalo além do fim (total múltiplo exato de 1000): acabou a lista.
      if (erro.status === 416 && inicio > 0) break;
      throw erro;
    }
    const pagina = await resposta.json();
    if (!Array.isArray(pagina)) break;
    todos.push(...pagina);
    if (pagina.length < TAMANHO_PAGINA) break;
  }
  return todos;
}

/** Apaga um cadastro pelo id. */
export async function apagarCadastro(id) {
  await requisitarComoAdmin(`/rest/v1/cadastros?id=eq.${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Prefer: 'return=minimal' },
  });
}

/** Apaga todos os cadastros. */
export async function zerarCadastros() {
  await requisitarComoAdmin('/rest/v1/cadastros?id=gt.0', {
    method: 'DELETE',
    headers: { Prefer: 'return=minimal' },
  });
}
