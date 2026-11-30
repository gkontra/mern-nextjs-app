import type { Metadata } from 'next';
import { Suspense } from 'react';
import PageHeader from '@/components/layout/PageHeader';
import ModuleList from '@/components/modules/ModuleList';
import ModuleListSkeleton from '@/components/modules/ModuleListSkeleton';

export const metadata: Metadata = {
  title: 'Module',
};

export default function ModulesPage() {
  return (
    <>
      <PageHeader title="Module" />
      <div className="page-body">
        <div className="container-xl">
          <Suspense fallback={<ModuleListSkeleton />}>
            <ModuleList />
          </Suspense>
        </div>
      </div>
    </>
  );
}
