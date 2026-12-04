import prisma from '../../db.js';
import { AppError } from '../../shared/app-error.js';

const publicUser = {
  id_user: true,
  nombre: true,
  apellidos: true,
  username: true,
  carrera: { select: { nombre: true } },
} as const;

const messageFields = {
  id_mensaje: true,
  id_match: true,
  id_emisor: true,
  contenido: true,
  created_at: true,
} as const;

/** Personas que todavía no has calificado, para la pantalla Descubrir. */
export async function discover(userId: number) {
  return prisma.user.findMany({
    where: {
      id_user: { not: userId },
      likesRecibidos: { none: { id_usuario_origen: userId } },
    },
    select: publicUser,
    orderBy: { createdAt: 'desc' },
    take: 20,
  });
}

/** Da like. Si la otra persona ya te había dado like, crea el match. */
export async function like(userId: number, targetId: number) {
  if (userId === targetId) {
    throw new AppError('No puedes darte like a ti mismo.', 400, 'VALIDATION_ERROR');
  }
  const target = await prisma.user.findUnique({
    where: { id_user: targetId },
    select: publicUser,
  });
  if (!target) throw new AppError('No se encontró a esa persona.', 404, 'USER_NOT_FOUND');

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

    const reverse = await tx.like.findUnique({
      where: {
        id_usuario_origen_id_usuario_destino: {
          id_usuario_origen: targetId,
          id_usuario_destino: userId,
        },
      },
    });
    if (!reverse) return { matched: false, match: null };

    // La tabla exige usuario_1 < usuario_2.
    const usuario_1 = Math.min(userId, targetId);
    const usuario_2 = Math.max(userId, targetId);
    const match = await tx.match.upsert({
      where: { usuario_1_usuario_2: { usuario_1, usuario_2 } },
      create: { usuario_1, usuario_2 },
      update: {},
    });
    return {
      matched: true,
      match: { id_match: match.id_match, created_at: match.created_at, user: target, lastMessage: null },
    };
  });
}

export async function listMatches(userId: number) {
  const matches = await prisma.match.findMany({
    where: { OR: [{ usuario_1: userId }, { usuario_2: userId }] },
    include: {
      user1: { select: publicUser },
      user2: { select: publicUser },
      mensajes: { select: messageFields, orderBy: { id_mensaje: 'desc' }, take: 1 },
    },
    orderBy: { created_at: 'desc' },
  });

  return matches
    .map((m) => ({
      id_match: m.id_match,
      created_at: m.created_at,
      user: m.usuario_1 === userId ? m.user2 : m.user1,
      lastMessage: m.mensajes[0] ?? null,
    }))
    .sort((a, b) => {
      const ta = (a.lastMessage?.created_at ?? a.created_at).getTime();
      const tb = (b.lastMessage?.created_at ?? b.created_at).getTime();
      return tb - ta;
    });
}

async function assertMember(matchId: number, userId: number) {
  const match = await prisma.match.findUnique({
    where: { id_match: matchId },
    include: { user1: { select: publicUser }, user2: { select: publicUser } },
  });
  if (!match || (match.usuario_1 !== userId && match.usuario_2 !== userId)) {
    throw new AppError('No se encontró esa conversación.', 404, 'MATCH_NOT_FOUND');
  }
  return match;
}

export async function getConversation(matchId: number, userId: number, afterId: number) {
  const match = await assertMember(matchId, userId);
  const messages = await prisma.mensaje.findMany({
    where: { id_match: matchId, id_mensaje: { gt: afterId } },
    select: messageFields,
    orderBy: { id_mensaje: 'asc' },
    take: 200,
  });
  return { user: match.usuario_1 === userId ? match.user2 : match.user1, messages };
}

export async function sendMessage(matchId: number, userId: number, contenido: unknown) {
  if (typeof contenido !== 'string' || contenido.trim().length === 0 || contenido.trim().length > 1000) {
    throw new AppError('El mensaje debe tener entre 1 y 1000 caracteres.', 400, 'VALIDATION_ERROR');
  }
  await assertMember(matchId, userId);
  return prisma.mensaje.create({
    data: { id_match: matchId, id_emisor: userId, contenido: contenido.trim() },
    select: messageFields,
  });
}
