const { Resend } = require('resend');
const logger = require('../utils/logger');

let resendClient = null;
const FROM_ADDRESS = process.env.EMAIL_FROM || 'suporte@reset.etedaf.com.br';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getResendClient() {
  if (!process.env.RESEND_API_KEY) {
    return null;
  }

  if (!resendClient) {
    resendClient = new Resend(process.env.RESEND_API_KEY);
  }

  return resendClient;
}

async function sendPasswordResetEmail({ to, resetLink }) {
  const client = getResendClient();
  if (!client) {
    throw new Error('Serviço de e-mail não configurado.');
  }

  const safeLink = escapeHtml(resetLink);
  const { error } = await client.emails.send({
    from: FROM_ADDRESS,
    to,
    subject: 'Redefinição de senha - ETEDAF',
    html: `<p>Você solicitou a redefinição de sua senha no sistema On Lab (ETEDAF).</p>
           <p>Clique no link abaixo para criar uma nova senha:</p>
           <p><a href="${safeLink}">${safeLink}</a></p>
           <p>Este link é de uso único e expira em breve. Se você não solicitou esta alteração, ignore este e-mail.</p>`,
  });

  if (error) {
    throw new Error('Falha ao enviar e-mail de redefinição.');
  }
}

async function sendAccountStatusEmail({ to, name, approved, loginUrl }) {
  const client = getResendClient();
  if (!client || !to) {
    return;
  }

  const safeName = escapeHtml(name || 'professor(a)');
  const safeLoginUrl = escapeHtml(loginUrl);

  const subject = approved
    ? 'Cadastro aprovado - On Lab (ETEDAF)'
    : 'Atualização do seu cadastro - On Lab (ETEDAF)';

  const html = approved
    ? `<p>Olá, ${safeName}!</p>
       <p>Seu cadastro no sistema <strong>On Lab (ETEDAF)</strong> foi aprovado por um administrador.</p>
       <p>Você já pode acessar a plataforma em: <a href="${safeLoginUrl}">${safeLoginUrl}</a></p>`
    : `<p>Olá, ${safeName}.</p>
       <p>Sua solicitação de cadastro no sistema <strong>On Lab (ETEDAF)</strong> não foi aprovada.</p>
       <p>Em caso de dúvidas, entre em contato com a coordenação escolar.</p>`;

  try {
    await client.emails.send({
      from: FROM_ADDRESS,
      to,
      subject,
      html,
    });
  } catch (err) {
    logger.warn(
      { err: { message: err?.message } },
      'Não foi possível enviar notificação de status de conta'
    );
  }
}

module.exports = {
  escapeHtml,
  sendAccountStatusEmail,
  sendPasswordResetEmail,
};
