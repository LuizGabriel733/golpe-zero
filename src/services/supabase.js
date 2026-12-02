const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const TEMPO_LIMITE_MS = 8000;

export function supabaseConfigurado() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

export async function requisitarSupabase(caminho, opcoes = {}) {
  if (!supabaseConfigurado()) {
    throw new Error('Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env.local.');
  }

  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), TEMPO_LIMITE_MS);

  try {
    return await fetch(`${SUPABASE_URL}${caminho}`, {
      ...opcoes,
      headers: {
        apikey: SUPABASE_ANON_KEY,
        ...opcoes.headers,
      },
      signal: controlador.signal,
    });
  } finally {
    clearTimeout(temporizador);
  }
}
