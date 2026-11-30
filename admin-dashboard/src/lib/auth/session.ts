import 'server-only';
import { SignJWT, errors, jwtVerify } from 'jose';

export const SESSION_COOKIE = 'admin_session';
export const SESSION_MAX_AGE_SEC = 8 * 60 * 60;

const AUDIENCE = 'mearn-admin';
const PLACEHOLDER_SECRET = 'bitte-durch-einen-langen-zufallswert-ersetzen';
const MIN_SECRET_LENGTH = 32;

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: SESSION_MAX_AGE_SEC,
} as const;

const secretKey = (): Uint8Array => {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (!secret || secret === PLACEHOLDER_SECRET || secret.length < MIN_SECRET_LENGTH) {
    throw new Error(
      'Konfiguration unvollständig: ADMIN_SESSION_SECRET fehlt oder ist zu kurz. (siehe admin-dashboard/.env-example)',
    );
  }
  return new TextEncoder().encode(secret);
};

export const signSession = (userId: string): Promise<string> =>
  new SignJWT({})
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SEC}s`)
    .sign(secretKey());

export const verifySession = async (token: string | undefined): Promise<string | null> => {
  if (!token) {
    return null;
  }

  const key = secretKey();

  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ['HS256'], audience: AUDIENCE });
    return payload.sub ?? null;
  } catch (error) {
    if (error instanceof errors.JOSEError) {
      return null;
    }
    throw error;
  }
};
