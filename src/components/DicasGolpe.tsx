/**
 * DicasGolpe.tsx — dicas do assistente DURANTE o golpe (Fase 1).
 *
 * Responsabilidade:
 * - Mostrar, em texto, as dicas do momento atual da conversa (ex.: W01 e W02).
 * - Tocar as gravações das dicas, uma depois da outra (Ouvir / Parar / Repetir).
 *
 * Propriedades:
 * - dicas: lista de { id, titulo, texto, audio } vinda de src/data/parenteFalso.ts.
 *
 * Acessibilidade:
 * - O texto fica sempre visível: o áudio é só um apoio.
 * - Nenhum áudio começa sozinho: só depois do toque do usuário.
 *
 * Estilos: src/styles/assistente.css (classes "dicas-golpe").
 */

import { useMemo } from 'react';
import Button from './Button.tsx';
import Icone from './Icone.tsx';
import useNarracao from '../hooks/useNarracao.ts';

import '../styles/assistente.css';

export default function DicasGolpe({ dicas }) {
  // Texto usado como chave da narração: se as dicas mudam, o áudio antigo para.
  const texto = useMemo(() => dicas.map((dica) => dica.texto).join(' '), [dicas]);
  const audios = useMemo(() => dicas.map((dica) => dica.audio), [dicas]);

  const { falar, repetir, parar, falando } = useNarracao({ texto, audioUrl: audios });

  if (dicas.length === 0) return null;

  return (
    <aside className="dicas-golpe" aria-label="Dicas do assistente">
      <p className="assistente__rotulo">
        <Icone nome="atencao" tamanho={20} />
        Assistente: repare nisto
      </p>

      <ul className="dicas-golpe__lista" role="status" aria-live="polite">
        {dicas.map((dica) => (
          <li key={dica.id} className="dicas-golpe__item">
            <strong>{dica.titulo}:</strong> {dica.texto}
          </li>
        ))}
      </ul>

      <div className="dicas-golpe__acoes">
        <Button variant="secundario" onClick={falando ? parar : falar} aria-pressed={falando}>
          <Icone nome={falando ? 'parar' : 'alto'} />
          {falando ? 'Parar áudio' : 'Ouvir dica'}
        </Button>
        <Button variant="secundario" onClick={repetir}>
          <Icone nome="repetir" />
          Repetir áudio
        </Button>
      </div>
    </aside>
  );
}
