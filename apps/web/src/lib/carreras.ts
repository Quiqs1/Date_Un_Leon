// Misma lista que usa la app móvil (apps/mobile/app/register.tsx).
// Si cambian una, cambien la otra (idealmente muévanla a un paquete compartido).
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

// Validaciones del cliente: espejo de las reglas de apps/api/src/modules/auth/auth.service.ts.
// El backend vuelve a validar; esto solo da feedback inmediato.
export const rules = {
  username: /^[a-z0-9._]{3,45}$/i,
  correo: /^[^\s@]+@anahuac\.mx$/i,
  celular: /^\d{10,15}$/,
  passwordMin: 6,
  passwordMax: 128,
  nombreMax: 45,
};

/** Opciones de "¿Qué buscas?" (las mismas que la app móvil). */
export const BUSCO_OPCIONES = [
  { value: 'Compañero de estudio', emoji: '📚' },
  { value: 'Amistad', emoji: '🤝' },
  { value: 'Ayuda con tareas', emoji: '🧠' },
  { value: 'Equipo para proyectos', emoji: '👥' },
  { value: 'Salir a convivir', emoji: '🎉' },
  { value: 'Algo casual', emoji: '😎' },
  { value: 'Relación', emoji: '❤️' },
] as const;
