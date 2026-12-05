class Cuenta {
  #id;
  #correo;
  #nombre;
  #verificada;

  constructor({ id, correo, nombre, verificada }) {
    this.id = id;
    this.correo = correo;
    this.nombre = nombre;
    this.verificada = verificada;
  }

  get id() { return this.#id; }
  set id(value) {
    if (!Number.isInteger(Number(value)) || Number(value) <= 0) throw new TypeError('id inválido');
    this.#id = Number(value);
  }
  get correo() { return this.#correo; }
  set correo(value) {
    if (typeof value !== 'string' || value !== value.trim().toLowerCase() ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw new TypeError('correo inválido');
    this.#correo = value;
  }
  get nombre() { return this.#nombre; }
  set nombre(value) {
    if (typeof value !== 'string' || !value.trim() || value.trim().length > 150) throw new TypeError('nombre inválido');
    this.#nombre = value.trim();
  }
  get verificada() { return this.#verificada; }
  set verificada(value) {
    if (typeof value !== 'boolean') throw new TypeError('verificada inválida');
    this.#verificada = value;
  }

  toJSON() {
    return { id: this.#id, correo: this.#correo, nombre: this.#nombre, verificada: this.#verificada };
  }
}

module.exports = Cuenta;
