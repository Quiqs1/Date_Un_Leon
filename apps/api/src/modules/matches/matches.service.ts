import prisma from '../../db.js';
import { AppError } from '../../shared/app-error.js';

const publicUser = {
  id_user: true,
  nombre: true,
  apellidos: true,
  username: true,
  foto: true,
  preferencias: true,
  carrera: { select: { nombre: true } },
} as const;

export async function likeUser(userId: number, targetId: number) {
  if (!Number.isInteger(targetId) || targetId <= 0) {
    throw new AppError('Usuario no válido.', 400, 'VALIDATION_ERROR');
  }
  if (targetId === userId) {
    throw new AppError('No puedes darte like a ti mismo.', 400, 'VALIDATION_ERROR');
  }
  const target = await prisma.user.findUnique({
    where: { id_user: targetId },
    select: { id_user: true },
  });
  if (!target) throw new AppError('No se encontró el usuario.', 404, 'USER_NOT_FOUND');

  return prisma.$transaction(async (tx) => {
    await tx.like.upsert({
      where: {
        id_usuario_origen_id_usuario_destino: {
          id_usuario_origen: userId,
          id_usuario_destino: targetId,
        },
      },
      create: { id_usuario_origen: userId, id_usuario_destino: targetId },
      update: {},
    });

    const reciprocal = await tx.like.findUnique({
      where: {
        id_usuario_origen_id_usuario_destino: {
          id_usuario_origen: targetId,
          id_usuario_destino: userId,
        },
      },
    });
    if (!reciprocal) return { matched: false };

    const [a, b] = userId < targetId ? [userId, targetId] : [targetId, userId];
    await tx.match.upsert({
      where: { usuario_1_usuario_2: { usuario_1: a, usuario_2: b } },
      create: { usuario_1: a, usuario_2: b },
      update: {},
    });
    return { matched: true };
  });
}

export async function listMatches(userId: number) {
  const matches = await prisma.match.findMany({
    where: { OR: [{ usuario_1: userId }, { usuario_2: userId }] },
    orderBy: { created_at: 'desc' },
    select: {
      id_match: true,
      created_at: true,
      user1: { select: publicUser },
      user2: { select: publicUser },
    },
  });
  return matches.map((m) => ({
    id_match: m.id_match,
    created_at: m.created_at,
    user: m.user1.id_user === userId ? m.user2 : m.user1,
  }));
}