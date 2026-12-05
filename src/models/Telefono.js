class Telefono {
  #id;
  #usuarioId;
  #numero;
  #tipo;
  #activo;

  constructor({ id, usuarioId, numero, tipo, activo }) {
    if (id !== undefined) this.id = id;
    this.usuarioId = usuarioId;
    this.numero = numero;
    this.tipo = tipo;
    this.activo = activo;
  }

  get id() { return this.#id; }
  set id(value) {
    if (!Number.isInteger(Number(value)) || Number(value) <= 0) throw new TypeError('id inválido');
    this.#id = Number(value);
  }
  get usuarioId() { return this.#usuarioId; }
  set usuarioId(value) {
    if (!Number.isInteger(Number(value)) || Number(value) <= 0) throw new TypeError('usuarioId inválido');
    this.#usuarioId = Number(value);
  }
  get numero() { return this.#numero; }
  set numero(value) {
    if (typeof value !== 'string' || !/^\+?\d{7,15}$/.test(value)) throw new TypeError('numero inválido');
    this.#numero = value;
  }
  get tipo() { return this.#tipo; }
  set tipo(value) {
    if (!['Celular', 'Fijo', 'Trabajo', 'Otro'].includes(value)) throw new TypeError('tipo inválido');
    this.#tipo = value;
  }
  get activo() { return this.#activo; }
  set activo(value) {
    if (typeof value !== 'boolean') throw new TypeError('activo inválido');
    this.#activo = value;
  }

  toJSON() {
    return { id: this.id, usuarioId: this.usuarioId, numero: this.numero, tipo: this.tipo, activo: this.activo };
  }
}

module.exports = Telefono;
