import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ROLE_LABELS } from '@mearn/shared/user';
import LoginForm from '@/components/auth/LoginForm';

export const metadata: Metadata = {
  title: 'Anmelden',
};

type LoginFormLoaderProps = {
  searchParams: PageProps<'/login'>['searchParams'];
};

async function LoginFormLoader({ searchParams }: LoginFormLoaderProps) {
  const { next } = await searchParams;
  return <LoginForm next={typeof next === 'string' ? next : ''} />;
}

function LoginFormSkeleton() {
  return (
    <div className="placeholder-glow" aria-hidden="true">
      <span className="placeholder col-3 mb-2" />
      <span className="placeholder placeholder-lg col-12 mb-3" />
      <span className="placeholder col-3 mb-2" />
      <span className="placeholder placeholder-lg col-12 mb-3" />
      <span className="placeholder placeholder-lg col-12" />
    </div>
  );
}

export default function LoginPage({ searchParams }: PageProps<'/login'>) {
  return (
    <div className="page page-center">
      <main className="container container-tight py-4">
        <p className="d-flex align-items-center justify-content-center gap-2 h3 mb-4">
          <span className="brand-mark" aria-hidden="true">
            M
          </span>
          MEARN-Admin
        </p>
        <div className="card card-md">
          <div className="card-body">
            <h1 id="login-title" className="h2 text-center mb-4">
              Anmelden
            </h1>
            <p className="text-secondary">
              Nur Konten mit der Rolle „{ROLE_LABELS.trainer}“ können sich hier anmelden.
            </p>
            <Suspense fallback={<LoginFormSkeleton />}>
              <LoginFormLoader searchParams={searchParams} />
            </Suspense>
          </div>
        </div>
      </main>
    </div>
  );
}
