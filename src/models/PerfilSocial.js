class PerfilSocial {
  #redSocialId;
  #usuarioId;
  #urlPerfil;
  #nombreRed;

  constructor({ redSocialId, usuarioId, urlPerfil, nombreRed }) {
    this.#redSocialId = redSocialId;
    this.#usuarioId = usuarioId;
    this.#urlPerfil = urlPerfil;
    this.#nombreRed = nombreRed;
  }

  toJSON() {
    return {
      redSocialId: this.#redSocialId,
      usuarioId: this.#usuarioId,
      urlPerfil: this.#urlPerfil,
      nombreRed: this.#nombreRed,
    };
  }
}

module.exports = PerfilSocial;
