'use server';

import { normalizeEmail, validateLogin } from '@mearn/shared/auth';
import { ERROR_MESSAGES } from '@mearn/shared/errors';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyTrainerLogin } from '@/lib/auth/login';
import { safeNextPath } from '@/lib/auth/redirect';
import { SESSION_COOKIE, sessionCookieOptions, signSession } from '@/lib/auth/session';
import { isConnectionError } from '@/lib/db/connect';
import { readString } from '@/lib/forms/formData';

export type LoginErrors = {
  email?: string;
  password?: string;
};

export type LoginState = {
  email: string;
  errors: LoginErrors;
  message?: string;
};

const DB_UNREACHABLE = 'Die Datenbank ist nicht erreichbar. Läuft MongoDB?';

export const login = async (_prevState: LoginState, formData: FormData): Promise<LoginState> => {
  const email = normalizeEmail(readString(formData, 'email'));
  const password = readString(formData, 'password');
  const next = readString(formData, 'next');

  const errors: LoginErrors = validateLogin({ email, password });
  if (errors.email || errors.password) {
    return { email, errors };
  }

  let userId: string | null;
  try {
    userId = await verifyTrainerLogin(email, password);
  } catch (error) {
    if (isConnectionError(error)) {
      return { email, errors: {}, message: DB_UNREACHABLE };
    }
    throw error;
  }

  if (!userId) {
    return { email, errors: {}, message: ERROR_MESSAGES.INVALID_CREDENTIALS };
  }

  (await cookies()).set(SESSION_COOKIE, await signSession(userId), sessionCookieOptions);
  redirect(safeNextPath(next));
};

export const logout = async (): Promise<void> => {
  (await cookies()).delete(SESSION_COOKIE);
  redirect('/login');
};
