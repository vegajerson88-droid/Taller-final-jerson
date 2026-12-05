class Telefono {
  #id;
  #usuarioId;
  #numero;
  #tipo;
  #activo;

  constructor({ id, usuarioId, numero, tipo, activo }) {
    this.#id = id;
    this.#usuarioId = usuarioId;
    this.#numero = numero;
    this.#tipo = tipo;
    this.#activo = activo;
  }

  toJSON() {
    return { id: this.#id, usuarioId: this.#usuarioId, numero: this.#numero, tipo: this.#tipo, activo: this.#activo };
  }
}

module.exports = Telefono;
