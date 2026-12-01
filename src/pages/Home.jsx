/**
 * Home.jsx — TELA INICIAL do aplicativo ("Golpe Zero").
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

import Button from '../components/Button.jsx';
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

          <span className="home__badge">SIMULAÇÃO</span>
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