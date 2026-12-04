// Cliente HTTP de la web. Habla con la API de apps/api.
// En desarrollo, Vite redirige /api → http://localhost:4000 (ver vite.config.ts);
// en Docker, nginx hace lo mismo (ver nginx/nginx.conf). Así el navegador nunca
// necesita CORS.

export interface UserProfile {
  id_user: number;
  nombre: string;
  apellidos: string;
  username: string;
  correo: string;
  celular: string | null;
  busco?: string[];
  id_carrera: number | null;
  carrera: { nombre: string } | null;
  createdAt: string;
}

export interface Session {
  user: UserProfile;
  accessToken: string;
}

export interface RegisterInput {
  nombre: string;
  apellidos: string;
  username: string;
  correo: string;
  password: string;
  celular: string;
  carrera: string;
}

export type UpdateProfileInput = Partial<
  Pick<RegisterInput, 'nombre' | 'apellidos' | 'username' | 'celular' | 'carrera'> & { busco: string[] }
>;


export interface PublicUser {
  id_user: number;
  nombre: string;
  apellidos: string;
  username: string;
  carrera: { nombre: string } | null;
}

export interface Message {
  id_mensaje: number;
  id_match: number;
  id_emisor: number;
  contenido: string;
  created_at: string;
}

export interface MatchSummary {
  id_match: number;
  created_at: string;
  user: PublicUser;
  lastMessage: Message | null;
}

export interface LikeResult {
  matched: boolean;
  match: MatchSummary | null;
}

export interface Conversation {
  user: PublicUser;
  messages: Message[];
}

const API_URL = (import.meta.env.VITE_API_URL ?? '/api').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isUserProfile(value: unknown): value is UserProfile {
  return (
    isRecord(value) &&
    typeof value.id_user === 'number' &&
    typeof value.nombre === 'string' &&
    typeof value.apellidos === 'string' &&
    typeof value.username === 'string' &&
    typeof value.correo === 'string' &&
    (typeof value.celular === 'string' || value.celular === null) &&
    (value.carrera === null ||
      (isRecord(value.carrera) && typeof value.carrera.nombre === 'string'))
  );
}


function isPublicUser(value: unknown): value is PublicUser {
  return (
    isRecord(value) &&
    typeof value.id_user === 'number' &&
    typeof value.nombre === 'string' &&
    typeof value.apellidos === 'string' &&
    typeof value.username === 'string' &&
    (value.carrera === null || (isRecord(value.carrera) && typeof value.carrera.nombre === 'string'))
  );
}

function isMessage(value: unknown): value is Message {
  return (
    isRecord(value) &&
    typeof value.id_mensaje === 'number' &&
    typeof value.id_match === 'number' &&
    typeof value.id_emisor === 'number' &&
    typeof value.contenido === 'string' &&
    typeof value.created_at === 'string'
  );
}

function isMatchSummary(value: unknown): value is MatchSummary {
  return (
    isRecord(value) &&
    typeof value.id_match === 'number' &&
    typeof value.created_at === 'string' &&
    isPublicUser(value.user) &&
    (value.lastMessage === null || isMessage(value.lastMessage))
  );
}

function invalid(): never {
  throw new ApiError(500, 'INVALID_RESPONSE', 'El servidor devolvió datos inválidos.');
}

function parseList<T>(payload: unknown, key: string, guard: (v: unknown) => v is T): T[] {
  if (!isRecord(payload)) return invalid();
  const list = payload[key];
  if (!Array.isArray(list) || !list.every(guard)) return invalid();
  return list;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH';
  body?: unknown;
  token?: string | null;
}

async function request(path: string, opts: RequestOptions = {}): Promise<unknown> {
  const headers: Record<string, string> = {};
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
  if (opts.token) headers.Authorization = `Bearer ${opts.token}`;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: opts.method ?? 'GET',
      headers,
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    });
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', 'No se pudo conectar con el servidor. Revisa que la API esté activa.');
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    // Respuesta sin cuerpo JSON; se maneja abajo.
  }

  if (!response.ok) {
    const error = isRecord(payload) && isRecord(payload.error) ? payload.error : null;
    const message =
      error && typeof error.message === 'string'
        ? error.message
        : response.status === 429
          ? 'Demasiados intentos. Espera unos minutos.'
          : 'No se pudo completar la solicitud.';
    const code = error && typeof error.code === 'string' ? error.code : 'HTTP_ERROR';
    throw new ApiError(response.status, code, message);
  }

  return payload;
}

function parseSession(payload: unknown): Session {
  if (!isRecord(payload) || typeof payload.accessToken !== 'string' || !isUserProfile(payload.user)) {
    throw new ApiError(500, 'INVALID_RESPONSE', 'El servidor devolvió datos de sesión inválidos.');
  }
  return { accessToken: payload.accessToken, user: payload.user };
}

function parseUser(payload: unknown): UserProfile {
  if (!isRecord(payload) || !isUserProfile(payload.user)) {
    throw new ApiError(500, 'INVALID_RESPONSE', 'El servidor devolvió datos de perfil inválidos.');
  }
  return payload.user;
}

export const api = {
  async login(identificador: string, password: string): Promise<Session> {
    return parseSession(await request('/auth/login', { method: 'POST', body: { identificador, password } }));
  },

  async register(input: RegisterInput): Promise<Session> {
    return parseSession(await request('/auth/register', { method: 'POST', body: input }));
  },

  async getMe(token: string): Promise<UserProfile> {
    return parseUser(await request('/users/me', { token }));
  },

  async updateMe(token: string, input: UpdateProfileInput): Promise<UserProfile> {
    return parseUser(await request('/users/me', { method: 'PATCH', token, body: input }));
  },
  async discover(token: string): Promise<PublicUser[]> {
    return parseList(await request('/social/discover', { token }), 'users', isPublicUser);
  },

  async like(token: string, userId: number): Promise<LikeResult> {
    const payload = await request(`/social/likes/${userId}`, { method: 'POST', token, body: {} });
    if (!isRecord(payload) || typeof payload.matched !== 'boolean') return invalid();
    const match: MatchSummary | null =
      payload.match === null ? null : isMatchSummary(payload.match) ? payload.match : invalid();
    return { matched: payload.matched, match };
  },

  async matches(token: string): Promise<MatchSummary[]> {
    return parseList(await request('/social/matches', { token }), 'matches', isMatchSummary);
  },

  async conversation(token: string, matchId: number): Promise<Conversation> {
    const payload = await request(`/social/matches/${matchId}/messages`, { token });
    if (!isRecord(payload) || !isPublicUser(payload.user)) return invalid();
    return { user: payload.user, messages: parseList(payload, 'messages', isMessage) };
  },

  async sendMessage(token: string, matchId: number, contenido: string): Promise<Message> {
    const payload = await request(`/social/matches/${matchId}/messages`, {
      method: 'POST',
      token,
      body: { contenido },
    });
    if (!isRecord(payload) || !isMessage(payload.message)) return invalid();
    return payload.message;
  },
};
