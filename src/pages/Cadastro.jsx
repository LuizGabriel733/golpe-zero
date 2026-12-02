/**
 * Cadastro.jsx — CADASTRO ANÔNIMO antes da primeira simulação.
 *
 * Responsabilidade:
 * - Perguntar apenas idade e sexo, para estatística de uso do projeto.
 * - NÃO pedir nome nem nenhum outro dado pessoal.
 * - Enviar as respostas pelo serviço src/services/cadastro.js.
 *
 * Regra importante: a pessoa pode tentar salvar ou seguir sem cadastro.
 * Se o envio falhar, a tela informa o problema e oferece as duas opções.
 *
 * Estilos exclusivos desta tela: src/styles/cadastro.css
 */

import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import Button from '../components/Button.tsx';
import { salvarCadastro } from '../services/cadastro.js';
import '../styles/cadastro.css';

// Opções de sexo: "valor" é o que vai para o banco; "rotulo" é o texto na tela.
const opcoesSexo = [
  { valor: 'feminino', rotulo: 'Feminino' },
  { valor: 'masculino', rotulo: 'Masculino' },
  { valor: 'nao_informado', rotulo: 'Prefiro não informar' },
];

const IDADE_MINIMA = 1;
const IDADE_MAXIMA = 120;
const ERRO_FAIXA_IDADE = `Digite uma idade entre ${IDADE_MINIMA} e ${IDADE_MAXIMA}`;

// Mantém só os dígitos (descarta letras, sinais, espaços, vírgula e ponto,
// tanto digitados quanto colados) e no máximo 3 caracteres.
function somenteDigitos(texto) {
  return texto.replace(/\D/g, '').slice(0, 3);
}

// Erro de faixa mostrado já durante a digitação (vazio não é erro aqui).
function erroFaixaIdade(idade) {
  if (idade === '') return undefined;
  const numero = Number(idade);
  return numero < IDADE_MINIMA || numero > IDADE_MAXIMA ? ERRO_FAIXA_IDADE : undefined;
}

// Confere os campos no envio e devolve as mensagens de erro (objeto vazio = tudo certo).
function validar(idade, sexo) {
  const erros = {};

  if (idade === '') {
    erros.idade = 'Informe a sua idade.';
  } else if (erroFaixaIdade(idade)) {
    erros.idade = ERRO_FAIXA_IDADE;
  }

  if (!sexo) {
    erros.sexo = 'Escolha uma das opções.';
  }

  return erros;
}

export default function Cadastro() {
  const navigate = useNavigate();

  const [idade, setIdade] = useState('');
  const [sexo, setSexo] = useState('');
  const [erros, setErros] = useState({});
  const [erroEnvio, setErroEnvio] = useState('');
  const [salvando, setSalvando] = useState(false);
  // Trava imediata contra duplo clique: o estado "salvando" só muda na próxima
  // renderização, então dois cliques seguidos poderiam passar antes dela.
  const enviandoRef = useRef(false);

  async function aoEnviar(evento) {
    evento.preventDefault();
    if (enviandoRef.current) return;

    const novosErros = validar(idade, sexo);
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) return;

    enviandoRef.current = true;
    setSalvando(true);
    // salvarCadastro nunca lança erro: devolve true ou false.
    const salvou = await salvarCadastro({ idade: Number(idade), sexo });
    if (!salvou) {
      enviandoRef.current = false;
      setSalvando(false);
      setErroEnvio(
        'Não foi possível registrar as métricas agora. Você pode tentar novamente ou seguir sem cadastro.'
      );
      return;
    }
    navigate('/simulacao/parente');
  }

  return (
    <main className="cadastro">
      <section className="cadastro__cartao" aria-labelledby="titulo-cadastro">
        <h1 className="cadastro__titulo" id="titulo-cadastro">
          Antes de começar
        </h1>
        <p className="cadastro__descricao">
          Se quiser, informe idade e sexo para estatísticas anônimas. Não pedimos seu nome e você pode pular.
        </p>

        <form className="cadastro__formulario" onSubmit={aoEnviar} noValidate>
          {erroEnvio && (
            <p className="cadastro__erro" role="alert">
              {erroEnvio}
            </p>
          )}
          {/* Campo 1: idade */}
          <div className="cadastro__campo">
            <label className="cadastro__rotulo" htmlFor="cadastro-idade">
              Qual é a sua idade?
            </label>
            <input
              id="cadastro-idade"
              className="cadastro__entrada"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={3}
              autoComplete="off"
              value={idade}
              onChange={(e) => {
                const valor = somenteDigitos(e.target.value);
                setIdade(valor);
                setErros((atual) => ({ ...atual, idade: erroFaixaIdade(valor) }));
              }}
              aria-invalid={Boolean(erros.idade)}
              aria-describedby={erros.idade ? 'erro-idade' : undefined}
              disabled={salvando}
              required
            />
            {erros.idade && (
              <p className="cadastro__erro" id="erro-idade">
                {erros.idade}
              </p>
            )}
          </div>

          {/* Campo 2: sexo — três botões grandes de opção única (radio). */}
          <fieldset
            className="cadastro__campo cadastro__grupo"
            aria-describedby={erros.sexo ? 'erro-sexo' : undefined}
          >
            <legend className="cadastro__rotulo">Sexo</legend>
            <div className="cadastro__opcoes">
              {opcoesSexo.map((opcao) => (
                <label
                  key={opcao.valor}
                  className={`cadastro__opcao${sexo === opcao.valor ? ' cadastro__opcao--marcada' : ''}`}
                >
                  <input
                    type="radio"
                    name="sexo"
                    value={opcao.valor}
                    checked={sexo === opcao.valor}
                    onChange={() => {
                      setSexo(opcao.valor);
                      if (erros.sexo) setErros((atual) => ({ ...atual, sexo: undefined }));
                    }}
                    disabled={salvando}
                    required
                  />
                  <span>{opcao.rotulo}</span>
                </label>
              ))}
            </div>
            {erros.sexo && (
              <p className="cadastro__erro" id="erro-sexo">
                {erros.sexo}
              </p>
            )}
          </fieldset>

          <Button type="submit" bloco disabled={salvando}>
            {salvando ? 'Salvando...' : 'Salvar e começar'}
          </Button>
          <Button
            variant="secundario"
            bloco
            disabled={salvando}
            onClick={() => navigate('/simulacao/parente')}
          >
            Continuar sem cadastro
          </Button>
        </form>
      </section>
    </main>
  );
}
