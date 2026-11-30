import 'server-only';
import { MODULE_ID } from '@mearn/shared/module';
import { requireTrainer } from '@/lib/auth/dal';
import { connectDb, isConnectionError } from '@/lib/db/connect';
import { Module, type ModuleDoc } from '@/lib/db/models/Module';

export type ModuleRow = Pick<ModuleDoc, 'moduleId' | 'title' | 'description' | 'status' | 'imageKey' | 'tags'> & {
  updatedAt: string;
};

export type ModulesResult = { status: 'ok'; modules: ModuleRow[] } | { status: 'unreachable' };

export type ModuleOption = {
  value: string;
  label: string;
};

export type ModuleOptionsResult = { status: 'ok'; options: ModuleOption[] } | { status: 'unreachable' };

const MODULE_NOT_FOUND = 'Dieses Modul gibt es nicht.';

export const getModules = async (): Promise<ModulesResult> => {
  try {
    await requireTrainer();
    await connectDb();
    const docs = await Module.find()
      .sort({ moduleId: 1 })
      .select('-_id moduleId title description status imageKey tags updatedAt')
      .lean();

    const modules = docs.map((doc) => ({
      moduleId: doc.moduleId,
      title: doc.title,
      description: doc.description,
      status: doc.status,
      imageKey: doc.imageKey,
      tags: doc.tags,
      updatedAt: doc.updatedAt.toISOString(),
    }));

    return { status: 'ok', modules };
  } catch (error) {
    if (isConnectionError(error)) {
      return { status: 'unreachable' };
    }
    throw error;
  }
};

export const updateModuleStatus = async (moduleId: number, status: string): Promise<void> => {
  await requireTrainer();
  await connectDb();

  const result = await Module.updateOne({ moduleId }, { $set: { status } }, { runValidators: true });
  if (result.matchedCount === 0) {
    throw new Error(MODULE_NOT_FOUND);
  }
};

export const getModuleOptions = async (): Promise<ModuleOptionsResult> => {
  try {
    await requireTrainer();
    await connectDb();
    const modules = await Module.find().select('-_id moduleId title').lean();
    const titleByModuleId = new Map(modules.map(({ moduleId, title }) => [moduleId, title]));

    const options = Array.from({ length: MODULE_ID.max - MODULE_ID.min + 1 }, (_, index) => {
      const moduleId = MODULE_ID.min + index;
      const title = titleByModuleId.get(moduleId);
      return { value: String(moduleId), label: title ? `Modul ${moduleId} · ${title}` : `Modul ${moduleId}` };
    });

    return { status: 'ok', options };
  } catch (error) {
    if (isConnectionError(error)) {
      return { status: 'unreachable' };
    }
    throw error;
  }
};
