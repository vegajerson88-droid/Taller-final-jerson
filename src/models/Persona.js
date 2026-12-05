class Persona {
  #id;
  #nombre;
  #apellido;
  #fechaNacimiento;
  #ciudad;
  #estado;

  constructor({ id, nombre, apellido, fechaNacimiento, ciudad, estado = 1 }) {
    this.#id = id;
    this.#nombre = nombre;
    this.#apellido = apellido;
    this.#fechaNacimiento = fechaNacimiento;
    this.#ciudad = ciudad;
    this.#estado = estado;
  }

  get id() { return this.#id; }
  get nombre() { return this.#nombre; }
  get apellido() { return this.#apellido; }
  get fechaNacimiento() { return this.#fechaNacimiento; }
  get ciudad() { return this.#ciudad; }
  get estado() { return this.#estado; }

  toJSON() {
    const hoy = new Date();
    const nacimiento = new Date(`${this.#fechaNacimiento}T00:00:00Z`);
    let edad = hoy.getUTCFullYear() - nacimiento.getUTCFullYear();
    if (hoy.getUTCMonth() < nacimiento.getUTCMonth() ||
        (hoy.getUTCMonth() === nacimiento.getUTCMonth() && hoy.getUTCDate() < nacimiento.getUTCDate())) edad -= 1;
    return {
      id: this.#id,
      nombre: this.#nombre,
      apellido: this.#apellido,
      fechaNacimiento: String(this.#fechaNacimiento).slice(0, 10),
      edad,
      ciudad: this.#ciudad,
    };
  }
}

module.exports = Persona;
