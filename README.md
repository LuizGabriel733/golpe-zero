# Golpe Zero — Simulador Educacional de Golpes Digitais

Aplicativo web educativo e gamificado que ensina **pessoas idosas** a reconhecer
golpes digitais comuns, como a mensagem de um "parente falso" pedindo dinheiro e
a ligação de um suposto funcionário do banco.

O usuário passa por situações **fictícias** e pode, opcionalmente, informar idade e
sexo para métricas anônimas. Nome, senha e dados bancários nunca são solicitados.

---

## 1. Descrição do projeto

O aplicativo roda no navegador e usa o Supabase para armazenar métricas anônimas e
oferecer uma área administrativa autenticada:

| Endereço | Tela | Situação |
| --- | --- | --- |
| `/` | Tela inicial | Apresentação do projeto e convite para começar |
| `/cadastro` | Cadastro opcional | Idade e sexo para métricas anônimas |
| `/simulacao/parente` | Fase 1 | Mensagem de um parente falso pedindo dinheiro |
| `/simulacao/banco` | Fase 2 | Ligação de um banco falso pedindo dados |
| `/conclusao` | Encerramento | Resumo do que se aprendeu e opção de refazer |
| `/admin` | Área administrativa | Dashboard e gerenciamento dos cadastros |

As duas simulações estão **completas**. Cada fase tem início, desenvolvimento e
conclusão, com um assistente educativo que explica cada decisão em texto e em áudio.

---

## 2. Tecnologias utilizadas

- **[React](https://react.dev/)** — construção das telas com componentes.
- **[Vite](https://vitejs.dev/)** — servidor de desenvolvimento e build.
- **TypeScript/TSX e JavaScript/JSX** — telas e serviços do projeto.
- **CSS puro** — sem frameworks visuais (nenhum Bootstrap, Tailwind etc.).
- **[React Router](https://reactrouter.com/)** — navegação entre as telas.
- **SpeechSynthesis** — API nativa do navegador usada para ler as orientações em
  voz alta (sem serviços externos de voz).
- **Reprodução de MP3** — durante a ligação, o áudio do golpista usa arquivos
  `.mp3` importados em `src/audios/`; se a reprodução falhar, a transcrição
  continua disponível na tela.
- **Supabase** — banco de dados, autenticação administrativa e políticas RLS.

O cadastro é opcional. Sem configuração do Supabase, as simulações continuam
disponíveis, mas as métricas não são gravadas e o painel administrativo não conecta.

---

## 3. Requisitos para executar o aplicativo

- **Node.js** versão 18 ou superior (recomendado 20+).
  Confira com: `node -v`
- **npm** (já vem com o Node.js).
  Confira com: `npm -v`

---

## 4. Como instalar as dependências

Na pasta raiz do projeto, execute:

```bash
npm install
```

Esse comando baixa o React, o React Router e o Vite para a pasta `node_modules`.
É necessário executá-lo apenas **uma vez** (ou sempre que o `package.json` mudar).

---

## 5. Como iniciar o servidor de desenvolvimento

```bash
npm run dev
```

O navegador abrirá automaticamente em **http://localhost:5173**.

Qualquer alteração salva em um arquivo aparece no navegador na hora
(atualização automática, sem precisar recarregar a página).

Outros comandos disponíveis:

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Gera a versão final otimizada na pasta `dist/` |
| `npm run preview` | Testa localmente a versão gerada pelo `build` |

### Configurar banco de dados e painel administrativo

1. Copie `.env.example` para `.env.local` e preencha as credenciais públicas do
   projeto Supabase:

   ```text
   VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
   VITE_SUPABASE_ANON_KEY=SUA_CHAVE_PUBLICA_ANON
   ```

   No PowerShell, copie o modelo com `Copy-Item .env.example .env.local`.
   **Nunca** use a chave `service_role` no navegador nem a envie ao Git.

2. No editor SQL do Supabase, execute [`supabase/schema.sql`](supabase/schema.sql).
   O script cria as tabelas `cadastros` e `admins`, valida os dados e aplica RLS:
   visitantes podem inserir métricas, mas somente administradores podem consultá-las
   ou apagá-las.

3. Crie o usuário administrador em **Authentication → Users** no Supabase. Depois,
   autorize seu ID executando no editor SQL, substituindo o e-mail:

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'admin@example.com'
   on conflict do nothing;
   ```

4. Reinicie `npm run dev`. O link de engrenagem na tela inicial abre `/admin`.
   Use o mesmo e-mail e senha do usuário criado no Supabase.

O cadastro coleta somente idade e sexo, não exige nome e pode ser pulado. Se o
banco estiver indisponível, a tela informa que a métrica não foi salva e permite
tentar novamente ou seguir sem cadastro.

---

## 6. Fluxo da atividade

```text
Tela inicial (/)
   │  botão "Começar"
   ▼
Cadastro opcional (/cadastro)
   │  registrar idade/sexo ou continuar sem cadastro
   ▼
FASE 1 — Parente falso (/simulacao/parente)
   │  até 3 decisões com caminhos seguros e de risco + assistente educativo
   │  cada caminho termina com uma explicação e mensagem de incentivo
   ▼
FASE 2 — Banco falso (/simulacao/banco)
   │  ligação com escolhas ramificadas + assistente educativo
   │  ao final: mensagem de incentivo
   ▼
Tela de conclusão (/conclusao)
       "Refazer a atividade" volta para a Fase 1 (recomeça do zero)
```

O usuário nunca é punido: **todas as escolhas geram uma explicação educativa**.
Algumas escolhas encerram a conversa simulada para mostrar o resultado do golpe.
O objetivo é ensinar, não reprovar.

---

## 7. Estrutura de pastas

```text
golpe-zero/
├── index.html              # Página HTML base; o React é desenhado dentro de <div id="root">
├── package.json            # Dependências e comandos do projeto
├── vite.config.ts          # Configuração do Vite (porta 5173, plugin do React)
├── README.md               # Este arquivo
├── .env.example            # Modelo sem credenciais para configurar o Supabase
├── supabase/
│   └── schema.sql          # Tabelas, validações e políticas RLS
└── src/
    ├── main.tsx            # Ponto de entrada: liga o React ao HTML e ativa o React Router
    ├── App.tsx             # Define as ROTAS (qual página aparece em cada endereço)
    ├── data/               # SOMENTE CONTEÚDO (textos, diálogos e orientações)
    │   ├── parenteFalso.ts # Roteiro da Fase 1 (mensagens do golpista + opções)
    │   └── bancoFalso.ts   # Roteiro da Fase 2 (transcrições e imports de áudio)
    ├── audios/
    │   └── banco_falso/    # Gravações importadas pelo roteiro da ligação
    ├── hooks/              # Comportamento reutilizável
    │   ├── useNarracao.ts     # Áudio do assistente (SpeechSynthesis ou MP3)
    │   ├── useAudioLigacao.ts # Áudio da ligação (autoplay, silenciar, viva-voz)
    │   └── useRelogio.ts      # Horário "HH:MM" da barra de status do celular
    ├── components/         # Peças reutilizáveis em várias telas
    │   ├── Button.tsx      # Botão padrão (grande e acessível)
    │   ├── Icone.tsx       # Ícones em SVG (sem imagens externas)
    │   ├── Assistente.tsx  # Assistente educativo em texto e áudio
    │   ├── Progresso.tsx   # Indicador de fase, progresso e situações concluídas
    │   ├── BarraStatus.tsx # Barra de status do celular (hora, sinal, Wi-Fi, bateria)
    │   ├── Decisoes.tsx    # Painel com a pergunta e as opções (FORA do celular)
    │   ├── DashboardAdmin.jsx # Gráficos e indicadores do painel
    │   ├── SimulacaoMensagens.tsx # App de mensagens dentro de um celular (Fase 1)
    │   ├── SimulacaoLigacao.tsx   # Tela de chamada de celular (Fase 2)
    │   └── TelaConclusao.tsx      # Tela de encerramento
    ├── pages/              # Uma tela por arquivo
    │   ├── Home.tsx        # Tela inicial
    │   ├── Cadastro.jsx    # Cadastro anônimo opcional
    │   ├── Admin.jsx       # Login, dashboard e gerenciamento
    │   ├── FakeRelative.tsx# Fase 1 — LÓGICA da simulação de mensagens
    │   └── FakeBank.tsx    # Fase 2 — LÓGICA da simulação de ligação
    ├── services/           # Integração REST, cadastro e autenticação Supabase
    ├── utils/
    │   └── metricas.js     # Cálculos do dashboard
    └── styles/
        ├── global.css      # Reinicialização, variáveis de cor e estilos do botão
        ├── home.css        # Estilos da tela inicial
        ├── simulacao.css   # Estilos comuns (moldura do celular, progresso, incentivo...)
        ├── mensagens.css   # Estilos do app de mensagens (Fase 1)
        ├── ligacao.css     # Estilos da tela de chamada (Fase 2)
        └── assistente.css  # Estilos do assistente educativo
```

### Regra de ouro da organização

O projeto está dividido em **três camadas**, para que cada um mexa só no que precisa:

| Camada | Onde fica | Responsabilidade |
| --- | --- | --- |
| **Conteúdo** | `src/data/` | Textos, diálogos, opções e orientações. **Sem código de tela.** |
| **Apresentação** | `src/components/` | Como as coisas aparecem (chat, ligação, assistente, progresso). |
| **Lógica** | `src/pages/` | Quando cada coisa acontece (qual etapa, quantas concluídas, quando encerrar). |

Assim, **mudar um diálogo não mexe no visual**, e **mudar o visual não mexe no diálogo**.

---

## 8. Como funcionam as simulações

Cada fase funciona como um "roteiro em etapas". As etapas ficam em `src/data/` e a
página apenas percorre a lista, uma a uma.

**Fase 1 — `src/data/parenteFalso.ts`** (até 3 decisões)
As etapas formam caminhos: cada opção aponta para outra etapa ou para um desfecho.
Ao tocar em uma opção, as mensagens aparecem no chat e o assistente explica a
decisão antes de avançar ou concluir.

**Fase 2 — `src/data/bancoFalso.ts`** (ligação ramificada)
O falso atendente fala, e o usuário decide como responder. Os trechos e transcrições
se conectam em caminhos de simulação sobre operações suspeitas, pedidos de dados e
códigos de confirmação.

### Interface imersiva (moldura de celular)

Para deixar a experiência mais parecida com a de um celular de verdade:

- A conversa da Fase 1 acontece **dentro da tela de um smartphone**: moldura do
  aparelho, barra de status (horário, bateria, sinal e Wi-Fi), cabeçalho do contato
  com foto e disponibilidade, papel de parede e balões brancos (recebidas) e verdes
  (enviadas), com horário e visto de enviada/lida.
- A Fase 2 mostra a **tela de chamada de um celular**: primeiro a chamada chegando
  (botões grandes de **Atender** e **Recusar**) e, depois de atender, a chamada em
  andamento (nome do atendente, número, **cronômetro**, indicador de áudio, legendas
  e os botões **Silenciar**, **Viva-voz** e **Encerrar**).
- As **opções de decisão e as orientações ficam FORA do celular**, em um painel ao
  lado (em telas grandes) ou logo abaixo (em telas pequenas). Assim a conversa não é
  interrompida e nada exige rolagem horizontal no celular.
- Nenhuma marca, logotipo ou identidade oficial de aplicativo é usada: o visual é
  apenas inspirado em aplicativos de mensagens e na tela de chamada de um celular.

Cada opção guarda:

```js
{
  id: 'fazer-pix',                 // identificador único da opção
  rotulo: 'Fazer o PIX agora',     // texto do botão que o usuário toca
  mensagemEnviada: 'Já vou fazer o PIX.', // o que aparece como enviado pelo usuário
  reacao: 'Isso! Manda rápido...', // resposta que o golpista dá em seguida
  tipo: 'risco',                   // 'seguro' | 'risco' | 'atencao'
  orientacao: {
    titulo: 'Pedido de dinheiro por número novo é sinal de alerta',
    texto: 'O golpista avisa que trocou de número justamente para...',
    dica: 'Nunca envie dinheiro para um número novo sem confirmar.',
  },
}
```

O campo `tipo` define como o **assistente** se apresenta:

| `tipo` | Rótulo mostrado | Ícone |
| --- | --- | --- |
| `seguro` | "Boa escolha!" | visto |
| `risco` | "Atenção: esta escolha é arriscada" | triângulo |
| `atencao` | "Fique atento" | exclamação |

> A informação **nunca depende só da cor**: o rótulo aparece escrito e com ícone.

---

## 9. Como modificar os diálogos

1. Abra o arquivo de dados da fase que quer mudar:
   - Fase 1 → `src/data/parenteFalso.ts`
   - Fase 2 → `src/data/bancoFalso.ts`
2. Edite os textos:
   - `CONTATO` / `BANCO` — nome fictício, atendente e avisos do cabeçalho.
   - `ORIENTACAO_INICIAL` — primeira explicação do assistente.
   - Fase 1: `ETAPAS` — mensagens, decisões e desfechos.
   - Fase 2: `TRECHOS` — transcrições associadas aos MP3; as decisões ficam em
     `OPCOES`, em `src/pages/FakeBank.tsx`.
3. Salve. O navegador atualiza sozinho (`npm run dev` já está rodando).

Você não precisa mexer em nenhum componente: a tela lê os textos automaticamente.

> ⚠️ **Cuidado:** nunca peça dados bancários reais, senhas, códigos ou informações
> pessoais do usuário. Todo o conteúdo deve ser fictício.

---

## 10. Como adicionar novas decisões (opções)

Na Fase 1, dentro de cada etapa, o campo `opcoes` é uma lista. Para criar uma nova
opção, copie uma existente e ajuste os textos:

```js
{
  id: 'ligar-para-filha',                 // use um id novo e único
  rotulo: 'Ligar para a filha pelo número salvo',
  mensagemEnviada: 'Vou te ligar agora, filha.',
  reacao: 'Não pode, estou sem sinal aqui!',
  tipo: 'seguro',
  orientacao: {
    titulo: 'Ótima ideia!',
    texto: 'Ligar pelo número que você já conhece confirma quem está falando.',
    dica: 'Confirme sempre por um contato que você mesmo escolheu.',
  },
},
```

Regras importantes:

- **Use um `id` que ainda não exista** na mesma fase (é o que o React usa na lista).
- Toda opção precisa ter `rotulo`, `mensagemEnviada`, `tipo` e `orientacao`.
- `reacao` é opcional.
- Na Fase 1, use `proximaEtapa` para continuar ou `desfecho` para concluir o caminho.
  Cada opção continua educativa, mesmo quando encerra a conversa simulada.

Para adicionar ou alterar um caminho da Fase 1, ajuste as etapas e os destinos
(`proximaEtapa` ou `desfecho`) em `ETAPAS`. Mantenha cada caminho com no máximo três
decisões, conforme o progresso apresentado na simulação.

---

## 11. Como adicionar e substituir os áudios

Os áudios da ligação ficam em **`src/audios/banco_falso/`** e são importados por
`src/data/bancoFalso.ts`. Assim o Vite inclui os arquivos no build.

### Áudios existentes (Fase 2)

O roteiro usa estes trechos:

| Trecho | Arquivo |
| --- | --- |
| 1A, 1B, 1C | `1A.mp3`, `1B.mp3`, `1C.mp3` |
| 2A, 2B, 2C | `2A.mp3`, `2B.mp3`, `2C.mp3` |
| 3A, 3C | `3A.mp3`, `3C.mp3` |

### Adicionar um áudio

1. Grave ou escolha o arquivo MP3.
2. Salve-o em `src/audios/banco_falso/` e importe-o em `src/data/bancoFalso.ts`.
3. Associe o import ao trecho correto no roteiro.

### Substituir um áudio existente

Substitua o arquivo mantendo o mesmo nome. O Vite usará a gravação atualizada no
próximo build.

### Quando o áudio não pode ser reproduzido

Os MP3 são importados pelo código e precisam existir para o build. Se a reprodução
falhar no navegador, a simulação mostra a transcrição e permite continuar sem som ou
tentar reproduzir novamente.

> **Dica:** grave em português do Brasil, fale um pouco mais devagar e mantenha cada
> arquivo leve (poucos segundos) para carregar rápido em celulares.

### Áudios do assistente educativo

As orientações do assistente (botões "Ouvir"/"Repetir") também podem usar MP3. Nesse
caso, acrescente `audioUrl` dentro de `orientacao`, no arquivo de dados
([useNarracao.ts](src/hooks/useNarracao.ts) cuida disso):

```js
orientacao: {
  titulo: 'Pedido de dinheiro por número novo é sinal de alerta',
  texto: '...',
  dica: '...',
  audioUrl: '/audio/orientacao-parente-1.mp3', // pronto: toca o MP3
},
```

Sem `audioUrl`, o assistente continua usando a voz do navegador. O áudio do assistente
**nunca começa sozinho**: só depois de tocar em "Ouvir orientação".

---

## 12. Como configurar novas falas

Cada fala é apenas um texto nos arquivos de `src/data/` — não há código envolvido.

**Fase 2 — `src/data/bancoFalso.ts`:** cada trecho de áudio tem uma transcrição em
`TRECHOS`; as escolhas e destinos ficam em `OPCOES`, em `src/pages/FakeBank.tsx`.

```js
TRECHOS['1A'] = {
  audio: audio1A,
  texto: 'Transcrição exibida na tela durante a gravação.',
};
```

- **Editar** uma fala: altere a transcrição correspondente e, se necessário, o MP3.
- **Acrescentar** um trecho: importe o MP3, adicione uma entrada em `TRECHOS` e
  configure seus destinos e opções em `FakeBank.tsx`.

**Fase 1 — `src/data/parenteFalso.ts`:** use a lista `mensagens` da etapa, seguindo a
mesma ideia (as mensagens recebidas aparecem como balões brancos no celular).

---

## 13. Como funciona a reprodução automática

A regra número um dos navegadores é: **um som só começa sozinho se for iniciado
dentro de um clique do usuário**. Para respeitar isso:

1. Quando o usuário toca em **Atender**, a própria função do clique (em
   [FakeBank.tsx](src/pages/FakeBank.tsx)) chama o áudio **na mesma hora**, antes de
   qualquer espera. Assim o som começa sem depender de "autoplay" livre.
2. Ao mesmo tempo, a tela muda para **chamada em andamento** e o **cronômetro** começa.
3. Enquanto o áudio toca, aparece um **indicador visual** (barras animadas) e as
   **opções de resposta ficam escondidas**: o usuário só decide depois de ouvir.
4. Quando o áudio termina, as **opções daquela etapa são liberadas**.

Se o MP3 falhar ao carregar ou o navegador bloquear a reprodução, o sistema mostra
uma mensagem com **"Tentar novamente"** ou **"Continuar pela transcrição"**.

Outros comportamentos importantes:

- **Encerrar a ligação** interrompe o áudio imediatamente.
- **Silenciar** controla o som do MP3; a transcrição continua visível.
- **Viva-voz** aparece desativado nesta versão.
- **Nunca tocam dois áudios ao mesmo tempo**: começar um novo sempre interrompe o
  anterior.

O código fica em [useAudioLigacao.ts](src/hooks/useAudioLigacao.ts).

---

## 14. Como adicionar novas etapas à ligação

1. Coloque o MP3 em `src/audios/banco_falso/` e importe-o em
   `src/data/bancoFalso.ts`.
2. Adicione a gravação e sua transcrição em `TRECHOS`.
3. Configure as opções e os destinos do fluxo em `src/pages/FakeBank.tsx`.

O fluxo da ligação é definido explicitamente em `FakeBank.tsx`; confira os caminhos
existentes antes de adicionar um novo trecho.

---

## 15. Gamificação

A progressão é simples e **não pune** o usuário:

- `Progresso.tsx` mostra a **fase atual** ("Fase 1 de 2"), o **título da fase**, a
  **contagem de situações concluídas** ("2 de 3 situações concluídas") e uma **barra**.
- Ao terminar cada fase, aparece um **cartão de incentivo** com uma mensagem positiva
  e o botão para seguir adiante.
- Não existem vidas, perdas, pontuação negativa nem "game over".

---

## 16. Acessibilidade e responsividade

O projeto segue os mesmos cuidados da tela inicial:

- **Botões grandes** (altura mínima de 60px) e com bastante espaço entre eles.
- **Fonte base de 18px**, sem serifa, com bom contraste.
- **Navegação por teclado** com foco sempre visível.
- **Leitores de tela**: uso de `role="log"`, `aria-live`, `role="progressbar"`,
  `role="timer"` e textos escondidos (classe `.sr-apenas`) que descrevem quem falou.
- **Nada depende só da cor**: cada estado tem rótulo escrito + ícone.
- **Responsivo**: funciona em celular, tablet e computador (ajustes em 560px e 900px).
- **Movimento reduzido**: quem ativa essa opção no sistema não vê as animações.

---

## 17. Como testar o aplicativo

1. Rode `npm install` (uma vez) e depois `npm run dev`.
2. Abra **http://localhost:5173** e siga esta lista:

**Tela inicial**
- [ ] "Começar" abre o cadastro opcional.
- [ ] "Continuar sem cadastro" inicia a Fase 1.
- [ ] O link de engrenagem abre `/admin`.

**Cadastro e métricas**
- [ ] Idade fora da faixa de 1 a 120 é recusada; sexo pode ser "Prefiro não informar".
- [ ] Sem configuração ou conexão do Supabase, aparece aviso e a simulação continua
      disponível sem salvar a métrica.
- [ ] Com o Supabase configurado, o cadastro aparece no painel de administração.
- [ ] O painel exige login Supabase e só permite acesso a usuários autorizados por RLS.

**Fase 1 — Parente falso (dentro da moldura de celular)**
- [ ] A conversa aparece DENTRO de um celular, com barra de status (hora, sinal,
      Wi-Fi, bateria), cabeçalho do contato e papel de parede.
- [ ] As mensagens recebidas são brancas e as enviadas são verdes, com horário e
      visto de enviada/lida.
- [ ] As opções de resposta aparecem no painel ao lado (desktop) ou abaixo (celular),
      e NÃO dentro da tela do celular.
- [ ] No celular real não há rolagem horizontal.
- [ ] "Ouvir orientação" lê o texto em voz alta; "Parar áudio" interrompe.
- [ ] A conversa tem até 3 decisões; cada caminho mostra seu desfecho educativo.
- [ ] Cada escolha abre o assistente com uma explicação diferente.
- [ ] O progresso ("x de 3") aumenta a cada escolha.
- [ ] É possível escrever uma resposta no campo de texto e enviar.
- [ ] No fim, aparece a mensagem de incentivo e o botão para a Fase 2.

**Fase 2 — Banco falso (tela de chamada realista)**
- [ ] Antes de atender: fundo escuro, nome e número fictícios, ícone do banco e os
      botões grandes **Atender** e **Recusar**.
- [ ] "Recusar" mostra a orientação sobre não atender ligações suspeitas.
- [ ] Ao tocar em **Atender**: a tela muda na hora para **chamada em andamento**, o
      **cronômetro** começa e o **áudio do golpista toca sozinho**.
- [ ] Enquanto o áudio toca, o indicador animado aparece e as **opções ficam ocultas**.
- [ ] Quando o áudio termina, as **opções da etapa são liberadas**.
- [ ] **Silenciar** controla o som do atendente; **Viva-voz** aparece desativado.
- [ ] **Encerrar** interrompe o áudio na hora e apresenta o resultado educativo.
- [ ] As escolhas podem seguir caminhos diferentes e cada desfecho explica os riscos.
- [ ] No fim, aparece o botão "Ver o resultado da atividade".

**Conclusão e reinício**
- [ ] A tela de conclusão lista os aprendizados.
- [ ] "Refazer a atividade" volta para a Fase 1 do zero.
- [ ] "Voltar para o início" retorna para `/`.

**Geral**
- [ ] Testado em celular, tablet e computador (a moldura fica centralizada e com
      proporções realistas no computador).
- [ ] Nenhum erro aparece no console do navegador (tecla F12 → aba "Console").
- [ ] A interface continua legível ao diminuir a janela (teste o modo celular do
      navegador).

Para conferir a versão final antes de entregar, rode:

```bash
npm run build
```

Se terminar sem erros, o projeto está compilando corretamente.

---

## 18. Orientações para os integrantes da equipe

### Divisão de responsabilidades sugerida

| Integrante | Onde mexer |
| --- | --- |
| Tela inicial | `src/pages/Home.tsx` + `src/styles/home.css` |
| Fase 1 (parente) | `src/pages/FakeRelative.tsx` + `src/data/parenteFalso.ts` + `SimulacaoMensagens.tsx`/`mensagens.css` |
| Fase 2 (banco) | `src/pages/FakeBank.tsx` + `src/data/bancoFalso.ts` + `SimulacaoLigacao.tsx`/`ligacao.css` + `useAudioLigacao.ts` |
| Assistente / áudio | `src/components/Assistente.tsx` + `src/hooks/useNarracao.ts` + `assistente.css` |
| Moldura do celular | `src/styles/simulacao.css` (`.smartphone`) + `BarraStatus.tsx` + `useRelogio.ts` |
| Painel de decisões | `src/components/Decisoes.tsx` (opções fora do celular) |
| Áudios das falas | `src/audios/banco_falso/` + imports em `src/data/bancoFalso.ts` |

### Boas práticas

1. **Não altere `src/pages/Home.tsx`** sem necessidade: a tela inicial é independente.
2. Prefira **editar os arquivos de `src/data/`** para mudar textos, em vez de mexer
   nos componentes.
3. Mantenha o **`export default`** de cada componente.
4. Se criar um componente novo, coloque em `src/components/` e o CSS em `src/styles/`.
5. Escreva **comentários em português** explicando o que cada parte faz.

### Cuidados com o público idoso

- Textos **curtos** e em linguagem simples, sem termos técnicos.
- Fonte **grande** e sem serifa; botões **grandes** e bem espaçados.
- **Poucos elementos** na tela e um caminho claro de ação.
- Evite elementos pequenos ou que dependam só de cor.
- Nunca peça dados reais: tudo é fictício.

### Antes de enviar o seu trabalho

Execute `npm run build`. Se ele terminar sem erros, o seu código está compilando
corretamente para todas as pessoas da equipe.
