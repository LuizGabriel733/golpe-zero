import { useCallback, useEffect, useRef, useState } from 'react';

// Um único elemento de áudio é reutilizado durante toda a chamada.
export default function useAudioLigacao() {
  const audioRef = useRef(null);
  const versaoRef = useRef(0);
  const [mudo, setMudo] = useState(false);

  const parar = useCallback(() => {
    versaoRef.current += 1;
    const audio = audioRef.current;
    if (audio) {
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
    }
  }, []);

  const tocar = useCallback(({ audioUrl, aoFim, aoErro }) => {
    parar();
    const versao = versaoRef.current;
    const audio = audioRef.current || new Audio();
    audioRef.current = audio;
    audio.src = audioUrl;
    audio.onended = () => { if (versao === versaoRef.current) aoFim?.(); };
    audio.onerror = () => { if (versao === versaoRef.current) { versaoRef.current += 1; aoErro?.(); } };
    audio.play().catch(() => { if (versao === versaoRef.current) { versaoRef.current += 1; aoErro?.(); } });
  }, [parar]);

  const alternarMudo = useCallback(() => {
    setMudo((atual) => {
      const novo = !atual;
      if (audioRef.current) audioRef.current.muted = novo;
      return novo;
    });
  }, []);

  useEffect(() => () => parar(), [parar]);
  return { tocar, parar, mudo, alternarMudo, vivaVoz: false, alternarVivaVoz: () => {}, podeVivaVoz: false };
}
