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
  Pick<RegisterInput, 'nombre' | 'apellidos' | 'username' | 'celular' | 'carrera'>
>;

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
};
