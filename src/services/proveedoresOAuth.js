const { AppError } = require('../utils/errores');

const estrategias = {
  google: {
    clientId: () => process.env.GOOGLE_CLIENT_ID,
    clientSecret: () => process.env.GOOGLE_CLIENT_SECRET,
    callback: () => process.env.GOOGLE_CALLBACK_URL,
    authorize: 'https://accounts.google.com/o/oauth2/v2/auth',
    token: 'https://oauth2.googleapis.com/token',
    scopes: 'openid email profile',
    async perfil(accessToken) {
      const response = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!response.ok) throw new AppError(502, 'No fue posible obtener el perfil de Google');
      const profile = await response.json();
      return { id: profile.sub, correo: profile.email, nombre: profile.name, correoVerificado: profile.email_verified };
    },
  },
  github: {
    clientId: () => process.env.GITHUB_CLIENT_ID,
    clientSecret: () => process.env.GITHUB_CLIENT_SECRET,
    callback: () => process.env.GITHUB_CALLBACK_URL,
    authorize: 'https://github.com/login/oauth/authorize',
    token: 'https://github.com/login/oauth/access_token',
    scopes: 'user:email',
    async perfil(accessToken) {
      const headers = {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/vnd.github+json',
      };
      const [profileResponse, emailsResponse] = await Promise.all([
        fetch('https://api.github.com/user', { headers }),
        fetch('https://api.github.com/user/emails', { headers }),
      ]);
      if (!profileResponse.ok || !emailsResponse.ok) {
        throw new AppError(502, 'No fue posible obtener el perfil de GitHub');
      }

      const [profile, emails] = await Promise.all([
        profileResponse.json(),
        emailsResponse.json(),
      ]);
      if (!Array.isArray(emails)) throw new AppError(502, 'GitHub devolvió una lista de correos inválida');
      const email = emails.find(item => item.primary && item.verified) ||
        emails.find(item => item.verified);
      if (!email) {
        throw new AppError(400, 'GitHub no proporcionó un correo verificado; habilita un correo verificado en tu cuenta e inténtalo de nuevo');
      }

      return {
        id: profile.id,
        correo: email.email,
        nombre: profile.name || profile.login,
        correoVerificado: true,
      };
    },
  },
};

function estrategia(provider) {
  const selected = estrategias[provider];
  if (!selected) throw new AppError(400, 'Proveedor OAuth no válido');
  return selected;
}

module.exports = { estrategia };
