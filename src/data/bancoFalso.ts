import audio1A from '../audios/banco_falso/1A.mp3';
import audio1B from '../audios/banco_falso/1B.mp3';
import audio1C from '../audios/banco_falso/1C.mp3';
import audio2A from '../audios/banco_falso/2A.mp3';
import audio2B from '../audios/banco_falso/2B.mp3';
import audio2C from '../audios/banco_falso/2C.mp3';
import audio3A from '../audios/banco_falso/3A.mp3';
import audio3C from '../audios/banco_falso/3C.mp3';

export const BANCO = {
  nome: 'Central de Segurança Digital',
  atendente: 'Central de Segurança Digital',
  telefone: 'Número desconhecido',
  aviso: 'Esta é uma ligação fictícia. Ninguém está realmente ligando.',
};

export const ORIENTACAO_INICIAL = {
  tipo: 'dica',
  titulo: 'Uma ligação está chegando',
  texto: 'Você vai receber uma ligação inventada de alguém que se diz funcionário de um banco. Nada aqui é real e nenhum dado seu será solicitado.',
  dica: 'Ouça com calma. As falas também aparecem escritas e você pode encerrar a ligação quando quiser.',
};

// Cada trecho tem uma transcrição para acompanhar a gravação e permitir o uso sem som.
export const TRECHOS = {
  '1A': { audio: audio1A, texto: 'Alô? Central de Segurança Digital do Banco. Identificamos uma tentativa de compra no valor de dois mil e oitocentos reais no seu cartão final quatro-sete-dois-nove, e uma alteração de chave Pix agora há pouco. Se você não reconhece essas operações, tecle um. Se você reconhece, tecle dois.' },
  '1B': { audio: audio1B, texto: 'Atenção: se nenhuma medida for tomada nos próximos minutos, o valor será debitado automaticamente e sua conta poderá ficar sujeita a cobrança. Para falar com o setor de bloqueio imediato e cancelar a transação, tecle um.' },
  '1C': { audio: audio1C, texto: 'Certo. Estamos transferindo sua ligação com prioridade para um especialista em prevenção a fraudes. Por favor, aguarde na linha e não desligue.' },
  '2A': { audio: audio2A, texto: 'Olá, bom dia. Aqui é Rafael, da equipe de Segurança e Fraudes. Eu vejo na tela que o sistema abriu um aviso de compra aprovada em uma loja virtual e um pedido de portabilidade de chave. Como o prazo de cancelamento automático está encerrando, precisamos validar seu cadastro rapidinho para travar isso antes que o dinheiro saia.' },
  '2B': { audio: audio2B, texto: 'Para eu puxar a sua ficha e cancelar essa operação agora, me confirma por favor o número do seu CPF e a sua data de nascimento?' },
  '2C': { audio: audio2C, texto: 'Perfeito, localizei o seu cadastro aqui. Para concluir o bloqueio preventivo do cartão e impedir novas tentativas, o sistema enviou um código de confirmação por SMS ou notificação no seu celular. Qual é o código de seis dígitos que chegou agora para você? Ou, se preferir, me informe os três dígitos de segurança atrás do cartão para eu cancelar esse token.' },
  '3A': { audio: audio3A, texto: 'Pronto, código validado. A compra foi cancelada no sistema... Espera um instante, apareceu mais uma tentativa aqui no valor de mil e novecentos reais. O sistema diz que, para bloquear em definitivo, você precisa acessar o aplicativo agora e confirmar uma transferência de teste, ou me passar o código que acabou de chegar de novo.' },
  '3C': { audio: audio3C, texto: 'Olha, se você desligar agora, eu não vou conseguir segurar a operação e o prejuízo vai ficar na sua conta, tá? O banco não se responsabiliza quando o cliente não conclui a validação de segurança. Você tem certeza que quer encerrar?' },
};
