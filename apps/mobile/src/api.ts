export interface UserProfile {
  id_user: number;
  nombre: string;
  apellidos: string;
  username: string;
  correo: string;
  celular: string | null;
  carrera: { nombre: string } | null;
}

interface Session {
  user: UserProfile;
  accessToken: string;
}

const API_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '');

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

function getApiUrl(path: string): string {
  if (!API_URL) {
    throw new Error('Configura EXPO_PUBLIC_API_URL con la dirección de la API.');
  }
  return `${API_URL}${path}`;
}

async function postAuth(path: string, body: Record<string, string>): Promise<Session> {
  let response: Response;
  try {
    response = await fetch(getApiUrl(path), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('No se pudo conectar con la API. Revisa la dirección y que el servidor esté activo.');
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error('La API devolvió una respuesta inválida.');
  }

  if (!response.ok) {
    const error = isRecord(payload) && isRecord(payload.error) ? payload.error : null;
    throw new Error(
      error && typeof error.message === 'string'
        ? error.message
        : 'No se pudo completar la solicitud.',
    );
  }

  if (
    !isRecord(payload) ||
    typeof payload.accessToken !== 'string' ||
    !isUserProfile(payload.user)
  ) {
    throw new Error('La API devolvió datos de sesión inválidos.');
  }

  return { accessToken: payload.accessToken, user: payload.user };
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

export async function getProfile(accessToken: string): Promise<UserProfile> {
  let response: Response;
  try {
    response = await fetch(getApiUrl('/users/me'), {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  } catch {
    throw new Error('No se pudo conectar con la API. Revisa la dirección y que el servidor esté activo.');
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error('La API devolvió una respuesta inválida.');
  }

  if (!response.ok) {
    const error = isRecord(payload) && isRecord(payload.error) ? payload.error : null;
    throw new Error(
      error && typeof error.message === 'string'
        ? error.message
        : 'No se pudo cargar el perfil.',
    );
  }

  if (!isRecord(payload) || !isUserProfile(payload.user)) {
    throw new Error('La API devolvió datos de perfil inválidos.');
  }

  return payload.user;
}
