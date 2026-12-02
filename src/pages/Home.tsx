/**
 * Home.tsx — TELA INICIAL do aplicativo ("Golpe Zero").
 *
 * Responsabilidade:
 * - Apresentar o projeto e explicar, em poucas palavras, o que o usuário vai fazer.
 * - Convidar o usuário a começar por meio de um único botão bem grande.
 * - Manter a tela simples, sem formulários, sem login e sem menus complexos.
 *
 * Navegação:
 * - O botão principal aponta para "/cadastro" (cadastro anônimo) usando o <Button to="...">;
 *   de lá a pessoa segue para "/simulacao/parente" (primeira simulação).
 */

import { Link } from 'react-router-dom';

import Button from '../components/Button.tsx';
import '../styles/home.css';

function IconeEscudo() {
  return (
    <svg
      className="home__escudo-svg"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 2.5l7.5 3.2v5.8c0 4.8-3.2 9-7.5 10.5-4.3-1.5-7.5-5.7-7.5-10.5V5.7L12 2.5z"
      />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8.8 12.2l2.2 2.2 4.3-4.5"
      />
    </svg>
  );
}

// Ícone de engrenagem, usado no link discreto para a área administrativa.
function IconeEngrenagem() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="2" />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"
      />
    </svg>
  );
}

function RadarIlustracao() {
  return (
    <div className="home__radar" aria-hidden="true">
      <div className="home__radar-anel home__radar-anel--externo" />
      <div className="home__radar-anel home__radar-anel--medio" />
      <div className="home__radar-linha home__radar-linha--horizontal" />
      <div className="home__radar-linha home__radar-linha--vertical" />
      <div className="home__radar-varredura" />

      <span className="home__radar-ponto home__radar-ponto--1" />
      <span className="home__radar-ponto home__radar-ponto--2" />
      <span className="home__radar-ponto home__radar-ponto--3" />

      <div className="home__radar-centro">
        <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false">
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 2.5l7.5 3.2v5.8c0 4.8-3.2 9-7.5 10.5-4.3-1.5-7.5-5.7-7.5-10.5V5.7L12 2.5z"
          />
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8.8 12.2l2.2 2.2 4.3-4.5"
          />
        </svg>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="home">
      <div className="home__container">
        <header className="home__topo">
          <div className="home__marca">
            <span className="home__marca-icone" aria-hidden="true">
              <IconeEscudo />
            </span>
            <span className="home__marca-nome">Golpe Zero</span>
          </div>

          {/* Selo + link discreto (engrenagem) para a área administrativa. */}
          <div className="home__topo-direita">
            <span className="home__badge">SIMULAÇÃO</span>
            <Link
              to="/admin"
              className="link-admin"
              aria-label="Área administrativa"
              title="Área administrativa"
            >
              <IconeEngrenagem />
            </Link>
          </div>
        </header>

        <RadarIlustracao />

        <section className="home__conteudo" aria-labelledby="titulo-boas-vindas">
          <h1 className="home__titulo" id="titulo-boas-vindas">
            Aprenda a reconhecer golpes.
          </h1>

          <p className="home__subtitulo">Treine com situações simples e seguras.</p>

          <div className="home__aviso" role="note">
            <span className="home__aviso-ponto" aria-hidden="true" />
            <div className="home__aviso-texto">
              <strong>Isto é uma simulação.</strong>
              <span>Não use dados verdadeiros.</span>
            </div>
          </div>

          <div className="home__acao">
            <Button to="/cadastro">Começar →</Button>
          </div>
        </section>
      </div>
    </main>
  );
}