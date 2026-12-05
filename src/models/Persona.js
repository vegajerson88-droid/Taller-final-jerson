class Persona {
  #id;
  #nombre;
  #apellido;
  #fechaNacimiento;
  #ciudad;
  #estado;

  constructor({ id, nombre, apellido, fechaNacimiento, ciudad, estado = 1 }) {
    this.id = id;
    this.nombre = nombre;
    this.apellido = apellido;
    this.fechaNacimiento = fechaNacimiento;
    this.ciudad = ciudad;
    this.estado = estado;
  }

  get id() { return this.#id; }
  set id(value) {
    if (!Number.isInteger(Number(value)) || Number(value) <= 0) throw new TypeError('id inválido');
    this.#id = Number(value);
  }
  get nombre() { return this.#nombre; }
  set nombre(value) {
    if (typeof value !== 'string' || !value.trim() || value.trim().length > 100) throw new TypeError('nombre inválido');
    this.#nombre = value.trim();
  }
  get apellido() { return this.#apellido; }
  set apellido(value) {
    if (typeof value !== 'string' || !value.trim() || value.trim().length > 100) throw new TypeError('apellido inválido');
    this.#apellido = value.trim();
  }
  get fechaNacimiento() { return this.#fechaNacimiento; }
  set fechaNacimiento(value) {
    const text = value instanceof Date ? value.toISOString().slice(0, 10) : String(value).slice(0, 10);
    const date = new Date(`${text}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || Number.isNaN(date.valueOf()) ||
        date.toISOString().slice(0, 10) !== text || date > new Date(new Date().toISOString().slice(0, 10))) {
      throw new TypeError('fechaNacimiento inválida');
    }
    this.#fechaNacimiento = text;
  }
  get ciudad() { return this.#ciudad; }
  set ciudad(value) {
    if (typeof value !== 'string' || !value.trim() || value.trim().length > 100) throw new TypeError('ciudad inválida');
    this.#ciudad = value.trim();
  }
  get estado() { return this.#estado; }
  set estado(value) {
    if (![0, 1].includes(Number(value))) throw new TypeError('estado inválido');
    this.#estado = Number(value);
  }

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
      fechaNacimiento: this.#fechaNacimiento,
      edad,
      ciudad: this.#ciudad,
    };
  }
}

module.exports = Persona;
