const { AppError } = require('../utils/errores');
const facebookVersion = process.env.FACEBOOK_GRAPH_VERSION || 'v24.0';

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
  facebook: {
    clientId: () => process.env.FACEBOOK_APP_ID,
    clientSecret: () => process.env.FACEBOOK_APP_SECRET,
    callback: () => process.env.FACEBOOK_CALLBACK_URL,
    authorize: `https://www.facebook.com/${facebookVersion}/dialog/oauth`,
    token: `https://graph.facebook.com/${facebookVersion}/oauth/access_token`,
    scopes: 'email public_profile',
    async perfil(accessToken) {
      const response = await fetch(`https://graph.facebook.com/${facebookVersion}/me?fields=id,name,email&access_token=${encodeURIComponent(accessToken)}`);
      if (!response.ok) throw new AppError(502, 'No fue posible obtener el perfil de Facebook');
      const profile = await response.json();
      return { id: profile.id, correo: profile.email, nombre: profile.name, correoVerificado: Boolean(profile.email) };
    },
  },
};

function estrategia(provider) {
  const selected = estrategias[provider];
  if (!selected) throw new AppError(400, 'Proveedor OAuth no válido');
  return selected;
}

module.exports = { estrategia };
