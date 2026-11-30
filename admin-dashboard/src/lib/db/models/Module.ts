import 'server-only';
import { moduleFields } from '@mearn/shared/module';
import { Schema, model, models, type InferSchemaType } from 'mongoose';

const moduleSchema = new Schema(moduleFields(), { timestamps: true });

export type ModuleDoc = InferSchemaType<typeof moduleSchema>;

const createModuleModel = () => model('Module', moduleSchema);

export const Module = (models.Module as ReturnType<typeof createModuleModel> | undefined) ?? createModuleModel();
