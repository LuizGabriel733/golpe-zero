/**
 * cadastro.js — envio do cadastro anônimo (idade e sexo) para o Supabase.
 *
 * Responsabilidade:
 * - Gravar UMA linha na tabela public.cadastros, usada apenas para estatística.
 * - Nunca travar a tela: em qualquer falha (rede, tempo esgotado, variáveis
 *   de ambiente vazias, resposta de erro) a função apenas avisa no console
 *   e devolve false. Ela não lança erro.
 *
 * Configuração: arquivo .env na raiz (vai para o Git, com a chave pública):
 *   VITE_SUPABASE_URL=https://<projeto>.supabase.co
 *   VITE_SUPABASE_ANON_KEY=<chave publishable>
 * Para usar outros valores só na sua máquina, crie um .env.local (ignorado
 * pelo Git), que tem prioridade sobre o .env.
 *
 * A chave "anon" é pública por natureza: a tabela tem RLS e só permite INSERT
 * para essa role, então ninguém consegue ler os dados com ela.
 */

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Tempo máximo de espera pela resposta do servidor.
const TEMPO_LIMITE_MS = 8000;

/**
 * Salva o cadastro anônimo.
 * @param {{ idade: number, sexo: 'feminino' | 'masculino' | 'nao_informado' }} dados
 * @returns {Promise<boolean>} true se o Supabase confirmou a gravação; false caso contrário.
 */
export async function salvarCadastro({ idade, sexo }) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.warn('[cadastro] VITE_SUPABASE_URL ou VITE_SUPABASE_ANON_KEY não configuradas.');
    return false;
  }

  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), TEMPO_LIMITE_MS);

  try {
    const resposta = await fetch(`${SUPABASE_URL}/rest/v1/cadastros`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({ idade, sexo }),
      signal: controlador.signal,
    });

    if (!resposta.ok) {
      console.warn(`[cadastro] O Supabase respondeu com status ${resposta.status}.`);
      return false;
    }

    return true;
  } catch (erro) {
    const motivo = erro?.name === 'AbortError' ? 'tempo esgotado' : erro?.message || erro;
    console.warn('[cadastro] Falha ao enviar:', motivo);
    return false;
  } finally {
    clearTimeout(temporizador);
  }
}
