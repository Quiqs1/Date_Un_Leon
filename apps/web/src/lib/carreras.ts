
export const CARRERAS = [
  'Administración y Dirección de Empresas',
  'Finanzas y Contaduría Pública',
  'Mercadotecnia Estratégica',
  'Negocios Internacionales',
  'Ingeniería Civil',
  'Ingeniería Industrial para la Dirección',
  'Ingeniería Biomédica',
  'Ingeniería Mecatrónica',
  'Ingeniería en Tecnologías de la Información y Negocios Digitales',
  'Diseño Multimedia',
  'Diseño Industrial',
  'Diseño de Moda e Innovación',
  'Diseño Gráfico',
  'Médico Cirujano',
  'Psicología',
  'Derecho',
  'Comunicación',
] as const;

// Validaciones del cliente
export const rules = {
  username: /^[a-z0-9._]{3,45}$/i,
  correo: /^[^\s@]+@anahuac\.mx$/i,
  celular: /^\d{10,15}$/,
  passwordMin: 6,
  passwordMax: 128,
  nombreMax: 45,
};
