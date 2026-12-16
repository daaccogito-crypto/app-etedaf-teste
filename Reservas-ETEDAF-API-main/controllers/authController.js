const bcrypt = require('bcryptjs');
const User = require('../models/User');
const userRepository = require('../repositories/userRepository');
const {
  consumeValidRefreshToken,
  generateTokens,
  getRefreshTokenCookieOptions,
  purgeExpiredRefreshTokens,
  revokeTokens,
  signPasswordResetToken,
  verifyPasswordResetToken,
} = require('../services/tokenService');
const { sendPasswordResetEmail } = require('../services/emailService');
const {
  frontendUrl,
  getAccessTokenClearCookieOptions,
  getAccessTokenCookieOptions,
  getRefreshTokenClearCookieOptions,
  jwtResetSecret,
} = require('../config/appConfig');
const { createPasswordFingerprint } = require('../utils/tokenUtils');
const { toSafeUser } = require('../utils/userSerializers');

async function loginUser(req, res) {
  const { email, password } = req.body;

  try {
    const user = await userRepository.findByEmail(email);
    if (!user || user.approved !== 1 || !user.password) {
      return res.status(401).json({ message: 'Credenciais inválidas' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Credenciais inválidas' });
    }

    await purgeExpiredRefreshTokens();
    await revokeTokens(user.id);
    const { accessToken, refreshToken } = await generateTokens(user);

    res.cookie('access_token', accessToken, getAccessTokenCookieOptions());
    res.cookie('refresh_token', refreshToken, getRefreshTokenCookieOptions());

    return res.status(200).json({
      message: 'Login bem-sucedido!',
      user: toSafeUser(user),
    });
  } catch {
    return res.status(500).json({ message: 'Erro ao efetuar login' });
  }
}

async function refreshToken(req, res) {
  const providedRefreshToken = req.cookies?.refresh_token || req.body?.refreshToken;

  if (!providedRefreshToken) {
    return res.status(401).json({ message: 'Refresh token ausente' });
  }

  try {
    const dbToken = await consumeValidRefreshToken(providedRefreshToken);
    if (!dbToken) {
      return res.status(401).json({ message: 'Sessão expirada, faça login novamente' });
    }

    const user = await userRepository.findById(dbToken.user_id);
    if (!user || user.approved !== 1) {
      return res.status(401).json({ message: 'Usuário não autorizado' });
    }

    await purgeExpiredRefreshTokens();
    const newTokens = await generateTokens(user);

    res.cookie('access_token', newTokens.accessToken, getAccessTokenCookieOptions());
    res.cookie('refresh_token', newTokens.refreshToken, getRefreshTokenCookieOptions());

    return res.status(200).json({
      message: 'Sessão renovada com sucesso',
      user: toSafeUser(user),
    });
  } catch {
    return res.status(401).json({ message: 'Sessão expirada, faça login novamente' });
  }
}

async function register(req, res) {
  const { name, email, password } = req.body;

  try {
    const existing = await userRepository.findByEmail(email);
    if (existing) {
      return res.status(400).json({ message: 'Usuário já existe' });
    }

    const passwordHash = await User.hashPassword(password);
    await userRepository.create({
      name,
      email,
      passwordHash,
      role: 'teacher',
      approved: 0,
    });

    return res.status(201).json({ message: 'Usuário registrado com sucesso' });
  } catch {
    return res.status(500).json({ message: 'Erro ao registrar usuário' });
  }
}

async function updateUser(req, res) {
  const { userId, approved, role } = req.body;

  try {
    if (Number(userId) === Number(req.user.id) && role !== req.user.role) {
      return res.status(403).json({ message: 'Você não pode alterar o próprio papel.' });
    }

    const target = await userRepository.findById(userId);
    if (!target) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }

    if (target.role === 'admin' && target.approved === 1 && (role !== 'admin' || approved !== 1)) {
      const adminCount = await userRepository.countApprovedAdmins();
      if (adminCount <= 2) {
        return res.status(409).json({
          message: 'É necessário manter ao menos dois administradores ativos no sistema.',
        });
      }
    }

    const result = await userRepository.updateApprovalAndRole(userId, approved, role);
    if (!result.rowsAffected) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }

    return res.status(200).json({ message: 'Usuário atualizado com sucesso.' });
  } catch {
    return res.status(500).json({ message: 'Erro ao atualizar usuário' });
  }
}

async function getCurrentUser(req, res) {
  try {
    const user = await userRepository.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }

    return res.json(toSafeUser(user));
  } catch {
    return res.status(500).json({ message: 'Erro interno ao buscar usuário' });
  }
}

async function forgotPassword(req, res) {
  const { email } = req.body;
  const genericMessage = 'Se o e-mail estiver cadastrado, enviaremos um link de redefinição.';

  try {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      return res.status(200).json({ message: genericMessage });
    }

    const resetToken = signPasswordResetToken(user);
    const resetLink = `${frontendUrl}/reset-password?token=${resetToken}`;

    await sendPasswordResetEmail({ to: email, resetLink });

    return res.status(200).json({ message: genericMessage });
  } catch {
    return res.status(500).json({ message: 'Erro ao processar a solicitação.' });
  }
}

async function resetPassword(req, res) {
  const { token, newPassword } = req.body;

  try {
    const decoded = verifyPasswordResetToken(token);
    if (decoded.type !== 'password_reset') {
      return res.status(400).json({ message: 'Token inválido.' });
    }

    const user = await userRepository.findById(decoded.id);
    if (!user) {
      return res.status(404).json({ message: 'Usuário não encontrado.' });
    }

    const expectedFingerprint = createPasswordFingerprint(user.password, jwtResetSecret);
    if (!decoded.pwd || decoded.pwd !== expectedFingerprint) {
      return res.status(400).json({
        message: 'O link de redefinição já foi utilizado ou é inválido.',
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await userRepository.updatePassword(user.id, hashedPassword);

    await revokeTokens(user.id);
    res.clearCookie('access_token', getAccessTokenClearCookieOptions());
    res.clearCookie('refresh_token', getRefreshTokenClearCookieOptions());

    return res.status(200).json({ message: 'Senha redefinida com sucesso.' });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(400).json({ message: 'O link de redefinição expirou.' });
    }

    return res.status(400).json({ message: 'Token inválido.' });
  }
}

async function logout(req, res) {
  try {
    await revokeTokens(req.user.id);
    res.clearCookie('access_token', getAccessTokenClearCookieOptions());
    res.clearCookie('refresh_token', getRefreshTokenClearCookieOptions());

    return res.status(200).json({ message: 'Logout realizado com sucesso' });
  } catch {
    return res.status(500).json({ message: 'Erro ao fazer logout' });
  }
}

module.exports = {
  forgotPassword,
  getCurrentUser,
  loginUser,
  logout,
  refreshToken,
  register,
  resetPassword,
  updateUser,
};
