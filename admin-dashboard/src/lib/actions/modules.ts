'use server';

import { MODULE_ID, MODULE_STATUS } from '@mearn/shared/module';
import { refresh } from 'next/cache';
import { requireTrainer } from '@/lib/auth/dal';
import { updateModuleStatus } from '@/lib/data/modules';

const INVALID_STATUS_CHANGE = 'Ungültiger Statuswechsel.';

export const setModuleStatus = async (formData: FormData): Promise<void> => {
  await requireTrainer();

  const moduleId = Number(formData.get('moduleId'));
  const status = formData.get('status');

  const validId = Number.isInteger(moduleId) && moduleId >= MODULE_ID.min && moduleId <= MODULE_ID.max;
  if (!validId || typeof status !== 'string' || !MODULE_STATUS.includes(status)) {
    throw new Error(INVALID_STATUS_CHANGE);
  }

  await updateModuleStatus(moduleId, status);
  refresh();
};
