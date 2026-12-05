class Cuenta {
  #id;
  #correo;
  #nombre;
  #verificada;

  constructor({ id, correo, nombre, verificada }) {
    this.#id = id;
    this.#correo = correo;
    this.#nombre = nombre;
    this.#verificada = verificada;
  }

  get id() { return this.#id; }
  get correo() { return this.#correo; }
  get nombre() { return this.#nombre; }
  get verificada() { return this.#verificada; }

  toJSON() {
    return { id: this.#id, correo: this.#correo, nombre: this.#nombre, verificada: this.#verificada };
  }
}

module.exports = Cuenta;
