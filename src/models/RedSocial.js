class RedSocial {
  #id;
  #nombre;

  constructor({ id, nombre }) {
    if (id !== undefined) this.id = id;
    this.nombre = nombre;
  }

  get id() { return this.#id; }
  set id(value) {
    if (!Number.isInteger(Number(value)) || Number(value) <= 0) throw new TypeError('id inválido');
    this.#id = Number(value);
  }
  get nombre() { return this.#nombre; }
  set nombre(value) {
    if (typeof value !== 'string' || !value.trim() || value.trim().length > 80) throw new TypeError('nombre inválido');
    this.#nombre = value.trim();
  }

  toJSON() { return { id: this.id, nombre: this.nombre }; }
}

module.exports = RedSocial;
