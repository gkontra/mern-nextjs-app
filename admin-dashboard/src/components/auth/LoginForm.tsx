'use client';

import { useActionState, useEffect, useRef } from 'react';
import { login, type LoginState } from '@/lib/actions/auth';

type LoginFormProps = {
  next: string;
};

const initialState: LoginState = { email: '', errors: {} };

export default function LoginForm({ next }: LoginFormProps) {
  const [state, formAction, pending] = useActionState(login, initialState);
  const alertRef = useRef<HTMLDivElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const { errors, message } = state;

  useEffect(() => {
    if (message) {
      alertRef.current?.focus();
    } else if (errors.email) {
      emailRef.current?.focus();
    } else if (errors.password) {
      passwordRef.current?.focus();
    }
  }, [errors, message]);

  return (
    <form action={formAction} noValidate>
      {message && (
        <div ref={alertRef} className="alert alert-danger" role="alert" tabIndex={-1}>
          {message}
        </div>
      )}
      <input type="hidden" name="next" value={next} />
      <div className="mb-3">
        <label htmlFor="login-email" className="form-label">
          E-Mail
        </label>
        <input
          ref={emailRef}
          id="login-email"
          type="email"
          name="email"
          autoComplete="username"
          required
          defaultValue={state.email}
          className={errors.email ? 'form-control is-invalid' : 'form-control'}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? 'login-email-error' : undefined}
        />
        {errors.email && (
          <div id="login-email-error" className="invalid-feedback">
            {errors.email}
          </div>
        )}
      </div>
      <div className="mb-3">
        <label htmlFor="login-password" className="form-label">
          Passwort
        </label>
        <input
          ref={passwordRef}
          id="login-password"
          type="password"
          name="password"
          autoComplete="current-password"
          required
          className={errors.password ? 'form-control is-invalid' : 'form-control'}
          aria-invalid={errors.password ? true : undefined}
          aria-describedby={errors.password ? 'login-password-error' : undefined}
        />
        {errors.password && (
          <div id="login-password-error" className="invalid-feedback">
            {errors.password}
          </div>
        )}
      </div>
      <button type="submit" className="btn btn-primary w-100">
        {pending ? 'Wird angemeldet …' : 'Anmelden'}
      </button>
    </form>
  );
}
