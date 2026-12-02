/**
 * cadastro.js — envio do cadastro anônimo (idade e sexo) para o Supabase.
 *
 * Responsabilidade:
 * - Gravar UMA linha na tabela public.cadastros, usada apenas para estatística.
 * - Nunca travar a tela: em qualquer falha (rede, tempo esgotado, variáveis
 *   de ambiente vazias, resposta de erro) a função apenas avisa no console
 *   e devolve false. Ela não lança erro.
 *
 * Configuração no arquivo .env.local (ignorado pelo Git) ou no .env:
 *   VITE_SUPABASE_URL=https://<projeto>.supabase.co
 *   VITE_SUPABASE_ANON_KEY=<chave pública>
 * O modelo vazio está em .env.example.
 *
 * A chave "anon" é pública por natureza: a tabela tem RLS e só permite INSERT
 * para essa role, então ninguém consegue ler os dados com ela.
 */

import { requisitarSupabase, supabaseConfigurado } from './supabase.js';

/**
 * Salva o cadastro anônimo.
 * @param {{ idade: number, sexo: 'feminino' | 'masculino' | 'nao_informado' }} dados
 * @returns {Promise<boolean>} true se o Supabase confirmou a gravação; false caso contrário.
 */
export async function salvarCadastro({ idade, sexo }) {
  if (!supabaseConfigurado()) {
    console.warn('[cadastro] Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY antes de registrar métricas.');
    return false;
  }

  try {
    const resposta = await requisitarSupabase('/rest/v1/cadastros', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({ idade, sexo }),
    });

    if (!resposta.ok) {
      const detalhe = await resposta.text();
      console.warn(`[cadastro] O Supabase respondeu com status ${resposta.status}.`, detalhe);
      return false;
    }

    return true;
  } catch (erro) {
    const motivo = erro?.name === 'AbortError' ? 'tempo esgotado' : erro?.message || erro;
    console.warn('[cadastro] Falha ao enviar:', motivo);
    return false;
  }
}
