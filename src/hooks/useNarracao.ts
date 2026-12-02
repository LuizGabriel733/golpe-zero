/**
 * useNarracao.ts — "hook" responsável por ler uma orientação em voz alta.
 *
 * O que é um hook? É uma função do React que começa com "use" e guarda
 * comportamento reutilizável. Aqui ele cuida de todo o áudio do assistente.
 *
 * O que este hook faz:
 * 1) Usa a API nativa do navegador SpeechSynthesis (voz do sistema) para ler
 *    o texto em português, escolhendo explicitamente uma voz pt-BR (ou, na
 *    falta dela, qualquer voz "pt").
 * 2) Se existir um arquivo MP3 (propriedade "audioUrl"), toca o MP3 no lugar
 *    da voz sintetizada.
 * 3) Informa se o áudio está tocando (para trocar o rótulo dos botões).
 * 4) Interrompe o áudio quando o usuário pedir ou quando a orientação mudar.
 * 5) Avisa (semVoz = true) quando o navegador não tem voz em português ou a
 *    fala dá erro — comum no Linux. A tela então mostra um aviso em texto.
 *
 * COMO TROCAR A VOZ POR UM MP3 GRAVADO PELA EQUIPE (futuro):
 * - Coloque o arquivo em public/audio/ (ex.: public/audio/orientacao-1.mp3).
 * - No roteiro (src/data/parenteFalso.ts ou src/data/bancoFalso.ts), acrescente
 *   audioUrl: '/audio/orientacao-1.mp3' dentro da orientação.
 * - Pronto: quando audioUrl existe, o MP3 é tocado em vez da voz do sistema.
 *
 * Importante: nenhum áudio começa sozinho. O usuário sempre precisa tocar em
 * um botão. Se o navegador não tiver voz, o texto continua funcionando normal.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

// Quanto esperar a lista de vozes chegar (ela pode vir vazia no 1º acesso).
const ESPERA_VOZES_MS = 1000;
// Pausa entre cancel() e speak(): o Chrome às vezes descarta a fala logo após cancel().
const PAUSA_APOS_CANCELAR_MS = 100;
// Erros que só significam "a fala foi interrompida" (por parar() ou nova fala).
const ERROS_DE_INTERRUPCAO = ['canceled', 'interrupted'];

/**
 * Divide textos longos em frases curtas.
 * Motivo: alguns navegadores (ex.: Chrome) cortam a leitura quando o texto é muito grande.
 */
function dividirEmFrases(texto) {
  const frases = texto.match(/[^.!?]+[.!?]*/g) || [texto];
  return frases.map((frase) => frase.trim()).filter(Boolean);
}

/** Idioma da voz normalizado: "pt_BR" / "PT-br" -> "pt-br". */
function idioma(voz) {
  return (voz.lang || '').replace('_', '-').toLowerCase();
}

/** Escolhe a voz: primeiro pt-BR; depois qualquer português; senão null. */
function escolherVozPortugues(vozes) {
  return (
    vozes.find((voz) => idioma(voz) === 'pt-br') ||
    vozes.find((voz) => idioma(voz) === 'pt' || idioma(voz).startsWith('pt-')) ||
    null
  );
}

/**
 * Devolve a lista de vozes. Se ela ainda estiver vazia, espera o evento
 * "voiceschanged" por até ESPERA_VOZES_MS (no Firefox/Linux sem voz instalada
 * o evento nunca chega e a lista continua vazia).
 */
function obterVozes() {
  const sintese = window.speechSynthesis;
  const vozes = sintese.getVoices();
  if (vozes.length > 0) return Promise.resolve(vozes);

  return new Promise((resolver) => {
    const concluir = () => {
      clearTimeout(limite);
      sintese.removeEventListener('voiceschanged', concluir);
      resolver(sintese.getVoices());
    };
    const limite = setTimeout(concluir, ESPERA_VOZES_MS);
    sintese.addEventListener('voiceschanged', concluir);
  });
}

export default function useNarracao({ texto = '', audioUrl }) {
  const [falando, setFalando] = useState(false);
  // true quando não há voz em português ou a fala deu erro (só para a voz do sistema).
  const [semVoz, setSemVoz] = useState(false);
  const audioRef = useRef(null);
  // Muda a cada parar(): falas, esperas e temporizadores antigos se reconhecem
  // como "vencidos" e não fazem mais nada.
  const geracaoRef = useRef(0);
  const temporizadorRef = useRef(null);

  // O navegador oferece voz sintetizada? Se não, escondemos os botões de áudio.
  const suportado = typeof window !== 'undefined' && 'speechSynthesis' in window;
  // audioUrl pode ser um MP3 só ou uma lista (tocados um depois do outro).
  const arquivos = useMemo(
    () => (Array.isArray(audioUrl) ? audioUrl : [audioUrl]).filter(Boolean),
    [audioUrl],
  );
  const usarArquivo = arquivos.length > 0;

  // Pede a lista de vozes já ao abrir a tela: no Chrome ela chega depois,
  // pelo evento "voiceschanged", e assim fica pronta para o primeiro clique.
  useEffect(() => {
    if (!suportado || usarArquivo) return undefined;
    const sintese = window.speechSynthesis;
    const carregar = () => sintese.getVoices();
    carregar();
    sintese.addEventListener('voiceschanged', carregar);
    return () => sintese.removeEventListener('voiceschanged', carregar);
  }, [suportado, usarArquivo]);

  /** Interrompe qualquer áudio que esteja tocando. */
  const parar = useCallback(() => {
    geracaoRef.current += 1;
    clearTimeout(temporizadorRef.current);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (suportado) {
      window.speechSynthesis.cancel();
    }
    setFalando(false);
  }, [suportado]);

  /** Começa a ler a orientação (ou a tocar o MP3, quando existir). */
  const falar = useCallback(() => {
    parar(); // garante que não fique voz sobreposta

    // 1) Existe MP3 gravado pela equipe? Toca o(s) arquivo(s) em sequência.
    if (usarArquivo) {
      const tocarArquivo = (indice) => {
        const audio = new Audio(arquivos[indice]);
        audioRef.current = audio;
        audio.onended = () => {
          // Só segue para o próximo se ninguém parou ou trocou o áudio.
          if (audioRef.current !== audio) return;
          if (indice + 1 < arquivos.length) tocarArquivo(indice + 1);
          else setFalando(false);
        };
        audio.onerror = () => setFalando(false);
        audio.play().catch(() => setFalando(false));
      };
      setFalando(true);
      tocarArquivo(0);
      return;
    }

    // 2) Sem MP3: usa a voz do navegador.
    if (!suportado) return;

    const geracao = geracaoRef.current;
    const vencida = () => geracaoRef.current !== geracao;
    const semVozDisponivel = () => {
      setFalando(false);
      setSemVoz(true);
    };

    setFalando(true);

    obterVozes().then((vozes) => {
      if (vencida()) return;

      const voz = escolherVozPortugues(vozes);
      if (!voz) {
        semVozDisponivel();
        return;
      }

      temporizadorRef.current = setTimeout(() => {
        if (vencida()) return;

        const frases = dividirEmFrases(texto);
        frases.forEach((frase, indice) => {
          const fala = new SpeechSynthesisUtterance(frase);
          fala.voice = voz;
          fala.lang = voz.lang || 'pt-BR'; // português (de preferência do Brasil)
          fala.rate = 0.95; // um pouco mais devagar, mais fácil de acompanhar
          fala.pitch = 1;

          // A voz funcionou: some com um aviso que tenha ficado de antes.
          if (indice === 0) {
            fala.onstart = () => {
              if (!vencida()) setSemVoz(false);
            };
          }

          // Só a última frase desliga o indicador de "falando".
          if (indice === frases.length - 1) {
            fala.onend = () => {
              if (!vencida()) setFalando(false);
            };
          }

          fala.onerror = (evento) => {
            // Interrupção por parar() ou por uma nova fala não é defeito.
            if (vencida() || ERROS_DE_INTERRUPCAO.includes(evento.error)) return;
            geracaoRef.current += 1; // ignora as demais frases da fila
            window.speechSynthesis.cancel();
            semVozDisponivel();
          };

          window.speechSynthesis.speak(fala);
        });
      }, PAUSA_APOS_CANCELAR_MS);
    });
  }, [parar, suportado, texto, usarArquivo, arquivos]);

  /**
   * Repetir é igual a falar, mas existe com nome próprio para o botão
   * "Repetir áudio" ficar claro para quem lê o código.
   */
  const repetir = useCallback(() => {
    falar();
  }, [falar]);

  // Se a orientação mudar, o áudio antigo para de tocar.
  useEffect(() => {
    parar();
  }, [texto, parar]);

  // Ao sair da tela (ou trocar de página), interrompe o áudio.
  useEffect(() => {
    return () => {
      geracaoRef.current += 1;
      clearTimeout(temporizadorRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (suportado) {
        window.speechSynthesis.cancel();
      }
    };
  }, [suportado]);

  return {
    falar, // começar a leitura
    repetir, // ler novamente desde o início
    parar, // interromper
    falando, // true enquanto o áudio estiver tocando
    suportado, // false quando o navegador não tem voz sintetizada
    semVoz, // true quando não há voz em português ou a fala deu erro
  };
}
