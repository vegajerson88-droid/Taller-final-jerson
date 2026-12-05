class PerfilSocial {
  #redSocialId;
  #usuarioId;
  #urlPerfil;
  #nombreRed;

  constructor({ redSocialId, usuarioId, urlPerfil, nombreRed }) {
    this.redSocialId = redSocialId;
    this.usuarioId = usuarioId;
    this.urlPerfil = urlPerfil;
    this.nombreRed = nombreRed;
  }

  get redSocialId() { return this.#redSocialId; }
  set redSocialId(value) {
    if (!Number.isInteger(Number(value)) || Number(value) <= 0) throw new TypeError('redSocialId inválido');
    this.#redSocialId = Number(value);
  }
  get usuarioId() { return this.#usuarioId; }
  set usuarioId(value) {
    if (!Number.isInteger(Number(value)) || Number(value) <= 0) throw new TypeError('usuarioId inválido');
    this.#usuarioId = Number(value);
  }
  get urlPerfil() { return this.#urlPerfil; }
  set urlPerfil(value) {
    if (typeof value !== 'string' || !/^https?:\/\/\S+$/i.test(value)) throw new TypeError('urlPerfil inválida');
    try { new URL(value); } catch { throw new TypeError('urlPerfil inválida'); }
    this.#urlPerfil = value;
  }
  get nombreRed() { return this.#nombreRed; }
  set nombreRed(value) {
    if (typeof value !== 'string' || !value.trim() || value.trim().length > 80) throw new TypeError('nombreRed inválido');
    this.#nombreRed = value.trim();
  }

  toJSON() {
    return {
      redSocialId: this.redSocialId,
      usuarioId: this.usuarioId,
      urlPerfil: this.urlPerfil,
      nombreRed: this.nombreRed,
    };
  }
}

module.exports = PerfilSocial;
