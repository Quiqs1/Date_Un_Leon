import prisma from '../../db.js';
import { AppError } from '../../shared/app-error.js';

const userFields = {
  id_user: true,
  nombre: true,
  apellidos: true,
  username: true,
  correo: true,
  celular: true,
  busco: true,
  id_carrera: true,
  carrera: { select: { nombre: true } },
  createdAt: true,
} as const;

export async function getProfile(userId: number) {
  const user = await prisma.user.findUnique({
    where: { id_user: userId },
    select: userFields,
  });
  if (!user) throw new AppError('No se encontró el usuario.', 404, 'USER_NOT_FOUND');
  return user;
}

export const BUSCO_OPCIONES = [
  'Compañero de estudio',
  'Amistad',
  'Ayuda con tareas',
  'Equipo para proyectos',
  'Salir a convivir',
  'Algo casual',
  'Relación',
] as const;

export interface UpdateProfileInput {
  busco?: unknown;
  nombre?: unknown;
  apellidos?: unknown;
  username?: unknown;
  celular?: unknown;
  carrera?: unknown;
}

export async function updateProfile(userId: number, input: UpdateProfileInput) {
  const allowedFields = ['nombre', 'apellidos', 'username', 'celular', 'carrera', 'busco'];
  if (
    typeof input !== 'object' ||
    input === null ||
    Object.keys(input).length === 0 ||
    Object.keys(input).some((field) => !allowedFields.includes(field))
  ) {
    throw new AppError('Envía al menos un campo de perfil válido.', 400, 'VALIDATION_ERROR');
  }

  const data: {
    nombre?: string;
    apellidos?: string;
    username?: string;
    celular?: string;
    id_carrera?: number;
    busco?: string[];
  } = {};

  for (const field of ['nombre', 'apellidos', 'username', 'celular'] as const) {
    const value = input[field];
    if (value === undefined) continue;
    if (typeof value !== 'string' || !value.trim()) {
      throw new AppError(`El campo ${field} no puede estar vacío.`, 400, 'VALIDATION_ERROR');
    }
    const trimmed = value.trim();
    if (field === 'nombre' || field === 'apellidos') {
      if (trimmed.length > 45) throw new AppError(`El campo ${field} excede 45 caracteres.`, 400, 'VALIDATION_ERROR');
      data[field] = trimmed;
    } else if (field === 'username') {
      if (!/^[a-z0-9._]{3,45}$/i.test(trimmed)) {
        throw new AppError('El usuario debe tener entre 3 y 45 caracteres alfanuméricos, puntos o guiones bajos.', 400, 'VALIDATION_ERROR');
      }
      data.username = trimmed.toLowerCase();
    } else {
      if (!/^\d{10,15}$/.test(trimmed)) {
        throw new AppError('El celular debe contener entre 10 y 15 dígitos.', 400, 'VALIDATION_ERROR');
      }
      data.celular = trimmed;
    }
  }

  if (input.busco !== undefined) {
    const valid: readonly string[] = BUSCO_OPCIONES;
    if (
      !Array.isArray(input.busco) ||
      input.busco.length > BUSCO_OPCIONES.length ||
      !input.busco.every((item): item is string => typeof item === 'string' && valid.includes(item))
    ) {
      throw new AppError('Las opciones de "qué buscas" no son válidas.', 400, 'VALIDATION_ERROR');
    }
    data.busco = [...new Set<string>(input.busco)];
  }

  const careerName = input.carrera;
  if (careerName !== undefined) {
    if (typeof careerName !== 'string' || !careerName.trim() || careerName.trim().length > 150) {
      throw new AppError('La carrera no es válida.', 400, 'VALIDATION_ERROR');
    }
  }

  return prisma.$transaction(async (transaction) => {
    if (typeof careerName === 'string') {
      const carrera = await transaction.carrera.upsert({
        where: { nombre: careerName.trim() },
        create: { nombre: careerName.trim() },
        update: {},
      });
      data.id_carrera = carrera.id_carrera;
    }

    return transaction.user.update({
      where: { id_user: userId },
      data,
      select: userFields,
    });
  });
}
