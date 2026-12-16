const { rateLimit } = require('express-rate-limit');

function shouldSkipRateLimit() {
  return process.env.NODE_ENV === 'test' && process.env.ENABLE_TEST_RATE_LIMIT !== 'true';
}

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skip: shouldSkipRateLimit,
  message: {
    code: 'RATE_LIMITED',
    message: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.',
    error: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.',
  },
});

const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skip: shouldSkipRateLimit,
  message: {
    code: 'RATE_LIMITED',
    message: 'Muitas solicitações de recuperação de senha. Tente novamente mais tarde.',
    error: 'Muitas solicitações de recuperação de senha. Tente novamente mais tarde.',
  },
});

module.exports = {
  authLimiter,
  passwordResetLimiter,
};
