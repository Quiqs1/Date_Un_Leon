export interface UserProfile {
  id_user: number;
  nombre: string;
  apellidos: string;
  username: string;
  correo: string;
  celular: string | null;
  carrera: { nombre: string } | null;
  foto?: string | null;
  preferencias?: string[];
}

export interface PublicUser {
  id_user: number;
  nombre: string;
  apellidos: string;
  username: string;
  carrera: { nombre: string } | null;
  foto: string | null;
  preferencias: string[];
}

export type DiscoverUser = PublicUser;

export interface MatchItem {
  id_match: number;
  created_at: string;
  user: PublicUser;
}

interface Session {
  user: UserProfile;
  accessToken: string;
}

const API_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '');

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function normalizePreferences(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
}

function normalizeCarrera(value: unknown): { nombre: string } | null {
  if (isRecord(value) && typeof value.nombre === 'string') {
    return { nombre: value.nombre };
  }
  return null;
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
      value.carrera === undefined ||
      (isRecord(value.carrera) && typeof value.carrera.nombre === 'string'))
  );
}

function normalizeUserProfile(value: UserProfile): UserProfile {
  return {
    ...value,
    carrera: normalizeCarrera(value.carrera),
    foto: typeof value.foto === 'string' ? value.foto : null,
    preferencias: normalizePreferences(value.preferencias),
  };
}

function parsePublicUser(value: unknown): PublicUser | null {
  if (
    !isRecord(value) ||
    typeof value.id_user !== 'number' ||
    typeof value.nombre !== 'string' ||
    typeof value.apellidos !== 'string' ||
    typeof value.username !== 'string'
  ) {
    return null;
  }

  return {
    id_user: value.id_user,
    nombre: value.nombre,
    apellidos: value.apellidos,
    username: value.username,
    carrera: normalizeCarrera(value.carrera),
    foto: typeof value.foto === 'string' ? value.foto : null,
    preferencias: normalizePreferences(value.preferencias),
  };
}

function getApiUrl(path: string): string {
  if (!API_URL) {
    throw new Error('Configura EXPO_PUBLIC_API_URL con la dirección de la API.');
  }
  return `${API_URL}${path}`;
}

async function apiRequest(
  path: string,
  options: { method?: string; token?: string; body?: unknown },
  fallback: string,
): Promise<unknown> {
  const method = options.method ?? 'GET';
  const url = getApiUrl(path);
  const hasBody = options.body !== undefined;

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: {
        ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      },
      body: hasBody ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new Error('No se pudo conectar con la API. Revisa la dirección y que el servidor esté activo.');
  }

  const rawText = await response.text();
  let payload: unknown = null;
  if (rawText) {
    try {
      payload = JSON.parse(rawText);
    } catch {
      throw new Error(
        `Respuesta no JSON en ${method} ${path} (HTTP ${response.status}): ${rawText.slice(0, 120)}`,
      );
    }
  }

  if (!response.ok) {
    const error = isRecord(payload) && isRecord(payload.error) ? payload.error : null;
    const message =
      (error && typeof error.message === 'string' && error.message) ||
      (isRecord(payload) && typeof payload.message === 'string' && payload.message) ||
      fallback;
    throw new Error(`${message} [${method} ${path} -> HTTP ${response.status}]`);
  }

  return payload;
}

function readUser(payload: unknown, message: string): UserProfile {
  if (!isRecord(payload) || !isUserProfile(payload.user)) throw new Error(message);
  return normalizeUserProfile(payload.user);
}

async function postAuth(path: string, body: Record<string, string>): Promise<Session> {
  const payload = await apiRequest(path, { method: 'POST', body }, 'No se pudo completar la solicitud.');
  if (
    !isRecord(payload) ||
    typeof payload.accessToken !== 'string' ||
    !isUserProfile(payload.user)
  ) {
    throw new Error('La API devolvió datos de sesión inválidos.');
  }
  return {
    accessToken: payload.accessToken,
    user: normalizeUserProfile(payload.user),
  };
}

export function register(input: {
  nombre: string;
  apellidos: string;
  username: string;
  correo: string;
  password: string;
  celular: string;
  carrera: string;
}): Promise<Session> {
  return postAuth('/auth/register', input);
}

export function login(identificador: string, password: string): Promise<Session> {
  return postAuth('/auth/login', { identificador, password });
}

export async function getProfile(token: string): Promise<UserProfile> {
  const payload = await apiRequest('/users/me', { token }, 'No se pudo cargar el perfil.');
  return readUser(payload, 'La API devolvió datos de perfil inválidos.');
}

export async function updatePhone(token: string, celular: string): Promise<UserProfile> {
  const payload = await apiRequest(
    '/users/me',
    { method: 'PATCH', token, body: { celular } },
    'No se pudo actualizar el teléfono.',
  );
  return readUser(payload, 'La API devolvió datos de perfil inválidos.');
}

export async function updatePreferences(token: string, preferencias: string[]): Promise<UserProfile> {
  const payload = await apiRequest(
    '/users/me',
    { method: 'PATCH', token, body: { preferencias } },
    'No se pudieron guardar las preferencias.',
  );
  return readUser(payload, 'La API devolvió datos de perfil inválidos.');
}

export async function uploadPhoto(token: string, foto: string): Promise<void> {
  await apiRequest('/users/me/photo', { method: 'PUT', token, body: { foto } }, 'No se pudo subir la foto.');
}

export async function getDiscoverUsers(token: string): Promise<DiscoverUser[]> {
  const payload = await apiRequest('/users/discover', { token }, 'No se pudieron cargar los perfiles.');
  const rawList = Array.isArray(payload)
    ? payload
    : isRecord(payload) && Array.isArray(payload.users)
      ? payload.users
      : null;

  if (!rawList) {
    throw new Error('La API devolvió datos de perfiles inválidos.');
  }

  return rawList.map(parsePublicUser).filter((user): user is PublicUser => user !== null);
}

export async function likeUser(token: string, userId: number): Promise<boolean> {
  const payload = await apiRequest(
    `/matches/like/${userId}`,
    { method: 'POST', token, body: {} },
    'No se pudo dar like.',
  );
  return isRecord(payload) && payload.matched === true;
}

export async function getMatches(token: string): Promise<MatchItem[]> {
  const payload = await apiRequest('/matches', { token }, 'No se pudieron cargar tus matches.');
  const rawList = Array.isArray(payload)
    ? payload
    : isRecord(payload) && Array.isArray(payload.matches)
      ? payload.matches
      : null;

  if (!rawList) {
    throw new Error('La API devolvió datos de matches inválidos.');
  }

  return rawList
    .map((item): MatchItem | null => {
      if (!isRecord(item) || typeof item.id_match !== 'number' || typeof item.created_at !== 'string') {
        return null;
      }
      const user = parsePublicUser(item.user);
      if (!user) return null;
      return {
        id_match: item.id_match,
        created_at: item.created_at,
        user,
      };
    })
    .filter((match): match is MatchItem => match !== null);
}